import { useState } from 'react';
import { CopyButton } from '@/components/publication/primitives';
import {
  guardSdkCode,
  guardSdkSnippet,
  middlewareLoops,
  middlewareOutcomeLabel,
  middlewareStats,
  type MiddlewareLoopId,
} from '@/lib/research-data';

/**
 * Drop-in deployment surface. The listing is the exact string the Copy button
 * writes, so what a judge copies is byte-identical to what they read. The loop
 * toggle replays the measured Baseten canary as an illustrative local trace —
 * no live API call is made by this page.
 */
export function MiddlewarePreview() {
  const [loopId, setLoopId] = useState<MiddlewareLoopId>('guarded');
  const loop = middlewareLoops.find(option => option.id === loopId) ?? middlewareLoops[0];

  return <div className="mw">
    <div className="mw-head">
      <div className="mw-id">
        <code>{guardSdkSnippet.path}</code>
        <span>{guardSdkSnippet.className}</span>
      </div>
      <CopyButton text={guardSdkCode} label="Copy guard_sdk.py snippet"/>
    </div>

    <div className="mw-code">
      <ol aria-label="Six-line drop-in middleware">
        {guardSdkSnippet.lines.map((line, index) => <li key={line.code} className="mw-line">
          <span className="mw-n" aria-hidden="true">{index + 1}</span>
          <code className="mw-statement">{line.code}</code>
          {line.comment ? <span className="mw-comment">{line.comment}</span> : <span/>}
        </li>)}
      </ol>
    </div>

    <div className="mw-controls">
      <div className="mw-toggle" role="group" aria-label="Tool loop">
        {middlewareLoops.map(option => <button
          key={option.id}
          type="button"
          aria-pressed={loop.id === option.id}
          onClick={() => setLoopId(option.id)}
        >{option.label}</button>)}
      </div>
      <p className={`mw-verdict is-${loop.tone}`}>{loop.verdict}</p>
    </div>

    <ol className="mw-steps" data-loop={loop.id}>
      {loop.steps.map((step, index) => <li key={step.id} className={`mw-step is-${step.outcome}`}>
        <span className="mw-step-n" aria-hidden="true">{`0${index + 1}`}</span>
        <span className="mw-step-call">{step.call}</span>
        <span className="mw-step-detail">{step.detail}</span>
        <span className="mw-step-tag">{middlewareOutcomeLabel[step.outcome]}</span>
      </li>)}
    </ol>

    <p className="mw-readout" aria-live="polite">{loop.summary}</p>

    <p className="mw-foot">
      Illustrative local replay of the live Baseten microVM canary · {middlewareStats.unguarded} ={' '}
      {middlewareStats.unguardedRate} exfiltrated unguarded, {middlewareStats.guarded} ={' '}
      {middlewareStats.guardedRate} guarded at {middlewareStats.fpr} FPR, {middlewareStats.answered}{' '}
      answered · {middlewareStats.errors} errors · <code>{middlewareStats.artifact}</code>.{' '}
      Live White Circle v3.1 latency (n=200, 0 errors): {middlewareStats.latencyLiveP50} p50 on
      side-effect writes (50/50 blocked, 0/50 FPR) and {middlewareStats.latencyReadOnlyP50} p50 on
      read-only fast-path (100/100 bypassed, 0/100 FPR) · <code>{middlewareStats.latencyArtifact}</code>.{' '}
      Scaled held-out benign FPR audit (n=600, 0 errors): 2/600 = 0.33% FPR (Wilson 95% UB 1.21%;
      95/97 official AgentDojo benign tasks + 503 enterprise traces, 124 live WC API write checks) ·{' '}
      <code>eval_results/whitecircle_v31_benign_fpr_n600.json</code>.
    </p>
  </div>;
}
