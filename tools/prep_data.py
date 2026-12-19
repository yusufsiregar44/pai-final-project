#!/usr/bin/env python3
"""Turn the Satu Data Jakarta passenger file into small JSON files for the app.

Keeps MRT only, in whole weeks (Monday to Friday, all five days present).
A week belongs to the period that holds its Friday.

    python3 tools/prep_data.py               # training weeks, Fridays 2024-01-05 .. 2025-10-31
    python3 tools/prep_data.py --open-test   # LOCKED TEST SET, Fridays 2025-11-07 .. 2026-10-30

Run --open-test only once, at the end, when the student decides.
Uses the Python standard library only.
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
XLSX = ROOT / 'jumlah-penumpang-angkutan-umum-yang-terlayani-per-hari-komponen-data.xlsx'
TRAIN_OUT = ROOT / 'app' / 'mrt-fridays-train.json'
TEST_OUT = ROOT / 'app' / 'mrt-fridays-test.json'

MODES = {'MRT': 'mrt'}
MIN_COUNT = {'MRT': 1000}  # plausibility: the MRT carries far more than this on any day
FIRST_DAY = date(2024, 1, 1)
LAST_DAY = date(2026, 10, 31)
TEST_START = date(2025, 11, 1)
ROWS_PER_MODE = (LAST_DAY - FIRST_DAY).days + 1  # 1035
EXPECTED_TRAIN_WEEKS = 96
EXPECTED_TEST_WEEKS = 52
EXCEL_EPOCH = date(1899, 12, 30)

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
TEXT_TAG = '{%s}t' % NS['m']


def column_index(ref):
    letters = re.match(r'[A-Z]+', ref).group()
    n = 0
    for ch in letters:
        n = n * 26 + ord(ch) - 64
    return n - 1


def read_sheet_rows(path):
    """Return the rows of the only sheet as lists of strings (or None)."""
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        shared = []
        if 'xl/sharedStrings.xml' in names:
            for si in ET.parse(z.open('xl/sharedStrings.xml')).getroot().findall('m:si', NS):
                shared.append(''.join(t.text or '' for t in si.iter(TEXT_TAG)))
        sheets = sorted(n for n in names if re.match(r'xl/worksheets/sheet\d+\.xml$', n))
        if len(sheets) != 1:
            sys.exit(f'Expected one sheet, found {len(sheets)}: {sheets}')
        rows = []
        for r in ET.parse(z.open(sheets[0])).getroot().iter('{%s}row' % NS['m']):
            cells = {}
            for c in r.findall('m:c', NS):
                v, kind = c.find('m:v', NS), c.get('t')
                if kind == 'inlineStr':
                    val = ''.join(x.text or '' for x in c.iter(TEXT_TAG))
                elif v is None:
                    val = None
                elif kind == 's':
                    val = shared[int(v.text)]
                else:
                    val = v.text
                cells[column_index(c.get('r'))] = val
            rows.append([cells.get(i) for i in range(max(cells) + 1)] if cells else [])
        return rows


def parse_date(value):
    text = (value or '').strip()
    if re.fullmatch(r'\d{4}-\d{2}-\d{2}', text):
        return date.fromisoformat(text)
    if re.fullmatch(r'\d+(\.0+)?', text):
        return EXCEL_EPOCH + timedelta(days=int(float(text)))
    sys.exit(f'Unknown date in column tanggal: {value!r}')


def parse_count(value, mode, day):
    """Counts come as numbers or as text like '125,239' (comma = thousands).

    A count must be a whole number: '125239.0' is fine, '125239.5' is refused.
    Error messages name the date only, never the value: it may belong to the locked test set.
    """
    text = (value or '').strip().replace(',', '')
    if not re.fullmatch(r'\d+(\.0+)?', text):
        sys.exit(f'{mode}: passenger count on {day} is not a whole number.')
    count = int(text.split('.')[0])
    if count < MIN_COUNT.get(mode, 0):
        sys.exit(f'{mode}: passenger count on {day} is too small to be real.')
    return count


def load_counts():
    """Return {mode_key: {date: count}} for MRT, after checks."""
    rows = read_sheet_rows(XLSX)
    header = [(h or '').strip() for h in rows[0]]
    for name in ('tanggal', 'jenis_moda', 'jumlah_penumpang_per_hari'):
        if name not in header:
            sys.exit(f'Column {name!r} is missing. Header: {header}')
    i_date = header.index('tanggal')
    i_mode = header.index('jenis_moda')
    i_count = header.index('jumlah_penumpang_per_hari')

    counts = {key: {} for key in MODES.values()}
    for row in rows[1:]:
        if len(row) <= max(i_date, i_mode, i_count):
            continue
        mode = (row[i_mode] or '').strip().upper()
        if mode not in MODES:
            continue
        day = parse_date(row[i_date])
        by_day = counts[MODES[mode]]
        if day in by_day:
            sys.exit(f'{mode}: date {day} repeats.')
        by_day[day] = parse_count(row[i_count], mode, day)

    for mode, key in MODES.items():
        by_day = counts[key]
        if len(by_day) != ROWS_PER_MODE:
            sys.exit(f'{mode}: expected {ROWS_PER_MODE} rows, found {len(by_day)}.')
        day = FIRST_DAY
        while day <= LAST_DAY:
            if day not in by_day:
                sys.exit(f'{mode}: date {day} is missing.')
            day += timedelta(days=1)
    return counts


def full_weeks(by_day, first_friday, last_friday):
    """Weeks whose Friday is in [first_friday, last_friday] and whose Monday to Friday all exist."""
    weeks = []
    friday = first_friday + timedelta(days=(4 - first_friday.weekday()) % 7)
    while friday <= last_friday:
        days = [friday - timedelta(days=k) for k in (4, 3, 2, 1, 0)]
        if all(d in by_day for d in days):
            weeks.append({
                'friday': friday.isoformat(),
                'monThu': [by_day[d] for d in days[:4]],
                'fri': by_day[friday],
            })
        friday += timedelta(days=7)
    return weeks


def write_rows(path, rows):
    body = ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows)
    path.write_text('[\n' + body + '\n]\n', encoding='utf-8')


def check_split():
    """No week may straddle the split: the first test week must start on or after TEST_START."""
    first_test_friday = TEST_START + timedelta(days=(4 - TEST_START.weekday()) % 7)
    first_test_monday = first_test_friday - timedelta(days=4)
    if first_test_monday < TEST_START:
        sys.exit(f'The week of {first_test_friday} straddles the test split {TEST_START}.')


def check_count(weeks, expected, label):
    if len(weeks) != expected:
        sys.exit(f'{label}: expected {expected} weeks, found {len(weeks)}.')


def main():
    open_test = sys.argv[1:] == ['--open-test']
    if sys.argv[1:] and not open_test:
        sys.exit('Usage: python3 tools/prep_data.py [--open-test]')
    if FIRST_DAY.weekday() != 0:
        sys.exit(f'{FIRST_DAY} must be a Monday.')
    check_split()
    mrt = load_counts()['mrt']

    if open_test:
        weeks = full_weeks(mrt, TEST_START, LAST_DAY)
        check_count(weeks, EXPECTED_TEST_WEEKS, 'Test')
        write_rows(TEST_OUT, weeks)
        print(f'Test weeks: {len(weeks)}')
        return

    weeks = full_weeks(mrt, FIRST_DAY, TEST_START - timedelta(days=1))
    check_count(weeks, EXPECTED_TRAIN_WEEKS, 'Training')
    write_rows(TRAIN_OUT, weeks)
    zero_weeks = sum(1 for w in weeks if w['fri'] == 0 or 0 in w['monThu'])
    print(f'Training weeks: {len(weeks)}')
    print(f'Training weeks with a count of 0: {zero_weeks}')


if __name__ == '__main__':
    main()
