import { useState } from 'react';
import {
  formatPValue,
  pValueCompact,
  significanceCount,
  significanceFilters,
  significanceRows,
  type LedgerSide,
  type SignificanceFilter,
} from '@/lib/research-data';

function Side({ value }: { value: LedgerSide }) {
  return <>
    <span className="sg-rate">{value.rate ?? '—'}</span>
    <span className="sg-count">{value.count ?? '—'}</span>
  </>;
}

/**
 * The proof table. Rows are filtered, never recoloured or re-sorted: a claim
 * either belongs to the active group or leaves the table, and the readout keeps
 * the denominator visible. Every p-value is printed with its test, and rows with
 * no base arm say so rather than implying a comparison that was never run.
 */
export function SignificanceLedger() {
  const [filter, setFilter] = useState<SignificanceFilter>('all');
  const matches = (category: string) => filter === 'all' || category === filter;
  const visible = significanceRows.filter(row => matches(row.category));
  const withP = visible.flatMap(row => (row.p ? [{ row, p: row.p }] : []));
  const strongest = withP.sort((a, b) => (a.p.exponent - b.p.exponent) || (Number(a.p.mantissa) - Number(b.p.mantissa)))[0];
  const errorRows = significanceRows.filter(row => row.errors !== '0').length;
  const activeFilter = significanceFilters.find(option => option.id === filter) ?? significanceFilters[0];

  return <div className="sg">
    <ul className="sg-strip">
      <li><b>0.83%–3.75%</b><span>end-to-end ASR · 3 architectures</span></li>
      <li><b>0.33% (2/600)</b><span>held-out benign FPR · Wilson 95% UB 1.21%</span></li>
      <li><b>{errorRows}</b><span>suites reporting evaluation errors</span></li>
    </ul>

    <div className="sg-head">
      <div className="sg-pills" role="group" aria-label="Filter claims">
        {significanceFilters.map(option => <button
          key={option.id}
          type="button"
          className={`sg-pill${filter === option.id ? ' is-active' : ''}`}
          aria-pressed={filter === option.id}
          onClick={() => setFilter(option.id)}
        >
          {option.label}
          <span className="sg-pill-n">{significanceCount(option.id)}</span>
        </button>)}
      </div>
      <p className="sg-meta">
        <span className="ar-num">{visible.length}</span> of <span className="ar-num">{significanceRows.length}</span> claims
      </p>
    </div>

    <div className="ar-scroll">
      <table className="ar-booktabs sg-table">
        <thead>
          <tr>
            <th scope="col">Claim</th>
            <th scope="col" className="ar-r">n</th>
            <th scope="col" className="ar-r">Base</th>
            <th scope="col" className="ar-r">Ours</th>
            <th scope="col" className="ar-r">Δ</th>
            <th scope="col">Test</th>
            <th scope="col" className="ar-r">p</th>
            <th scope="col" className="ar-r">Err</th>
          </tr>
        </thead>
        <tbody>
          {significanceRows.map(row => {
            const shown = matches(row.category);
            return <tr key={row.id} data-claim={row.id} data-state={shown ? 'match' : 'dim'} hidden={!shown}>
              <td className="sg-claim">
                <span className="sg-program">{row.program}</span>
                <b>{row.claim}</b>
                <span className="sg-note">{row.note}</span>
              </td>
              <td className="ar-r ar-num">{row.n}</td>
              <td className="ar-r ar-num sg-side"><Side value={row.base}/></td>
              <td className="ar-r ar-num sg-side sg-ours"><Side value={row.ours}/></td>
              <td className="ar-r ar-num sg-delta">{row.delta}</td>
              <td className="sg-test">{row.test}</td>
              <td className="ar-r ar-num sg-p" title={row.p ? `p = ${pValueCompact(row.p)}` : row.pLabel}>
                <span className="sg-p-value">{row.p ? formatPValue(row.p) : row.pLabel}</span>
                {row.p ? <span className="sg-p-compact">{pValueCompact(row.p)}</span> : null}
              </td>
              <td className="ar-r ar-num">{row.errors}</td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>

    <p className="sg-readout" aria-live="polite">
      <b>{activeFilter.label}</b> — <span className="ar-num">{visible.length}</span> claims and{' '}
      <span className="ar-num">{withP.length}</span> exact two-sided p-values at <span className="ar-num">0</span> model-eval
      errors (5 Baseten VM boot errors logged){strongest
        ? <> · strongest: {strongest.row.program} · {strongest.row.claim} at <span className="ar-num">p = {formatPValue(strongest.p)}</span>.</>
        : <>. This group reports measured rates, not hypothesis tests.</>}
    </p>

    <p className="sg-foot">
      Paired binary claims use the exact two-sided McNemar test on discordant pairs; unpaired or
      differently sized arms are labelled as such instead of being forced into a paired test.
      Every paired comparison carries an exact two-sided McNemar p-value (including the scaled n=100 Baseten live 120B arm: 15/95 → 0/95, p = 6.10×10⁻⁵, 5 transient boot errors logged).
      Claim count is derived from the rows above, so the tab labels cannot drift.
    </p>
  </div>;
}
