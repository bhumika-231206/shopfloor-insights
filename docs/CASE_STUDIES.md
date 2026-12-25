# Reproducible fictional industrial case studies

Use the **Case studies** section to load each example. The deterministic generator is web/cases.mjs. Release assets case-drift.csv, case-rework.csv and case-capacity.csv were generated from that exact module. These examples are independent and synthetic; no actual production results, employer measurements, customer names or proprietary process parameters are represented.

## A. Assembly quality drift

**Problem:** A fictional cell shows a sharp rise in failed first-pass tests.

**Method:** Select Load case → daily history → first-pass unit failure → five baseline periods. Ten UTC dates contain 100 distinct units each. Baseline days 1–5 each have five first failures (5%). Day 7 has 18 failures; day 8 has 15; all other days have five. Use a fixed 3-sigma variable-denominator limit.

**Expected result:** 1,000 valid attempts; monitor p0 = 5%; at n=100, upper limit ≈11.54%; January 7 and 8 both high signals. Other monitor periods are within limits. Under assumptions, those two periods deserve follow-up. This detects simulated signals, not the root cause or actual corrective-action effectiveness. Export the signal CSV and use a report to record an investigation.

## B. Battery EOL retest visibility

**Problem:** Retest success can hide initial failures when interpreting aggregate pass rates.

**Method:** Load synthetic EOL case. Six days each have 30 distinct DEMO-A / PACK-X units and 30 DEMO-B / PACK-Y units. A fails 3/30; B fails 6/30. Two of each line's initially failed units per day retest successfully. Filter by line and compare observation windows; clear filters and select exact unit in the traceability workspace.

**Expected result:** 360 unique units, 384 attempts. A FPY = 90%, B FPY = 80%. A latest-pass yield = 96.67%; B latest-pass yield = 86.67%. Entire-window FPY = 85%, latest pass = 91.67%. The reporting change makes initial failures visible; this is not a reduction in actual defects or a claim of industrial deployment.

## C. Equipment availability and measurement review

**Problem:** Test pass rates alone cannot explain capacity losses and measurement variation.

**Method:** Load equipment case, which also loads the independent synthetic OEE period, downtime reasons and cycle-time measurements. Measured production inputs: 480 planned minutes, 60 downtime minutes, 30 ideal seconds, 760 pieces, 740 first-time good pieces. Analyze independently supplied measurement series with I-MR, then select the OEE and SPC report sections.

**Expected result:** Availability 87.50%, performance 90.48%, quality 97.37%, OEE 77.08%. The fictional cycle-time excursion crosses the estimated individual limit. The test-log dataset is illustrative, not the source of OEE denominators. Investigate the simulated signal rather than using it to approve a product.

## Reproduce and extend

Run node --test web/*.test.mjs and node scripts/build-browser.mjs to generate case files and the Excel example into dist. Use independently created synthetic cases for contributions; do not publish employer or customer records. For interpretation and boundaries see ADVANCED_ANALYTICS.md and ENGINEERING_GUIDE.md.
