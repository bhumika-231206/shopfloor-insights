# Reproducible Shopfloor Insights benchmarks

All datasets here are fictional and generated independently. No employer, customer, research-participant, or machine data. MIT license applies to the original code and synthetic fixtures.

## Small independently specified oracle

`ground-truth.csv` contains eleven input data rows: 9 valid attempts, 1 duplicate attempt ID and 1 invalid timestamp. The records exercise UTC shift boundaries, an explicit offset, blank failure code, tied timestamps, retests, and row-order independence for ties. `ground-truth-expected.json` records independently reasoned results rather than copying an engine output. For day start 07:00 UTC:

- Distinct units: U01–U05 (5). First passing units U02, U04, U05 (3/5 = 60%). Latest passing units U01, U02, U03, U05 (4/5 = 80%).
- Passing attempts A02, A03, A06, A07, A09 (5/9 = 55.56%); failed attempts A01, A04, A05, A08 (4). Retested units: U01, U03 and U04 (3).
- A07 and A08 are tied in time and deliberately reversed in CSV order; the lexical attempt-ID tie break puts A07 first.
- A01 belongs to the preceding night's shift; A04–A06 belong to January 1 night; A07–A09 belong to January 2 day. A02 and A03 belong to January 1 day.
- Blank failure code becomes UNCLASSIFIED; all four distinct faults occur once and cumulative shares are 25%, 50%, 75%, 100% in lexical fault order.

Run both engines against the same fixtures:

```sh
python -m unittest discover -s tests
node --test web/*.test.mjs
python shopfloor.py analyze benchmarks/ground-truth.csv --report report.html --output summary.json
```

## Deterministic throughput dataset

The generator creates a CSV from a closed-form rule: row i uses unit floor(i/2), fails only when i is divisible by 10, and has a UTC timestamp start + i seconds. Counts are mathematically known for any selected N: attempts N, distinct units ceil(N/2), failures ceil(N/10). It writes locally then measures parse and analysis phases. No synthetic values are claims about a real plant.

```sh
python benchmarks/run_benchmark.py --count 100000 --csv sample-100k.csv --json benchmark-python.json
node scripts/benchmark.mjs 100000
```

The existing JavaScript benchmark uses the same generator rule, but builds the CSV in memory. Compare parse and summarize only, not file I/O or complete browser rendering. Python timings include opening and reading the file; report local OS and runtime, input bytes, count and timings. They are machine-specific and not guaranteed latency. CSV files can be produced at 10k, 100k or 300k attempts; keep them local as needed. Use the fixture and expected results to check correctness before comparing performance.

## Interpret and cite

The benchmarks validate these explicit contracts, not all edge cases or industrial standards. Browser and Python parsers have documented differences for malformed CSV and timestamp precision. Cite exact source commit/package version and the archived browser DOI only for its archived version. Use synthetic records in public issues.

## Recorded local baseline

A single Windows run on 2026-12-25 using Python 3.12.0 and Node v24.22.3 verified 100,000 attempts, 50,000 unique units, 10,000 failed attempts and 90,000 passed attempts. The exact observed parse/summarize times and byte counts are recorded in [results/windows-2026-12-25.json](results/windows-2026-12-25.json). Python included disk input and Node used an in-memory CSV; the 1-byte difference is the final newline. Do not present the timings as directly comparable speed claims. Re-run on your own hardware.
