"""Generate English overlays for the published Campania DIH archive on a local GPU.

Snapshot the public REST API, translate text in batches, audit the result, then
apply only to the same source revision (and only when English is still absent).
The work directory contains resumable artifacts, no credentials. Runtime model:
Nextcloud-AI/madlad400-3b-mt-ct2-int8 plus Google's corresponding spiece.model.
Requires Python 3.10+, ctranslate2, sentencepiece, requests, python-dotenv and
psycopg. Run --help for the available stages.
"""

import argparse
import html
import json
import re
import sqlite3
import time
import unicodedata
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

TABLES = {
    "articles": (
        "updated_at",
        "title,excerpt,content_html,featured_image_alt,event_location,seo_description,tags",
    ),
    "bandi": ("version", "scheda"),
    "calendar_events": ("version", "title,description,location,report,photos"),
}
GRANT_FIELDS = {
    "titolo",
    "ente",
    "tipologia",
    "abstract",
    "budget",
    "requisiti",
    "noteTermini",
    "coinvolgimentoDih",
}
ATOM = re.compile(
    r'https?://[^\s<>"\]]+|www\.[^\s<>"\]]+|[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}|\[/?[A-Za-z][^\]\n]{0,800}\]'
)
NUMBER = re.compile(r"\d+(?:[.,]\d+)*")
LANGUAGE = re.compile(r"[^\W\d_]", re.UNICODE)
PROTECTED_NUMBER = re.compile(r"\d+(?:[.,]\d+)*|\b[IVXLCDM]{2,}\b|[²³]")
ATTR = re.compile(r"""(\s+)([^\s=/<>]+)(\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s>]+))""")
# Human-reviewed sector terminology, funding calls and featured news headlines.
ENTITIES = json.loads(
    Path(__file__).with_name("archive-en-glossary.json").read_text(encoding="utf-8")
)


# Normalise unambiguous amounts such as "300.488.426,61 €" from the source
# rather than guessing whether a model's punctuation marks a decimal.
def label_key(value):
    """Match punctuation/case variants of the same official call or headline."""
    return re.sub(
        r"[^\w]+", " ", unicodedata.normalize("NFKC", value).casefold()
    ).strip()


LABELS = {label_key(source): target for source, target in ENTITIES.items()}

CURRENCY_AMOUNT = re.compile(
    r"(?<![\d.,])(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)\s*€"
)


def normalise_euro(source, english):
    amounts = {
        re.sub(r"[^0-9]", "", m[1]): m[1]
        .replace(".", "|")
        .replace(",", ".")
        .replace("|", ",")
        for m in CURRENCY_AMOUNT.finditer(source)
    }
    if not amounts:
        return english

    def render(m):
        n = m["before"] or m["after"]
        value = amounts.get(re.sub(r"[^0-9]", "", n))
        return "€" + value if value is not None else m[0]

    return re.sub(
        r"€\s*(?P<before>\d+(?:[.,]\d+)*)|(?P<after>\d+(?:[.,]\d+)*)\s*€",
        render,
        english,
    )


def polish(src, en):
    # Apply editorial corrections only when the corresponding Italian term is
    # actually present, leaving unrelated proper names and quotations intact.
    terms = [
        (r"\bband[oi]\b", r"\b(?:Bando|bando|band)\b", "call"),
        (r"\bband[oi]\b", r"\b(?:Bandi|bandi|bands)\b", "calls"),
        (
            r"\bsportell[oi]\b",
            r"\b(?:facilitative )?(?:door|counter|desk)\b",
            "application window",
        ),
        (r"\bsportell[oi]\b", r"\b(?:doors|counters|desks)\b", "application windows"),
        (r"\bpmi\b", r"\b(?:Pmi|PMI)\b", "SMEs"),
        (r"\bIA\b", r"\bIA\b", "AI"),
        (r"\bMezzogiorno\b", r"(?:the )?Mezzogiorno", "southern Italy"),
        (r"\bmetaverso\b", r"\b(?:Metaverso|metaverso)\b", "metaverse"),
        (r"\bsportello\b", r"\b(?:Sportello|sportello)\b", "application window"),
        (
            r"\bPNRR\b|piano nazionale di ripresa e resilienza",
            r"(?i)national (?:recovery|resumption) and resilience (?:program(?:me)?|plan)",
            "National Recovery and Resilience Plan",
        ),
        (
            r"\ba cascata\b",
            r"(?i)cascading (?:bands|calls)|cascade calls",
            "cascade funding calls",
        ),
        (r"\bImperiale\b", r"\bImperial\b", "Imperiale"),
        (
            r"\ba fondo perduto\b",
            r"(?i)lost fund contributions|contributions to a (?:fund lost|lost fund)|non-repayable contributions",
            "non-repayable grants",
        ),
        (
            r"\ba fondo perduto\b",
            r"(?i)non[- ]refundable contributions",
            "non-repayable grants",
        ),
        (
            r"\bdottorati industriali\b",
            r"(?i)industrial doctors",
            "industrial doctorates",
        ),
        (
            r"\bincidenti\b.*\b(?:NIS2|sicurezza informatica)\b|\b(?:NIS2|sicurezza informatica)\b.*\bincidenti\b",
            r"\baccidents\b",
            "incidents",
        ),
    ]
    for condition, pattern, replacement in terms:
        if re.search(condition, src, re.IGNORECASE):
            en = re.sub(pattern, replacement, en)
    return normalise_euro(src, en)


SAFE_DIR = Path(".vercel/qa/archive-en")


def dump(path, value):
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False), encoding="utf-8")
    tmp.replace(path)


def public_rows(env, table, fields):
    import requests

    rows = []
    while True:
        result = requests.get(
            env["SUPABASE_URL"] + "/rest/v1/" + table,
            headers={
                "apikey": env["SUPABASE_ANON_KEY"],
                "Authorization": "Bearer " + env["SUPABASE_ANON_KEY"],
            },
            params={"select": fields, "order": "id", "offset": len(rows), "limit": 300},
            timeout=45,
        )
        result.raise_for_status()
        batch = result.json()
        rows.extend(batch)
        if len(batch) < 300:
            break
    return rows


def snapshot(folder, env):
    for table, (stamp, fields) in TABLES.items():
        rows = public_rows(env, table, f"id,{stamp},{fields}")
        dump(folder / (table + ".json"), rows)
        print(f"{table}: {len(rows)} public records", flush=True)


class Markup(HTMLParser):
    """Expose visible text and descriptive attributes, preserving original markup."""

    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.ranges = []
        self.hidden = 0
        self.lines = [0] + [m.end() for m in re.finditer("\n", src)]
        self.feed(src)
        self.close()

    def pos(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def start(self, tag, empty):
        a = self.pos()
        end = a + len(self.get_starttag_text())
        self.ranges.append((a, end, "tag"))
        if not empty and tag in ("script", "style", "pre", "code"):
            self.hidden += 1

    def handle_starttag(self, tag, attrs):
        self.start(tag, False)

    def handle_startendtag(self, tag, attrs):
        self.start(tag, True)

    def handle_endtag(self, tag):
        a = self.pos()
        end = self.src.find(">", a) + 1
        self.ranges.append((a, end, "raw"))
        if tag in ("script", "style", "pre", "code"):
            self.hidden = max(0, self.hidden - 1)

    def handle_data(self, data):
        if self.hidden:
            self.ranges.append((self.pos(), self.pos() + len(data), "raw"))

    def handle_comment(self, data):
        a = self.pos()
        end = self.src.find("-->", a + 4)
        self.ranges.append((a, end + 3 if end >= 0 else len(self.src), "raw"))

    def handle_decl(self, decl):
        a = self.pos()
        self.ranges.append((a, self.src.find(">", a) + 1, "raw"))

    def handle_pi(self, decl):
        self.handle_decl(decl)


def process_html(src, translate):
    parts = []
    end = 0

    def text(raw):
        decoded = html.unescape(raw)
        en = translate(decoded)
        return raw if en == decoded else html.escape(en, quote=False)

    def attr(m):
        k = m.group(2).lower()
        if k not in ("alt", "title", "aria-label"):
            return m[0]
        raw = next(v for v in m.groups()[3:] if v is not None)
        value = html.unescape(raw)
        en = translate(value)
        return (
            m[0]
            if en == value
            else m[1] + m[2] + m[3] + '"' + html.escape(en, quote=True) + '"'
        )

    for a, b, mode in Markup(src).ranges:
        if a < end or b < a:
            continue
        parts.append(text(src[end:a]))
        tok = src[a:b]
        parts.append(ATTR.sub(attr, tok) if mode == "tag" else tok)
        end = b
    return "".join(parts) + text(src[end:])


def overlay(table, row, tr):
    def plain(v):
        return [tr(x) for x in v] if isinstance(v, list) else tr(v)

    if table == "bandi":
        src = row["scheda"]
        data = {
            k: plain(v) for k, v in src.items() if k in GRANT_FIELDS and v is not None
        }
        if "pubblicazioni" in src:
            data["pubblicazioni"] = [
                {**entry, "titolo": tr(entry["titolo"])}
                for entry in src["pubblicazioni"]
            ]
        return {"scheda": data}
    out = {}
    for k in TABLES[table][1].split(","):
        src = row.get(k)
        if src is None:
            continue
        if k in ("content_html", "excerpt"):
            out[k] = process_html(src, tr)
        elif k == "photos":
            out[k] = [{**photo, "caption": tr(photo["caption"])} for photo in src]
        else:
            out[k] = plain(src)
    return out


def parts(text):
    """Keep links, mail addresses, boundaries and original whitespace in place."""
    p = 0
    for m in ATOM.finditer(text):
        yield from chunks(text[p : m.start()])
        yield False, m[0]
        p = m.end()
    yield from chunks(text[p:])


def chunks(text):
    # Split long prose on sentence boundaries. A final word-boundary split also
    # handles exceptionally long unpunctuated WordPress paragraphs.
    for p in re.split(r"(\n+|(?<=[.!?…])\s+(?=[A-ZÀ-Ü«“]))", text):
        for v in re.findall(r"\s+|\S(?:[\s\S]{0,850}(?=\s|$)|\S*)", p):
            stripped = v.strip()
            prefix = len(v) - len(v.lstrip())
            suffix = len(v) - len(v.rstrip())
            if not stripped:
                yield False, v
                continue
            if prefix:
                yield False, v[:prefix]
            yield bool(LANGUAGE.search(stripped)), stripped
            if suffix:
                yield False, v[len(v) - suffix :]


def numbers(v):
    return Counter(re.sub(r"[^0-9]", "", m[0]) for m in NUMBER.finditer(v))


def keep_digits(v):
    last = 0
    for m in PROTECTED_NUMBER.finditer(v):
        yield from chunks(v[last : m.start()])
        yield False, m[0]
        last = m.end()
    yield from chunks(v[last:])


def translate_archive(folder, model, spfile, device, method):
    import ctranslate2
    import sentencepiece

    tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(spfile))
    engine = ctranslate2.Translator(
        str(model),
        device=device,
        compute_type="int8_float16" if device == "cuda" else "int8",
    )
    db = sqlite3.connect(folder / f"memory-{method}.sqlite3")
    db.execute(
        "create table if not exists segments(it text primary key,en text not null)"
    )
    memory = dict(db.execute("select it,en from segments"))
    memory.update(ENTITIES)
    todo = set()
    rows = {t: json.loads((folder / (t + ".json")).read_text()) for t in TABLES}

    def collect(text):
        todo.update(x for trans, x in parts(text) if trans and x not in memory)
        return text

    for table, records in rows.items():
        for row in records:
            overlay(table, row, collect)

    def run(items):
        # Length bucketing keeps padded GPU batches small. No input is truncated.
        items = sorted(items, key=len)
        print(f"{len(items)} segments · {sum(map(len, items)):,} chars", flush=True)
        start = time.time()
        for i in range(0, len(items), 192):
            batch = items[i : i + 192]
            tokens = [
                tokenizer.encode(unicodedata.normalize("NFKC", s), out_type=str)
                for s in batch
            ]
            if method == "madlad":
                tokens = [["▁", "<2en>"] + tok + ["</s>"] for tok in tokens]
            results = engine.translate_batch(
                tokens,
                beam_size=1 if method == "madlad" else 2,
                batch_type="tokens",
                max_batch_size=8000
                if method == "madlad" and device == "cuda"
                else 1500,
                max_input_length=0,
                no_repeat_ngram_size=4,
                max_decoding_length=420,
                repetition_penalty=1.02,
                disable_unk=True,
            )
            pairs = []
            for src, r in zip(batch, results):
                en = tokenizer.decode(r.hypotheses[0]).strip() or src
                memory[src] = en
                pairs.append((src, en))
            db.executemany("insert or replace into segments(it,en) values(?,?)", pairs)
            db.commit()
            if i % 960 == 0 or i + 192 >= len(items):
                print(
                    f"{min(i + 192, len(items))}/{len(items)} ({time.time() - start:.0f}s)",
                    flush=True,
                )

    run(todo)
    # A model occasionally spells a number out, drops it, or adds an unrelated
    # digit. Retry these passages with the numeric spans outside inference.
    mismatches = [s for s in memory if numbers(s) != numbers(memory[s])]
    retry = {
        v for s in mismatches for take, v in keep_digits(s) if take and v not in memory
    }
    run(retry)
    for s in mismatches:
        memory[s] = "".join(
            memory.get(v, v) if take and not numbers(memory.get(v, v)) else v
            for take, v in keep_digits(s)
        )
        if numbers(s) != numbers(memory[s]):
            memory[s] = s

    def tr(src):
        exact = LABELS.get(label_key(src))
        if exact and numbers(src) == numbers(exact) and not ATOM.search(src):
            return src.replace(src.strip(), exact, 1)
        result = "".join(polish(v, memory[v]) if take else v for take, v in parts(src))
        return (
            normalise_euro(src, result)
            if "€" in src and not ATOM.search(src)
            else result
        )

    for table, records in rows.items():
        stamp = TABLES[table][0]
        out = [
            {"id": r["id"], stamp: r[stamp], "en": overlay(table, r, tr)}
            for r in records
        ]
        dump(folder / (table + "-en.json"), out)
        print(f"{table}: {len(out)} overlays", flush=True)
    db.close()


def inspect(a, b, path, same, problems):
    if isinstance(a, dict):
        if a.keys() != b.keys():
            problems.append((path, "keys"))
        for k in a:
            inspect(a[k], b[k], path + "." + k, same, problems)
    elif isinstance(a, list):
        if len(a) != len(b):
            problems.append((path, "array length"))
        for j, (aa, bb) in enumerate(zip(a, b)):
            inspect(aa, bb, path + "." + str(j), same, problems)
    elif isinstance(a, str):
        if a.strip() and not b.strip():
            problems.append((path, "empty"))
        if numbers(html.unescape(a)) != numbers(html.unescape(b)):
            problems.append((path, "numbers"))
        if path.rsplit(".", 1)[-1] in ("content_html", "excerpt"):

            def markup(v):
                return [
                    ATTR.sub(
                        lambda m: (
                            m[1] + m[2] + '=""'
                            if m[2].lower() in ("alt", "title", "aria-label")
                            else m[0]
                        ),
                        v[x:y],
                    )
                    for x, y, _ in Markup(v).ranges
                ]

            if markup(a) != markup(b):
                problems.append((path, "HTML structure or attributes"))
        if ATOM.findall(html.unescape(a)) != ATOM.findall(html.unescape(b)):
            problems.append((path, "link or shortcode"))
        if (
            path.rsplit(".", 1)[-1] != "slug"
            and len(a.strip()) > 64
            and a.strip() == b.strip()
        ):
            same.append(path)
    elif a != b:
        problems.append((path, "metadata"))


def audit(folder):
    for table, (stamp, _) in TABLES.items():
        rows = json.loads((folder / (table + ".json")).read_text())
        outs = json.loads((folder / (table + "-en.json")).read_text())
        mapped = {r["id"]: r for r in outs}
        if len(mapped) != len(rows):
            raise ValueError(f"{table}: incomplete coverage")
        same = []
        problems = []
        for row in rows:
            translated = mapped[row["id"]]
            if translated[stamp] != row[stamp]:
                raise ValueError(f"{table}: baseline mismatch")
            en = translated["en"]
            it = overlay(table, row, lambda x: x)
            if set(en) != set(it):
                raise ValueError(f"{table}: overlay field mismatch")

            inspect(it, en, str(row["id"]), same, problems)
        print(
            f"{table}: {len(rows)} rows; {len(same)} unchanged long text fields; {len(problems)} issues",
            flush=True,
        )
        if problems:
            print(problems[:15], flush=True)
            raise ValueError("Correct archive discrepancies before applying overlays.")


def apply(folder, env):
    import psycopg
    from psycopg import sql

    audit(folder)
    with psycopg.connect(
        host=env["SUPABASE_DB_HOST"],
        port=env["SUPABASE_DB_PORT"],
        dbname=env["SUPABASE_DB_NAME"],
        user=env["SUPABASE_DB_USER"],
        password=env["SUPABASE_DB_PASSWORD"],
        sslmode="require",
        connect_timeout=15,
    ) as db:
        for table, (stamp, _) in TABLES.items():
            items = json.loads((folder / (table + "-en.json")).read_text())
            query = sql.SQL(
                "update public.{} set en=%s::jsonb where id=%s and {}=%s and en is null returning id"
            ).format(sql.Identifier(table), sql.Identifier(stamp))
            changed = 0
            with db.cursor() as cur:
                cur.executemany(
                    query,
                    [
                        (
                            json.dumps(item["en"], ensure_ascii=False),
                            item["id"],
                            item[stamp],
                        )
                        for item in items
                    ],
                    returning=True,
                )
                while True:
                    changed += len(cur.fetchall())
                    if not cur.nextset():
                        break
            print(
                f"{table}: {changed} written; {len(items) - changed} already translated or changed since snapshot",
                flush=True,
            )


def verify(folder, env):
    """Read all pages anonymously and compare published data with both artifacts."""
    complete = True
    for table, (stamp, fields) in TABLES.items():
        remote = public_rows(env, table, f"id,en,{fields}")
        expected = {
            r["id"]: r["en"]
            for r in json.loads((folder / (table + "-en.json")).read_text())
        }
        original = {
            r["id"]: {k: v for k, v in r.items() if k not in ("id", stamp)}
            for r in json.loads((folder / (table + ".json")).read_text())
        }
        seen = set()
        mismatches = []
        changes = []
        missing = []
        for row in remote:
            id_ = row.pop("id")
            en = row.pop("en")
            if not en:
                missing.append(id_)
            if id_ not in original:
                continue
            seen.add(id_)
            if en != expected[id_]:
                mismatches.append(id_)
            if row != original[id_]:
                changes.append(id_)
        print(
            f"{table}: {len(remote)} public; {len(remote) - len(missing)} English overlays; "
            f"{len(mismatches)} overlay differences; {len(changes)} Italian changes; "
            f"{len(original) - len(seen)} missing baseline rows",
            flush=True,
        )
        if mismatches or changes or missing or len(original) != len(seen):
            complete = False
    if not complete:
        raise RuntimeError(
            "Published archive or translations changed since snapshot. Review the differences."
        )


if __name__ == "__main__":
    from dotenv import dotenv_values

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "stage", choices=["snapshot", "translate", "audit", "apply", "verify"]
    )
    parser.add_argument("--work", type=Path, default=SAFE_DIR)
    parser.add_argument("--model", type=Path)
    parser.add_argument("--spiece", type=Path)
    parser.add_argument("--method", choices=["madlad", "argos"], default="madlad")
    parser.add_argument("--device", choices=["cuda", "cpu"], default="cuda")
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True)
    if args.stage == "snapshot":
        snapshot(args.work, dotenv_values(".env"))
    if args.stage == "translate":
        if not (args.model and args.spiece):
            parser.error("translate requires --model and --spiece")
        translate_archive(args.work, args.model, args.spiece, args.device, args.method)
    if args.stage == "audit":
        audit(args.work)
    if args.stage == "apply":
        apply(args.work, dotenv_values(".env"))

    if args.stage == "verify":
        verify(args.work, dotenv_values(".env"))
