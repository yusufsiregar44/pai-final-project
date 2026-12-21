# Payday Friday Checker

![Payday Friday Checker: the hero card with the question, and the "Why I care" cards](thumbnail/thumbnail.png)

**Is Friday more likely to beat the weekday average during payday weeks on
the Jakarta MRT?**

This is my final project for **Probability for AI**, a free online course
from Stanford. It is a small interactive website that answers the question
with conditional probability.

## The idea

I use the Jakarta MRT every Friday to hang out with my office friends. After
payday, people have more money to go out. So I guessed that Friday gets more
MRT passengers in payday week.

- **E, "Friday wins":** Friday has more MRT passengers than the average of
  Monday to Thursday of the same week.
- **F, "payday week":** the Monday-to-Sunday week with the 25th in it.
- **What I want:** P(E | F), the chance that Friday wins given a payday week.

## The model

Each week has two possible outcomes: Friday wins or it does not. I model this
as a Bernoulli random variable with two parameters.

- θ₁ is the probability that Friday wins during a payday week.
- θ₂ is the probability that Friday wins during any other week.

I estimated both parameters by counting.

## Results

My guess, before comparing payday weeks with other weeks: I was about 70%
sure that Friday wins more often in payday week.

| Weeks | Payday weeks | Other weeks |
| --- | --- | --- |
| Training (96 weeks, January 2024 to October 2025) | 11 of 22 = 50% | 60 of 74 = 81% |
| Locked test set (52 weeks, November 2025 to October 2026) | 9 of 12 = 75% | 24 of 40 = 60% |
| All weeks (148 weeks) | 20 of 34 = 59% | 84 of 114 = 74% |

The two periods point in different directions, and there are few payday
weeks. So the data does not give sufficient evidence to support my guess. The
website shows the rough 95% ranges and the honest limits.

The locked test set was opened once, on 19 December 2026, after the events
and the payday rule were fixed.

## Run it

You need Node.js.

```
npm install
npm run dev
```

Then open the link that it prints.

To check the website against the course's upload rules:

```
node tools/check.mjs
```

## What is in this folder

| Path | What it is |
| --- | --- |
| `app/` | The website. Only this folder is uploaded. |
| `app/App.tsx` | The page. |
| `app/PaydayWidgets.tsx` | The dot grid, the chart, the range bars and the table. |
| `app/paydayStats.ts` | The counting code. |
| `app/mrt-fridays-train.json` | The 96 training weeks. |
| `app/mrt-fridays-test.json` | The 52 weeks of the locked test set. |
| `tools/prep_data.py` | Makes the two data files from the source spreadsheet. |
| `thumbnail/thumbnail.png` | The thumbnail for the submission. |
| `SOURCES.md` | The data source and its license. |
| `AI-NOTES.md` | What the AI did, and what I did and decided. |

## Data

Daily passengers served by public transport in Jakarta ("Jumlah penumpang
angkutan umum yang terlayani per hari"), from
[Satu Data Jakarta](https://satudata.jakarta.go.id/dataset/jumlah-penumpang-angkutan-umum-yang-terlayani-perhari).
The [Jakarta government](https://www.jakarta.go.id/index.php/satu-data) states
that the datasets on this portal can be categorized as public domain.

## Use of AI

I built this project with Claude Code, and a second AI tool (Codex) reviewed
it. The question, the guess, the model, the locked test set and the meaning of
the results are my own decisions. `AI-NOTES.md` has the full record.

The course's rules for agents are in `AGENTS.md`, and its AI policy is in
`AI-POLICY.md`.
