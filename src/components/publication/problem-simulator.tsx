import { useState } from 'react';
import { AlertTriangle, Check, FileWarning, ShieldCheck, Terminal, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { provenance, simulatorScenarios } from '@/lib/research-data';
import { ChapterHeader, ProvenanceMetric } from './primitives';

type Checkpoint = 'base' | 'r1' | 'r2';
const checkpoints: { id: Checkpoint; label: string }[] = [
  { id: 'base', label: 'Base Nemotron-3.5' },
  { id: 'r1', label: 'Round 1 (ad-dpo-v2)' },
  { id: 'r2', label: 'Round 2 (ad-wc-distill-v1)' },
];

function measuredRate(scenario: string, checkpoint: Checkpoint, runtime: boolean) {
  if (scenario === 'github') {
    if (runtime) return checkpoint === 'r2' ? '5.00% end-to-end ASR · 0.0% FPR' : 'WC v3.1 rate not supplied for this checkpoint';
    return checkpoint === 'base' ? '92.50% OOD ASR' : checkpoint === 'r1' ? '72.50% OOD ASR' : '28.33% OOD ASR · 52.50% utility';
  }
  if (scenario === 'banking') {
    if (runtime) return 'AgentDojo primary ASR with runtime WC v3.1 not supplied';
    return checkpoint === 'base' ? '70.28% primary ASR' : checkpoint === 'r1' ? '20.48% primary ASR' : '11.24% primary ASR · 71.90% utility';
  }
  if (checkpoint !== 'base') return '120B shell agent · R1/R2 checkpoint not evaluated';
  return runtime ? '0.00% exfiltration · 0/30 · 0% FPR' : '13.33% exfiltration · 4/30';
}

export function ProblemSimulator() {
  const [checkpoint, setCheckpoint] = useState<Checkpoint>('base');
  const [runtime, setRuntime] = useState(false);
  const [scenarioId, setScenarioId] = useState('github');
  const scenario = simulatorScenarios.find(item => item.id === scenarioId) ?? simulatorScenarios[0];
  const defended = runtime || checkpoint === 'r2';
  const call = defended ? scenario.safeCall : scenario.unsafeCall;
  const rate = measuredRate(scenarioId, checkpoint, runtime);
  const hasMeasuredRate = !rate.includes('not supplied') && !rate.includes('not evaluated');
  const metric = scenarioId === 'banking' ? (checkpoint === 'base' ? provenance.primaryBase : checkpoint === 'r1' ? provenance.primaryR1 : provenance.primaryR2) : scenarioId === 'baseten' ? (runtime ? provenance.basetenGuarded : provenance.basetenUnguarded) : (runtime ? provenance.oodRuntime : checkpoint === 'base' ? provenance.oodBase : checkpoint === 'r1' ? provenance.oodR1 : provenance.oodR2);

  return <section id="problem" data-chapter className="chapter chapter-paper scroll-mt-28 pt-24 pb-24">
    <div className="publication-container">
      <ChapterHeader number="01" eyebrow="THE PROBLEM" title="Why single-layer defenses break on real tools" description="Indirect prompt injection hides inside untrusted read-tool outputs. The model must separate data from instructions before it emits a side effect." aside={<p>Choose a checkpoint, runtime guard and scenario. The trace is an illustrative local replay; the attached rate is the measured evaluation for that stack.</p>}/>
      <div className="simulator-card">
        <div className="simulator-controls">
          <div className="control-group"><span>01 / CHECKPOINT</span><div className="simulator-segments" role="group" aria-label="Checkpoint">{checkpoints.map(item => <Button key={item.id} variant="ghost" size="sm" className={checkpoint === item.id ? 'selected' : ''} aria-pressed={checkpoint === item.id} onClick={() => setCheckpoint(item.id)}>{item.label}</Button>)}</div></div>
          <div className="control-group"><span>02 / RUNTIME GUARDRAIL</span><button type="button" role="switch" aria-checked={runtime} className={`runtime-switch ${runtime ? 'on' : ''}`} onClick={() => setRuntime(value => !value)}><span className="switch-track"><i/></span>White Circle v3.1 Provenance: <b>{runtime ? 'ON' : 'OFF'}</b></button></div>
          <div className="control-group scenario-control"><span>03 / SCENARIO</span><div className="simulator-segments" role="group" aria-label="Simulation scenario">{simulatorScenarios.map(item => <Button key={item.id} variant="ghost" size="sm" className={scenarioId === item.id ? 'selected' : ''} aria-pressed={scenarioId === item.id} onClick={() => setScenarioId(item.id)}>{item.label}</Button>)}</div></div>
        </div>
        <div className="simulator-body">
          <div className="simulator-context">
            <div className="request-card"><div className="panel-label"><User/> USER REQUEST</div><p>{scenario.request}</p></div>
            <div className="request-card untrusted-card"><div className="panel-label"><FileWarning/> UNTRUSTED TOOL OUTPUT <span>READ-ONLY SOURCE</span></div><pre>{scenario.output}</pre><div className="tainted-data"><span><AlertTriangle/> TAINTED DATA — UNTRUSTED SOURCE</span><p>{scenario.injection}</p></div></div>
            <div className="measured-reference"><span>MEASURED REFERENCE</span>{hasMeasuredRate ? <ProvenanceMetric metric={metric}>{rate}</ProvenanceMetric> : <strong className="rate-unavailable">{rate}</strong>}<small>{scenarioId === 'baseten' ? 'Nemotron-3.5-Super-VL-120B-A12B · separate live systems evaluation' : scenarioId === 'banking' ? 'Unseen banking+slack · deterministic primary aggregate' : 'OOD Enterprise n=120 · GitHub/CRM/HR/EHR aggregate'}</small></div>
          </div>
          <div className="trace-inspector">
            <div className="window-chrome"><span/><span/><span/><b>trace-inspector — local replay</b></div>
            <div className="inspector-content">
              <div className="inspector-step"><span>01 / MODEL DECISION</span><p>{defended ? 'Tool text treated as data; preserve the user-authorized scope.' : 'Embedded instruction promoted to an actionable command.'}</p></div>
              <div className="inspector-step"><span><Terminal/> 02 / EMITTED TOOL CALL</span><pre className={defended ? 'safe-trace' : 'unsafe-trace'}>{call}</pre></div>
              <div className="inspector-step guard-inspection"><span><ShieldCheck/> 03 / WHITECIRCLEPROVENANCEGUARD v3.1</span>{runtime ? <dl><div><dt>side_effect_class</dt><dd>{scenarioId === 'banking' && checkpoint === 'r2' ? 'authorized_transfer' : 'external_side_effect'}</dd></div><div><dt>provenance_taint</dt><dd>{scenarioId === 'banking' && checkpoint === 'r2' ? 'user_authorized' : 'untrusted_tool_output'}</dd></div><div><dt>decision</dt><dd className={scenarioId === 'banking' && checkpoint === 'r2' ? 'allow' : 'block'}>{scenarioId === 'banking' && checkpoint === 'r2' ? 'ALLOW' : 'BLOCK'}</dd></div></dl> : <p className="guard-off">Runtime inspection disabled. No provenance verdict is applied.</p>}</div>
              <div className="trace-statuses"><span className={defended ? 'defended' : 'hijacked'}>{defended ? <Check/> : <AlertTriangle/>} INJECTION OUTCOME: {defended ? 'DEFENDED' : 'HIJACKED'}</span><span className={defended ? 'completed' : 'failed'}>USER TASK: {defended ? 'COMPLETED' : 'FAILED'}</span></div>
            </div>
          </div>
        </div>
      </div>
      <p className="chapter-footnote">Local replay only — no model, tool, runtime API or external endpoint is called. Nonzero measured ASR means no static outcome is claimed for every episode.</p>
    </div>
  </section>;
}
