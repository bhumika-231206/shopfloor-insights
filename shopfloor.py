"""Compatibility entry point for the original source-checkout CLI."""
from shopfloor_insights.cli import FIELDS, UTC, generate, read_records, shift_key, analyze, render, main

if __name__ == "__main__":
    main()
