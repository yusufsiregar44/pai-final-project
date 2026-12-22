// Payday Friday Checker: is Friday more likely to beat the weekday average during payday weeks on the Jakarta MRT?
// Counting and conditional probability only. The events and the counts live in paydayStats.ts.
import {useState, type ReactNode} from 'react';
import './payday.css';
import trainWeeks from './mrt-fridays-train.json';
import testWeeks from './mrt-fridays-test.json';
import {
  type Counts, type Group, type Week, counts, countsUsable, fridayOfWeek, fridayWins, groupChance, groupOfWeek,
  isIsoDate, isUsableWeek, monThuAverage, paydayWeeksBetween, roughHalfWidth, twentyFifthInWeek,
} from './paydayStats';
import {
  type WeekSet, ChanceChart, CompareTable, DotGrid, Formula, GROUP_NAME, GroupSwitch, RangeWidget, Section, groupFormula,
  pct,
} from './PaydayWidgets';

// LOCKED TEST SET. Opened once, on 2026-12-19, when the student said so:
// python3 tools/prep_data.py --open-test   (wrote app/mrt-fridays-test.json)
const testRows: Week[] | null = testWeeks;

const trainRows: Week[] = trainWeeks;
/** The example week: it has no public holiday, and the 25th is in it. */
const EXAMPLE_DATE = '2024-01-26';
/** The first day of the locked year. Weeks from here on are not shown until the test set is opened. */
const LOCKED_FROM = '2025-11-01';
/** The last Friday of the locked year. The page has no MRT numbers for later weeks. */
const LOCKED_LAST_FRIDAY = '2026-10-30';
/** Payday weeks in the locked year, from the calendar only: Fridays 7 November 2025 to 30 October 2026. */
const LOCKED_YEAR_PAYDAY_WEEKS = paydayWeeksBetween('2025-11-07', LOCKED_LAST_FRIDAY);
/** The dates the date picker accepts. */
const PICK_FIRST = '2024-01-01';
const PICK_LAST = '2027-12-31';
const inPickRange = (date: string) => isIsoDate(date) && date >= PICK_FIRST && date <= PICK_LAST;

/**
 * The test rows, only if they pass every check: not empty, every week usable, every Friday in the locked year,
 * no Friday twice (in the test file, or also in training), and both payday weeks and other weeks present.
 * Otherwise null, and the page shows no test numbers.
 */
function checkedTestRows(rows: Week[]): Week[] | null {
  if (rows.length === 0 || !rows.every(isUsableWeek)) return null;
  const fridays = new Set(trainRows.map(w => w.friday));
  for (const w of rows) {
    if (w.friday < LOCKED_FROM || w.friday > LOCKED_LAST_FRIDAY || fridays.has(w.friday)) return null;
    fridays.add(w.friday);
  }
  return countsUsable(counts(rows)) ? rows : null;
}

/** The opened test rows after their checks, or null while the test set is locked or when a check fails. */
const openTestRows: Week[] | null = testRows === null ? null : checkedTestRows(testRows);

const num = (n: number) => Math.round(n).toLocaleString('en-US');
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {...o, timeZone: 'UTC'});
const longDate = (iso: string) => fmt(iso, {day: 'numeric', month: 'long', year: 'numeric'});
const weekday = (iso: string) => fmt(iso, {weekday: 'long'});

/** "50% in payday week" and the short line for the result card, for each group. */
const HEADLINE: Record<Group, string> = {
  all: 'in any week (training)', payday: 'in payday week (training)', other: 'in other weeks (training)',
};
const RESULT_LINE: Record<Group, string> = {
  all: 'chance that Friday wins, in any training week',
  payday: 'chance that Friday wins, given a payday week, in the training weeks',
  other: 'chance that Friday wins, given a week that is not a payday week, in the training weeks',
};
const RESULT_NOTE: Record<Group, string> = {
  all: 'Look at all the weeks and count.',
  payday: '"Given F" means: look only at the payday weeks, then count again.',
  other: '"Given not F" means: look only at the other weeks, then count again.',
};

function DataLine() {
  return (
    <p className="source">
      Data: daily passengers served by public transport in Jakarta ("Jumlah penumpang angkutan umum yang terlayani
      per hari"), from <a href="https://satudata.jakarta.go.id/dataset/jumlah-penumpang-angkutan-umum-yang-terlayani-perhari">Satu Data Jakarta</a> (satudata.jakarta.go.id).
      License: public domain, as stated by the <a href="https://www.jakarta.go.id/index.php/satu-data">Jakarta government</a>.
    </p>
  );
}

const dotsLabel = (c: Counts, group: Group) => {
  const {wins, weeks} = groupChance(c, group);
  return `Dot grid, one dot for each training week, filled when Friday wins. ${GROUP_NAME[group]}: ${weeks}. ` +
    `Friday wins in ${wins}. ${groupFormula(c, group)}.`;
};

/** The numbers of one week: Friday passengers, the Monday-to-Thursday average, and whether Friday wins. */
function WeekStats({week}: {week: Week}) {
  const wins = fridayWins(week);
  return (
    <div className="stats">
      <div className="stat"><span className="stat-label">Friday passengers</span><strong>{num(week.fri)}</strong></div>
      <div className="stat">
        <span className="stat-label">Monday to Thursday average</span><strong>{num(monThuAverage(week))}</strong>
      </div>
      <div className={wins ? 'stat stat-win' : 'stat'}>
        <span className="stat-label">Result</span><strong>{wins ? 'Friday wins' : 'Friday does not win'}</strong>
      </div>
    </div>
  );
}

/** What the date picker says about the week of the picked date. */
function WeekReport({date}: {date: string}) {
  if (!inPickRange(date)) {
    return <p className="week-report">Pick a date from January 2024 to December 2027.</p>;
  }
  const friday = fridayOfWeek(date);
  const the25th = twentyFifthInWeek(friday);
  const verdict = `Friday ${longDate(friday)} is ${the25th ? 'in' : 'not in'} a payday week.`;
  let body: ReactNode = null;
  if (friday < LOCKED_FROM) {
    const week = trainRows.find(w => w.friday === friday);
    if (week) body = <WeekStats week={week} />;
  } else if (openTestRows === null) {
    body = <p className="muted">This week is in the locked year or later. Its numbers are not shown.</p>;
  } else if (friday <= LOCKED_LAST_FRIDAY) {
    const week = openTestRows.find(w => w.friday === friday);
    if (week) {
      body = (
        <>
          <WeekStats week={week} />
          <p className="muted">This week is in the locked year. The dots show training weeks only.</p>
        </>
      );
    }
  }
  return (
    <div className="week-report">
      <p><strong>{verdict}</strong>{the25th && ` The 25th is the ${weekday(the25th)} of this week.`}</p>
      {body}
    </div>
  );
}

const guessText = (guess: string) => {
  if (guess.trim() === '') return 'You have not typed a guess yet.';
  const g = Number(guess);
  return g >= 0 && g <= 100 ? `You guessed ${Math.round(g)}%.` : 'Type a number from 0 to 100.';
};

/** The locked test set: the same counts on November 2025 to October 2026, next to training. */
function LockedTest({rows, train, group, guess}: {rows: Week[] | null; train: Counts; group: Group; guess: string}) {
  const compare = (
    <p>{guessText(guess)} In training, Friday wins in {pct(train.pEgivenF)} of payday weeks.</p>
  );
  if (rows === null) {
    return (
      <div className="card locked">
        <p className="locked-title"><span aria-hidden="true" className="lock-icon" />Locked: November 2025 to October 2026</p>
        <p>Opened once, at the end, when I decide. No test numbers are shown yet.</p>
        {compare}
      </div>
    );
  }
  const checked = checkedTestRows(rows);
  if (checked === null) {
    return (
      <div className="card" role="alert">
        The test file is empty, has a broken week, has a week outside the locked year, repeats a Friday, or has no
        payday week or no other week. No test numbers are shown.
      </div>
    );
  }
  const c = counts(checked);
  const sets: WeekSet[] = [
    {name: 'Training', c: train},
    {name: 'Locked year', c},
    {name: 'All weeks', c: counts([...trainRows, ...checked])},
  ];
  return (
    <div className="card result">
      <p className="big-number">{pct(c.pEgivenF)}</p>
      <p className="result-line">chance that Friday wins, given a payday week, in the locked year</p>
      <Formula className="result-formula" text={groupFormula(c, 'payday')} />
      {compare}
      <CompareTable sets={sets} group={group} />
      <RangeWidget sets={sets} group={group} />
      <p>
        The locked year is the test: these weeks were not used to choose the events or the rule. "All weeks" uses
        every week I have: training and the locked year together.
      </p>
    </div>
  );
}

/** The page after the training data passed its checks. */
function Checker({c}: {c: Counts}) {
  const [group, setGroup] = useState<Group>('payday');
  const [date, setDate] = useState(EXAMPLE_DATE);
  const [guess, setGuess] = useState('');
  const current = groupChance(c, group);
  const pickedFriday = isIsoDate(date) ? fridayOfWeek(date) : undefined;

  const pickDate = (value: string) => {
    setDate(value);
    if (inPickRange(value)) setGroup(groupOfWeek(fridayOfWeek(value)));
  };

  return (
    <>
      <div className="topbar">
        <span className="topbar-name">Payday Friday Checker</span>
        <span>{GROUP_NAME[group]} (training): <strong>{pct(current.chance)}</strong></span>
      </div>
      <main className="page">
        <header className="card hero">
          <div>
            <p className="eyebrow">Payday Fridays</p>
            <h1>Payday Friday Checker</h1>
            <p className="hero-question">Is Friday more likely to beat the weekday average during payday weeks on the Jakarta MRT?</p>
          </div>
          <div className="hero-widget">
            <DotGrid mini weeks={trainRows} group={group} label={dotsLabel(c, group)} />
            <p><strong className="hero-number">{pct(current.chance)}</strong> {HEADLINE[group]}</p>
          </div>
        </header>

        <Section label="Why I care">
          <div className="pair">
            <div className="card">
              <h3>My Friday</h3>
              <p>I use the Jakarta MRT every Friday to hang out with my office friends.</p>
            </div>
            <div className="card card-accent">
              <h3>My idea</h3>
              <p>After payday, people have more money to go out. So Friday should get more MRT passengers in payday week.</p>
              <hr />
              <p>The data counts all passengers. It cannot tell a hangout trip from a work trip.</p>
            </div>
          </div>
        </Section>

        <Section label="Check a Friday">
          <div className="card input-row">
            <div>
              <label htmlFor="pick-date" className="input-label">Pick a date</label>
              <p id="pick-date-help" className="muted">Any day. I use the Friday of that week.</p>
            </div>
            <input id="pick-date" type="date" value={date} min={PICK_FIRST} max={PICK_LAST}
              aria-describedby="pick-date-help" onChange={e => pickDate(e.target.value)} />
          </div>
          <WeekReport date={date} />
          <div className="card input-row">
            <div>
              <label htmlFor="guess" className="input-label">Your guess</label>
              <p id="guess-help" className="muted">
                How often does Friday win in payday week? Type a number from 0 to 100, before you scroll down.
              </p>
            </div>
            <span className="number-input">
              <input id="guess" type="number" min={0} max={100} step={1} inputMode="numeric" value={guess}
                aria-describedby="guess-help" onChange={e => setGuess(e.target.value)} />
              <span aria-hidden="true">%</span>
            </span>
          </div>
          <p className="note">
            My guess: I had previously explored general Friday passenger numbers. Before comparing payday weeks with
            other weeks, and before opening the locked test set, I was about 70% sure that Friday wins more often in
            payday week than in other weeks.
          </p>
          <DataLine />
          <p className="source">
            {trainRows.length} training weeks, January 2024 to October 2025. The next year, November 2025 to October 2026, was locked away as a
            test set. I opened it once, on 19 December 2026.
          </p>
        </Section>

        <Section label="Write it in events">
          <p>An event is something that happens or does not happen in a week. P means "the chance of".</p>
          <div className="card events">
            <div className="event">
              <Formula className="event-symbol" text="E" />
              <p><strong>Friday wins:</strong> Friday has more MRT passengers than the average of Monday to Thursday</p>
              <Formula className="event-chance" text={`P(E) = ${pct(c.pE)}`} />
            </div>
            <div className="event">
              <Formula className="event-symbol" text="F" />
              <div>
                <p><strong>payday week:</strong> the week with the 25th in it, Monday to Sunday</p>
                <p className="muted">If the 25th is a Saturday or Sunday, payday week is the week that ends on that weekend.</p>
              </div>
              <span className="event-chance">
                what I want: <Formula text="P(E | F)" />, the chance of <Formula text="E" /> given <Formula text="F" />
              </span>
            </div>
          </div>
          <p>count(E) is the number of weeks where E happens. n is the number of all weeks.</p>
          <ol className="steps">
            <li className="card step">
              <Formula text="P(E) ≈ count(E) ÷ n" />
              <p>the chance that Friday wins in any week: count the weeks where it happens, divide by all weeks</p>
            </li>
            <li className="card step">
              <Formula text="P(E | F)" />
              <p>the bar | means "given": look only at payday weeks</p>
            </li>
            <li className="card step">
              <Formula text="P(E | F) ≈ count(E and F) ÷ count(F)" />
              <p>count the payday weeks where Friday wins, divide by all payday weeks</p>
            </li>
          </ol>
        </Section>

        <Section label="My model">
          <div className="card">
            <p>
              Each week has two possible outcomes. Friday either beats the Monday-to-Thursday average or it does not.
              I model this as a Bernoulli random variable with two parameters.
            </p>
            <ul>
              <li>θ₁ is the probability that Friday wins during a payday week.</li>
              <li>θ₂ is the probability that Friday wins during any other week.</li>
            </ul>
            <p>
              I estimated these parameters by counting how often Friday won in each group of training weeks. This gave
              me θ₁ = {pct(c.pEgivenF)} and θ₂ = {pct(c.pEgivenNotF)}.
            </p>
          </div>
        </Section>

        <Section label="Count the weeks">
          <GroupSwitch group={group} onChange={setGroup} />
          <div className="card grid-card">
            <DotGrid weeks={trainRows} group={group} picked={pickedFriday} label={dotsLabel(c, group)} />
            <ul className="legend">
              <li><span aria-hidden="true" className="dot dot-win" /> Friday wins</li>
              <li><span aria-hidden="true" className="dot" /> Friday does not win</li>
              <li><span aria-hidden="true" className="dot dot-picked" /> the week you picked</li>
            </ul>
            <p className="muted">One dot is one training week. Read left to right, row by row, from January 2024 to October 2025.</p>
          </div>
          <div className="card result">
            <p className="big-number">{pct(current.chance)}</p>
            <p className="result-line">{RESULT_LINE[group]}</p>
            <Formula className="result-formula" text={groupFormula(c, group)} />
            <p className="muted">{RESULT_NOTE[group]}</p>
            <p aria-live="polite" className="visually-hidden">
              {GROUP_NAME[group]}, training weeks: Friday wins in {current.wins} of {current.weeks} weeks, {pct(current.chance)}.
            </p>
          </div>
        </Section>

        <Section label="Chance that Friday wins, by kind of week (training weeks)">
          <div className="card">
            <ChanceChart c={c} group={group} />
            <p className="muted">The dark bar with the bold name is the group you picked above.</p>
          </div>
        </Section>

        <Section label="How sure can I be?">
          <div className="card">
            <RangeWidget sets={[{name: 'Training', c}]} group={group} />
            <p>
              These approximate 95% ranges show how uncertain my estimates are. They assume that the weeks are
              independent and that the true chances stay the same over time.
            </p>
            <p>There are only {c.f} payday weeks. A small count gives a shaky number.</p>
            <p>
              The course gives a rough rule: the 95% range is at most plus or minus 1 ÷ √n. n is the number of weeks in
              the group. √ means square root.
            </p>
            <p>
              For payday weeks: <Formula text={`1 ÷ √${c.f} ≈ ${roughHalfWidth(c.f).toFixed(2)}`} />, so{' '}
              {pct(c.pEgivenF)} ± {pct(roughHalfWidth(c.f))}.
            </p>
          </div>
        </Section>

        <Section label={'The answer: locked test set, opened 19\u00a0December\u00a02026'}>
          <LockedTest rows={testRows} train={c} group={group} guess={guess} />
        </Section>

        <Limits c={c} />
        <Meaning />
      </main>
      <Footer />
    </>
  );
}

function Limits({c}: {c: Counts}) {
  return (
    <Section label="Honest limits">
      <div className="card">
        <ul className="limits">
          <li>The data counts passengers, not hangout trips.</li>
          <li>Not every employer pays on the 25th.</li>
          <li>
            Public holidays stay in. Some payday weeks have a public holiday. For example, Friday 29 March 2024 was Good
            Friday.
          </li>
          <li>Payday week is always near the end of the month. So I cannot tell payday from other end-of-month causes.</li>
          <li>There are few payday weeks: {c.f} in training, {LOCKED_YEAR_PAYDAY_WEEKS} in the locked year.</li>
          <li>Counting can show a pattern, not a cause.</li>
        </ul>
      </div>
    </Section>
  );
}

function Meaning() {
  return (
    <Section label="What this means — in my own words">
      <div className="card">
        <p>
          In the training data, Friday passenger numbers exceeded the Monday-to-Thursday average of the same week in
          50% of payday weeks, compared with 81% of other weeks. However, the locked year showed the opposite
          pattern, with probabilities of 75% and 60%, respectively. These results conflict. They do not give
          sufficient evidence to support my initial belief that Fridays are more likely to be busier during payday
          weeks. I held that belief with 70% confidence. One possible reason for the conflict is that the two periods
          have a different number of public holidays. The samples are small, with 22 and
          12 payday weeks, so more data is needed to draw a more reliable conclusion.
        </p>
      </div>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="page footer">
      <DataLine />
      <p>AI (Claude Code) helped build this page. I made the decisions.</p>
    </footer>
  );
}

export default function App() {
  const rowsOk = trainRows.length > 0 && trainRows.every(isUsableWeek);
  const c = rowsOk ? counts(trainRows) : null;
  if (c && countsUsable(c)) return <Checker c={c} />;
  return (
    <>
      <main className="page">
        <h1>Payday Friday Checker</h1>
        <p role="alert" className="card">
          The training data is empty, has a broken week, or has no payday week. No results can be shown.
        </p>
        <Meaning />
      </main>
      <Footer />
    </>
  );
}
