// Visual widgets for the Payday Friday Checker. They only draw; the counting lives in paydayStats.ts.
import {Fragment, type ReactNode} from 'react';
import {Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, XAxis, YAxis} from 'recharts';
import {type Counts, type Group, type Week, fridayWins, groupChance, isPaydayWeek, roughRange} from './paydayStats';

export const pct = (x: number) => `${Math.round(100 * x)}%`;

/** Accent and neutral colors. Both are at least 3:1 against white. */
const ACCENT = '#4338ca';
const NEUTRAL = '#7d8299';
const INK = '#161a2e';

export const GROUP_NAME: Record<Group, string> = {all: 'All weeks', payday: 'Payday weeks', other: 'Other weeks'};

/** A formula in a math style: the single letters P, E, F and n are italic, everything else is upright. */
export function Formula({text, className = ''}: {text: string; className?: string}) {
  return (
    <span className={`formula ${className}`}>
      {text.split(/\b([PEFn])\b/).map((part, i) => (i % 2 === 1 ? <i key={i}>{part}</i> : <Fragment key={i}>{part}</Fragment>))}
    </span>
  );
}

/** The formula with real counts for one group, e.g. "P(E | F) = count(E and F) ÷ count(F) = 11 ÷ 22 = 50%". */
export function groupFormula(c: Counts, group: Group) {
  const {wins, weeks, chance} = groupChance(c, group);
  const shape = {
    all: 'P(E) = count(E) ÷ n',
    payday: 'P(E | F) = count(E and F) ÷ count(F)',
    other: 'P(E | not F) = count(E and not F) ÷ count(not F)',
  }[group];
  return `${shape} = ${wins} ÷ ${weeks} = ${pct(chance)}`;
}

/** The three-way switch for `group`: native radio buttons, styled as one segmented control. */
export function GroupSwitch({group, onChange}: {group: Group; onChange: (g: Group) => void}) {
  return (
    <fieldset className="segmented">
      <legend className="visually-hidden">Which weeks to count</legend>
      {(Object.keys(GROUP_NAME) as Group[]).map(g => (
        <label key={g} className="segment">
          <input type="radio" name="group" value={g} checked={group === g} onChange={() => onChange(g)} />
          <span>{GROUP_NAME[g]}</span>
        </label>
      ))}
    </fieldset>
  );
}

const inGroup = (w: Week, group: Group) =>
  group === 'all' || (group === 'payday') === isPaydayWeek(w.friday);

/**
 * One dot for each week, in time order. Filled: Friday wins (E). Outline: Friday does not win.
 * Dots outside the group keep their place and fade out. The picked week gets a ring.
 */
export function DotGrid({weeks, group, label, picked, mini = false}: {
  weeks: Week[]; group: Group; label: string; picked?: string; mini?: boolean;
}) {
  return (
    <div role="img" aria-label={label} className={mini ? 'dots dots-mini' : 'dots'}>
      {weeks.map(w => (
        <span key={w.friday} aria-hidden="true" className={[
          'dot', fridayWins(w) ? 'dot-win' : '', inGroup(w, group) ? '' : 'dot-out', w.friday === picked ? 'dot-picked' : '',
        ].join(' ')} />
      ))}
    </div>
  );
}

/** An axis label on two lines ("Payday" over "week"), so the three labels fit side by side at 320 px. */
function TwoLineTick({x, y, payload, selected}: {x?: number; y?: number; payload?: {value: string}; selected: string}) {
  const value = payload?.value ?? '';
  const [first, ...rest] = value.split(' ');
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={16} fill={INK} fontWeight={value === selected ? 700 : 400}>
      <tspan x={x} dy="1em">{first}</tspan>
      <tspan x={x} dy="1.2em">{rest.join(' ')}</tspan>
    </text>
  );
}

/** Bar chart of the three chances. The bar of the current group is in the accent color and its label is bold. */
export function ChanceChart({c, group}: {c: Counts; group: Group}) {
  const data = (['all', 'payday', 'other'] as Group[]).map(g => ({
    group: g, name: {all: 'Any week', payday: 'Payday week', other: 'Other week'}[g], chance: 100 * groupChance(c, g).chance,
  }));
  const selected = data.find(d => d.group === group)?.name ?? '';
  const ariaLabel = `Bar chart of the chance that Friday wins. ` +
    data.map(d => `${d.name}: ${Math.round(d.chance)}%`).join('. ') + `. Highlighted: ${selected}.`;
  return (
    <div role="img" aria-label={ariaLabel} className="chart">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{width: 800, height: 340}}>
        <BarChart data={data} accessibilityLayer={false} margin={{top: 32, right: 8, bottom: 8, left: 0}}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d9dbe6" />
          <XAxis dataKey="name" tick={<TwoLineTick selected={selected} />} interval={0} height={56}
            stroke={NEUTRAL} tickLine={false} />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} unit="%" tick={{fontSize: 16, fill: INK}} width={56}
            stroke={NEUTRAL} />
          <Bar dataKey="chance" isAnimationActive={false} radius={[8, 8, 0, 0]} maxBarSize={120}>
            {data.map(d => <Cell key={d.group} fill={d.group === group ? ACCENT : NEUTRAL} />)}
            <LabelList dataKey="chance" position="top" formatter={v => `${Math.round(Number(v))}%`}
              fontSize={18} fontWeight={700} fill={INK} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** One horizontal 0%–100% track: a bar from the low to the high end of the rough 95% range, and a dot at the chance. */
function RangeRow({name, wins, weeks, chance, active}: {
  name: string; wins: number; weeks: number; chance: number; active: boolean;
}) {
  const r = roughRange(chance, weeks);
  const text = `${name}: ${pct(chance)}, range ${pct(r.low)} to ${pct(r.high)}`;
  return (
    <div className={active ? 'range-row range-row-active' : 'range-row'}>
      <p className="range-text">
        <strong>{name}</strong>: {pct(chance)}, range {pct(r.low)} to {pct(r.high)}
        <span className="muted"> ({wins} of {weeks} weeks)</span>
      </p>
      <div role="img" aria-label={text} className="range-track">
        <span aria-hidden="true" className="range-bar"
          style={{left: `${100 * r.low}%`, width: `${100 * (r.high - r.low)}%`}} />
        <span aria-hidden="true" className="range-dot" style={{left: `${100 * chance}%`}} />
      </div>
    </div>
  );
}

/** A named set of weeks and its counts, e.g. "Training" or "Locked year". */
export type WeekSet = {name: string; c: Counts};

/** The rough 95% ranges for payday weeks and for other weeks, one row for each set, on a shared 0%–100% scale. */
export function RangeWidget({sets, group}: {sets: WeekSet[]; group: Group}) {
  return (
    <div className="ranges">
      {(['payday', 'other'] as Group[]).flatMap(g => sets.map(set => (
        <RangeRow key={`${g}-${set.name}`} name={`${GROUP_NAME[g]}, ${set.name}`}
          {...groupChance(set.c, g)} active={group === g} />
      )))}
      <div aria-hidden="true" className="range-scale">
        {[0, 50, 100].map(p => <span key={p} style={{left: `${p}%`}}>{p}%</span>)}
      </div>
    </div>
  );
}

/** A small uppercase section label. It is a real h2, so the page keeps an outline. */
export function Section({label, children}: {label: string; children: ReactNode}) {
  return (
    <section className="section">
      <h2 className="label">{label}</h2>
      {children}
    </section>
  );
}

const rangeCell = (chance: number, weeks: number) => {
  const r = roughRange(chance, weeks);
  return `${pct(r.low)} to ${pct(r.high)}`;
};

/** The sets side by side: counts, the three chances and the rough ranges. The current group's row is highlighted. */
export function CompareTable({sets, group}: {sets: WeekSet[]; group: Group}) {
  const rows: {label: string; group?: Group; value: (c: Counts) => ReactNode}[] = [
    {label: 'Weeks (n)', value: c => `${c.n}`},
    {label: 'Payday weeks, count(F)', value: c => `${c.f}`},
    {label: 'Friday wins, count(E)', value: c => `${c.e}`},
    {label: 'P(E)', group: 'all', value: c => <>{pct(c.pE)} <span className="cell-sub">({c.e} ÷ {c.n})</span></>},
    {label: 'P(E | F)', group: 'payday', value: c => <>{pct(c.pEgivenF)} <span className="cell-sub">({c.eAndF} ÷ {c.f})</span></>},
    {label: 'P(E | not F)', group: 'other', value: c => <>{pct(c.pEgivenNotF)} <span className="cell-sub">({c.eAndNotF} ÷ {c.notF})</span></>},
    {label: 'Range for P(E | F)', value: c => rangeCell(c.pEgivenF, c.f)},
    {label: 'Range for P(E | not F)', value: c => rangeCell(c.pEgivenNotF, c.notF)},
  ];
  return (
    <>
      {/* The caption is outside the scroll box, so it stays whole on a narrow screen. */}
      <p id="compare-caption" className="table-caption">Counts and chances for each set of weeks</p>
      <div className="table-wrap" role="region" aria-labelledby="compare-caption" tabIndex={0}>
        <table className="compare" aria-labelledby="compare-caption">
          <thead>
            <tr><th scope="col">Count</th>{sets.map(set => <th key={set.name} scope="col">{set.name}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.label} className={row.group === group ? 'row-active' : ''}>
                <th scope="row">{row.group ? <Formula text={row.label} /> : row.label}</th>
                {sets.map(set => <td key={set.name}>{row.value(set.c)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="table-scroll-note">Scroll the table sideways to see all columns.</p>
    </>
  );
}
