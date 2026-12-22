# Sources

List every dataset and outside source here: its name, where you got it (a
link), and its license. Your agent should add to this as you go.

| Data | Where it came from | License |
| --- | --- | --- |
| jumlah-penumpang-angkutan-umum-yang-terlayani-per-hari-komponen-data.xlsx (daily passengers served by public transport in Jakarta, by mode, 2024-01-01 to 2026-10-31) | Satu Data Jakarta, https://satudata.jakarta.go.id/dataset/jumlah-penumpang-angkutan-umum-yang-terlayani-perhari | Public domain, as stated by the Jakarta government at https://www.jakarta.go.id/index.php/satu-data |
| app/mrt-fridays-train.json (MRT only, full Monday-to-Friday weeks, Fridays 2024-01-05 to 2025-10-31, 96 weeks) | Derived from the Satu Data Jakarta file above by tools/prep_data.py | Same as the source file: public domain |
| app/mrt-fridays-test.json (the locked test set: 52 weeks of MRT passengers, Fridays 2025-11-07 to 2026-10-30; opened once on 2026-12-19) | Made from the Satu Data Jakarta file above by `tools/prep_data.py --open-test` | Public domain, as stated by the Jakarta government at https://www.jakarta.go.id/index.php/satu-data |
