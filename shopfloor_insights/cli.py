"""Shopfloor Insights — independent analytics demo for fictional test records."""
import argparse
import csv
import json
import random
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from html import escape
from . import __version__

FIELDS = ("attempt_id", "timestamp", "line", "variant", "unit_id", "outcome", "fault")
UTC = timezone.utc

def generate(path, count=240, seed=42):
    """Generate fictional, reproducible events; never use production information."""
    rng = random.Random(seed)
    start = datetime(2026, 1, 1, 6, tzinfo=UTC)
    with open(path, "w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(stream, fieldnames=FIELDS)
        writer.writeheader()
        for i in range(count):
            bad = rng.random() < .13
            writer.writerow(dict(attempt_id=f"D-{i:05d}", timestamp=(start+timedelta(minutes=i*6)).isoformat(),
                                 line=rng.choice(["DEMO-A", "DEMO-B"]), variant=rng.choice(["X", "Y"]),
                                 unit_id=f"DEMO-{i//2:05d}" if i%11==0 else f"DEMO-U{i:05d}",
                                 outcome="FAIL" if bad else "PASS", fault=rng.choice(["F-A","F-B","F-C"]) if bad else ""))

def _mapped_columns(header, mapping):
    if len(set(header)) != len(header):
        raise ValueError("Duplicate column names")
    if mapping is None:
        missing = [field for field in FIELDS if field not in header]
        if missing:
            raise ValueError("CSV missing required columns: " + ", ".join(missing))
        return dict(zip(FIELDS, FIELDS))
    if not isinstance(mapping, dict):
        raise ValueError("Column mapping must be a JSON object")
    unknown = set(mapping) - set(FIELDS)
    if unknown:
        raise ValueError("Unknown fields: " + ", ".join(sorted(unknown)))
    missing = [
        field for field in FIELDS
        if not isinstance(mapping.get(field), str) or not mapping[field]
    ]
    if missing:
        raise ValueError("Assign a column for: " + ", ".join(missing))
    if len(set(mapping.values())) != len(FIELDS):
        raise ValueError("Each field must use a different CSV column")
    for column in mapping.values():
        if column not in header:
            raise ValueError("CSV column not found: " + column)
    return mapping


def _unique_mapping(pairs):
    mapping = {}
    for field, column in pairs:
        if field in mapping:
            raise ValueError("Duplicate mapping field: " + field)
        mapping[field] = column
    return mapping


def read_records(path, mapping=None):
    """Read canonical records using optional field-to-header assignments."""
    unique, issues, valid = set(), Counter(), []
    with open(path, newline="", encoding="utf-8-sig") as stream:
        reader = csv.reader(stream, strict=True)
        header = [column.strip() for column in next(reader, [])]
        if not all(header):
            raise ValueError("CSV contains an empty column name")
        columns = _mapped_columns(header, mapping)
        positions = {field: header.index(column) for field, column in columns.items()}
        for values in reader:
            if not values:  # Match DictReader's handling of blank lines.
                continue
            if len(values) != len(header):
                raise ValueError(f"CSV row ending at line {reader.line_num} has {len(values)} columns; expected {len(header)}")
            try:
                row = {field: values[index].strip() for field, index in positions.items()}
                time = datetime.fromisoformat(row["timestamp"].replace("Z","+00:00"))
                if time.tzinfo is None or row["outcome"] not in {"PASS","FAIL"} or not all(row[k] for k in ("attempt_id","line","unit_id","variant")):
                    raise ValueError
                if row["attempt_id"] in unique:
                    issues["duplicate_attempt_id"] += 1
                    continue
                unique.add(row["attempt_id"])
                row["timestamp"] = time.astimezone(UTC)
                if row["outcome"]=="FAIL" and not row["fault"]: row["fault"]="UNCLASSIFIED"
                valid.append(row)
            except (ValueError, TypeError, KeyError):
                issues["invalid_row"] += 1
    return valid,dict(issues)

def shift_key(timestamp, start=7):
    """Two 12-hour UTC shifts; night-shift date anchored on its start."""
    if not isinstance(start, int) or not 0 <= start <= 23: raise ValueError("day start must be between 00 and 23 UTC")
    anchor=timestamp.replace(hour=start, minute=0,second=0,microsecond=0)
    if timestamp<anchor: anchor-=timedelta(days=1)
    night=timestamp>=anchor+timedelta(hours=12)
    return anchor.date().isoformat()+(" / night" if night else " / day")

def analyze(records, issues=None, day_start=7):
    by_hour, by_shift, faults, by_line, by_variant, units = {}, {}, Counter(), {}, {}, {}
    if not isinstance(day_start, int) or not 0 <= day_start <= 23: raise ValueError("day start must be between 00 and 23 UTC")
    for r in records:
        bucket = r["timestamp"].strftime("%Y-%m-%d %H:00 UTC")
        for groups, key in [(by_hour,bucket),(by_shift,shift_key(r["timestamp"],day_start)),(by_line,r["line"]),(by_variant,r["variant"])]:
            groups.setdefault(key,{"PASS":0,"FAIL":0})[r["outcome"]]+=1
        units.setdefault(r["unit_id"], []).append(r)
        if r["outcome"]=="FAIL": faults[r["fault"]]+=1
    failure_total=sum(faults.values())
    running=0; pareto=[]
    for code,count in sorted(faults.items(), key=lambda item:(-item[1],item[0])):
        running+=count
        pareto.append({"fault":code,"count":count,"cumulative_pct":round(100*running/failure_total,1)})
    ordered = [sorted(group, key=lambda r: (r["timestamp"], r["attempt_id"])) for group in units.values()]
    pct = lambda n, d: round(100*n/d, 2) if d else None
    first_pass = sum(g[0]["outcome"] == "PASS" for g in ordered)
    latest_pass = sum(g[-1]["outcome"] == "PASS" for g in ordered)
    return {"attempts":len(records),"unique_units":len(units),
            "attempt_pass_pct":pct(len(records)-failure_total,len(records)),
            "first_pass_units":first_pass,"first_pass_pct":pct(first_pass,len(units)),
            "latest_pass_units":latest_pass,"latest_pass_pct":pct(latest_pass,len(units)),
            "retested_units":sum(len(g)>1 for g in ordered), "by_variant":dict(sorted(by_variant.items())),
            "passed":sum(r["outcome"]=="PASS" for r in records), "failed":failure_total,
            "by_hour":dict(sorted(by_hour.items())), "by_shift":dict(sorted(by_shift.items())), "by_line":dict(sorted(by_line.items())),
            "pareto":pareto,"data_quality":issues or {}}

def render(summary, path):
    """Create a portable self-contained report; all supplied labels escaped."""
    counts = summary["by_hour"]
    maxn=max((sum(v.values()) for v in counts.values()),default=1)
    rows="".join(f'<div class="row"><span>{escape(k)}</span><div class="bar"><i style="width:{100*v["PASS"]/maxn:.2f}%"></i><b style="width:{100*v["FAIL"]/maxn:.2f}%"></b></div><span>{v["PASS"]} pass · {v["FAIL"]} fail</span></div>' for k,v in counts.items())
    peak=max((v["count"] for v in summary["pareto"]),default=1)
    fault="".join(f'<div class="row"><span>{escape(v["fault"])}</span><div class="bar"><i style="width:{100*v["count"]/peak:.2f}%"></i></div><span>{v["count"]} · {v["cumulative_pct"]}% cumulative</span></div>' for v in summary["pareto"])
    def table(groups):
        return '<table><thead><tr><th>Group</th><th>Pass</th><th>Fail</th></tr></thead><tbody>'+''.join(f'<tr><td>{escape(k)}</td><td>{v["PASS"]}</td><td>{v["FAIL"]}</td></tr>' for k,v in groups.items())+'</tbody></table>'
    quality=escape(json.dumps(summary["data_quality"],sort_keys=True))
    def fmt(value): return "N/A" if value is None else f"{value:.2f}%"
    yields = f'<section><h2>Unit yield metrics</h2><p>Attempt pass rate: {fmt(summary["attempt_pass_pct"])} · First-pass yield: {fmt(summary["first_pass_pct"])} · Latest-pass yield: {fmt(summary["latest_pass_pct"])} · Retested units: {summary["retested_units"]}</p><p>Metrics describe the supplied observation window only.</p></section>'
    Path(path).write_text(f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Shopfloor Insights</title>
<style>body{{font:16px/1.55 system-ui,sans-serif;background:#f3f6f1;color:#172c20;max-width:1100px;padding:30px;margin:auto}}h1{{font-size:clamp(2rem,5vw,4rem);line-height:1.1}}section{{padding:22px;background:white;border:1px solid #c8d8cc;margin:18px 0}}.note{{background:#fff0d4;padding:12px}}.stats{{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}}.stat{{background:#163b2b;color:white;padding:15px}}.stat strong{{display:block;font-size:2rem}}.row{{display:grid;grid-template-columns:180px 1fr 150px;align-items:center;gap:12px;margin:11px 0;font-size:.88rem}}.bar{{display:flex;background:#ebf0ea;height:20px}}i{{background:#507c61}}b{{background:#c18c43}}table{{width:100%;border-collapse:collapse}}th,td{{text-align:left;padding:9px;border-bottom:1px solid #ddd}}@media(max-width:600px){{body{{padding:13px}}.stats{{grid-template-columns:1fr 1fr}}.row{{grid-template-columns:1fr auto}}.bar{{grid-column:1 / -1;grid-row:2}}}}</style>
<h1>Shopfloor Insights</h1><p class="note">Independent demonstration — sample data is synthetic. If you supplied your own CSV, the report contains your input data; do not publish it without permission.</p>
<div class="stats">{''.join(f'<div class="stat"><strong>{summary[k]}</strong>{label}</div>' for k,label in [('attempts','Test attempts'),('unique_units','Unique units'),('passed','Pass'),('failed','Fail')])}</div>
{yields}<section><h2>Hourly test activity</h2><p>Green = pass · amber = fail · UTC hours</p>{rows or '<p>No valid events.</p>'}</section><section><h2>Fault ranking</h2>{fault or '<p>No failures.</p>'}</section>
<section><h2>Shift totals</h2>{table(summary['by_shift'])}<h2>Line totals</h2>{table(summary['by_line'])}<h2>Variant totals</h2>{table(summary['by_variant'])}</section><section><h2>Data quality</h2><p>{quality}</p></section><p>Independent demo by <a href="https://faresnov.com">Fares Al-Shubeilat</a>.</p></html>""",encoding="utf-8")

def main(argv=None):
    p=argparse.ArgumentParser(prog="shopfloor-insights", description=__doc__)
    p.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    sub=p.add_subparsers(dest="command",required=True)
    demo=sub.add_parser("generate")
    demo.add_argument("csv");demo.add_argument("--count",type=int,default=240);demo.add_argument("--seed",type=int,default=42)
    run=sub.add_parser("analyze");run.add_argument("csv");run.add_argument("--report");run.add_argument("--day-start",type=int,choices=range(24),default=7)
    run.add_argument("--line");run.add_argument("--variant");run.add_argument("--output",help="Write summary JSON to this path")
    run.add_argument("--mapping", type=Path, help="JSON object mapping each required field to a CSV header")
    a=p.parse_args(argv)
    if a.command=="generate":
        if a.count<1: p.error("count must be positive")
        generate(a.csv,a.count,a.seed)
    else:
        try:
            mapping = None
            if a.mapping is not None:
                mapping = json.loads(a.mapping.read_text(encoding="utf-8-sig"), object_pairs_hook=_unique_mapping)
                if not isinstance(mapping, dict):
                    raise ValueError("Column mapping must be a JSON object")
            records,issues=read_records(a.csv, mapping)
        except (OSError, ValueError, csv.Error) as error:
            p.error(str(error))
        records=[r for r in records if (a.line is None or r["line"]==a.line) and (a.variant is None or r["variant"]==a.variant)]
        summary=analyze(records,issues,a.day_start)
        if a.report:render(summary,a.report)
        output=json.dumps(summary,indent=2)
        if a.output: Path(a.output).write_text(output+"\n",encoding="utf-8")
        print(output)
if __name__=="__main__": main()
