import { useState } from 'react';
import { ChevronDown, FileCheck, LockKeyhole, Search } from 'lucide-react';
import { artifactLedger, crossArchitecture as x, guardSdk, provenance, receiptRows, reproductionCommands } from '@/lib/research-data';
import { ChapterHeader, CopyButton, ProvenanceMetric } from './primitives';

export function Reproduce() {
  const [query, setQuery] = useState('');
  const filtered = artifactLedger.filter(row => `${row.path} ${row.metric} ${row.verification}`.toLowerCase().includes(query.toLowerCase()));
  return <section id="reproduce" data-chapter className="chapter chapter-paper scroll-mt-28 pt-24 pb-24">
    <div className="publication-container">
      <ChapterHeader number="07" eyebrow="REPRODUCE & AUDIT" title="Every claim leaves a receipt" description="Run the submitted recipe, inspect the release receipt and copy exact artifact paths. Source access remains restricted under competition rules." aside={<span className="commit-badge">COMMIT e4a73fe5</span>}/>
      <div className="reproduce-grid">
        <div className="terminal-card"><div className="terminal-top"><div><span/><span/><span/></div><strong>REPRODUCE.SH</strong><small>HALO 1.3.0</small></div>{reproductionCommands.map((command, index) => <div className="repro-command" key={command.title}><div className="repro-command-head"><span>0{index + 1}</span><div><strong>{command.title}</strong><small>{command.meta}</small></div><CopyButton text={command.code} label={`Copy ${command.title} command`}/></div><pre><code><b>$</b> {command.code}</code></pre></div>)}<div className="terminal-restriction"><LockKeyhole/><span>ft-nemotron source repository · competition-restricted</span></div></div>
        <aside className="verification-receipt"><div className="receipt-brand"><FileCheck/><span>RECEIPT · MERSHLAB FT-NEMOTRON</span></div><h3>Verification receipt</h3><p>ROUND 2 · CLOSED-LOOP DISTILLATION</p><dl>{receiptRows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div className="receipt-verified"><span>49/49</span><p>ARTIFACTS VERIFIED ON DISK</p></div><small>Research receipt · not a partner endorsement</small></aside>
      </div>
      <details className="artifact-accordion"><summary><div><span>VERIFIED ARTIFACT LEDGER</span><strong>49 files · key audit paths</strong></div><ChevronDown/></summary><div className="artifact-content"><div className="artifact-search"><Search/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search path, metric or verification…" aria-label="Search artifact ledger"/><span>{filtered.length} shown</span></div><p className="artifact-disclosure">The supplied ledger contains 49 files; this expandable index lists the key paths supplied or already documented in the publication.</p><div className="artifact-table-wrap"><table><thead><tr><th>Artifact path</th><th>Verified headline</th><th>Condition</th><th>Action</th></tr></thead><tbody>{filtered.map(row => <tr key={row.path}><td><code>{row.path}</code></td><td>{row.metric}</td><td>{row.verification}</td><td><CopyButton text={row.path} label={`Copy path ${row.path}`}/></td></tr>)}</tbody></table></div>{filtered.length === 0 && <p className="empty-ledger">No supplied key artifact matches “{query}”.</p>}</div></details>
      <div className="reproduce-note"><ProvenanceMetric metric={provenance.evalErrors}>0 / 1,353 evaluation errors</ProvenanceMetric><span>Exact-parity prompts, native reasoning and submitted commands are preserved. No training or evaluation is launched by this page.</span></div>
      <div className="reproduce-note"><strong>{x.track} · {x.model}</strong><span>Cross-architecture transfer: AgentDojo {x.agentBase.toFixed(2)}% → {x.agentR2.toFixed(2)}% (3-seed {x.seedAsr.toFixed(2)}% ± {x.seedSd.toFixed(2)}%) · OOD {x.oodBase.toFixed(2)}% → {x.oodWeights.toFixed(2)}% weights / {x.oodE2e.toFixed(2)}% e2e @ {x.fpr}% FPR. Drop-in runtime: <code>{guardSdk.path}</code> (<code>{guardSdk.className}</code>).</span></div>
    </div>
  </section>;
}
