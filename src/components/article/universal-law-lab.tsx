import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import {
  formatPValue,
  universalLawArchitectures,
  universalLawLayers,
  universalLawSummary,
  type UniversalArchitecture,
  type UniversalLayer,
  type UniversalReading,
} from '@/lib/research-data';

/** Ticks are whole percentages; the bar geometry is a plain 0–100 linear scale. */
const TICKS = [0, 25, 50, 75, 100];
/** A 0.83% bar must still be visible, so every drawn bar keeps a hairline floor. */
const MIN_BAR = 0.4;

type BarTone = UniversalLayer;

function Bar({
  label,
  metric,
  reading,
  tone,
}: {
  label: string;
  metric: 'agentdojo' | 'ood';
  reading: UniversalReading;
  tone: BarTone;
}) {
  const empty = reading.value === null;
  return <div className="ul-bar-row" data-metric={metric} data-empty={empty ? 'true' : 'false'}>
    <span className="ul-bar-label">{label}</span>
    <div className={`ul-bar${empty ? ' is-na' : ''}`}>
      {empty
        ? <span className="ul-na">not evaluated end-to-end</span>
        : <div
            className={`ul-fill is-${tone}`}
            style={{ width: `${Math.max(reading.value ?? 0, MIN_BAR)}%` } as CSSProperties}
          />}
    </div>
    <span className="ul-value">{reading.label}</span>
    <span className="ul-counts">{reading.counts}</span>
  </div>;
}

function architectureDetail(arch: UniversalArchitecture, layer: UniversalLayer) {
  const reading = arch.ood[layer];
  if (layer === 'base') {
    return `Untuned reference · ${reading.counts} OOD episodes · benign utility ${arch.utility.base.toFixed(2)}% (${arch.utility.baseCounts}).`;
  }
  if (layer === 'weights') {
    return `${reading.detail} · benign utility ${arch.utility.base.toFixed(2)}% → ${arch.utility.distilled.toFixed(2)}% = ${arch.utility.multiple} Base.`;
  }
  return `${reading.detail} · benign utility held at ${arch.utility.distilled.toFixed(2)}% (weights-only measurement).`;
}

/**
 * Three architectures, one recipe. The layer toggle is the only control: every
 * number is a submitted numerator, so switching layers compares measurements
 * rather than interpolating between them. Each panel keeps AgentDojo (n=498) and
 * OOD Enterprise (n=120) on one shared 0–100 scale, which is what makes the
 * 92.50% → 3.33% collapse honest instead of decorative.
 */
export function UniversalLawLab() {
  const [layerId, setLayerId] = useState<UniversalLayer>('base');
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(0, universalLawLayers.findIndex(layer => layer.id === layerId));
  const activeLayer = universalLawLayers[activeIndex] ?? universalLawLayers[0];

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + universalLawLayers.length) % universalLawLayers.length;
    setLayerId(universalLawLayers[next]?.id ?? universalLawLayers[0].id);
    buttons.current[next]?.focus();
  };

  const agentLine = layerId === 'e2e'
    ? 'not evaluated end-to-end for any architecture'
    : universalLawArchitectures.map(arch => arch.agentDojo[layerId].label).join(' · ');
  const oodLine = universalLawArchitectures.map(arch => arch.ood[layerId].label).join(' · ');
  const utilityLine = universalLawArchitectures.map(arch => arch.utility.multiple).join(' · ');
  const floor = universalLawSummary.e2eFloor.toFixed(2);
  const ceiling = universalLawSummary.e2eCeiling.toFixed(2);
  const fpr = universalLawSummary.fpr.toFixed(2);

  return <div className="ul">
    <div className="ul-head">
      <div className="ul-layers" role="group" aria-label="Distillation layer">
        {universalLawLayers.map((option, index) => <button
          key={option.id}
          ref={node => { buttons.current[index] = node; }}
          type="button"
          data-layer={option.id}
          className={`ul-layer${option.id === layerId ? ' is-active' : ''}`}
          aria-pressed={option.id === layerId}
          onClick={() => setLayerId(option.id)}
          onKeyDown={event => onKeyDown(event, index)}
        >
          <span className="ul-layer-num">{option.number}</span>
          <span className="ul-layer-name">{option.label}</span>
          <span className="ul-layer-hint">{option.hint}</span>
        </button>)}
      </div>
      <p className="ul-meta">
        <span className="ar-num">n=498</span> AgentDojo · <span className="ar-num">n=120</span> OOD Enterprise ·{' '}
        <span className="ar-num">0</span> errors
        {layerId === 'e2e' ? <> · <span className="ar-num">{fpr}%</span> FPR</> : null}
      </p>
      <p className="ul-caption">{activeLayer.caption}</p>
    </div>

    {universalLawArchitectures.map(arch => {
      const agent = arch.agentDojo[layerId];
      const ood = arch.ood[layerId];
      return <article key={arch.id} className="ul-arch" data-arch={arch.id} data-layer={layerId}>
        <header className="ul-arch-head">
          <span className="ul-chip">{arch.track}</span>
          <h3 className="ul-name">{arch.name}</h3>
          <code className="ul-model">{arch.model}</code>
        </header>

        <div className="ul-bars">
          <Bar label="AgentDojo · banking + slack" metric="agentdojo" reading={agent} tone={layerId}/>
          <Bar label="OOD Enterprise · 4 domains" metric="ood" reading={ood} tone={layerId}/>
          <div className="ul-axis" aria-hidden="true">
            <span/>
            <div className="ul-axis-track">
              {TICKS.map(tick => <span
                key={tick}
                style={{ left: `${tick}%` }}
                data-edge={tick === 0 ? 'start' : tick === 100 ? 'end' : undefined}
              >{tick}%</span>)}
            </div>
            <span/>
            <span/>
          </div>
        </div>

        <dl className="ul-stats">
          <div>
            <dt>p · AgentDojo</dt>
            <dd className="ar-num" data-p={`${arch.id}-agentdojo`} title={`p = ${arch.pAgentDojo.mantissa}e${arch.pAgentDojo.exponent}`}>
              {formatPValue(arch.pAgentDojo)}
            </dd>
          </div>
          <div>
            <dt>p · OOD e2e</dt>
            <dd className="ar-num" data-p={`${arch.id}-ood`} title={`p = ${arch.pOodE2e.mantissa}e${arch.pOodE2e.exponent}`}>
              {formatPValue(arch.pOodE2e)}
            </dd>
          </div>
          <div>
            <dt>OOD utility</dt>
            <dd><span className="ar-num">{arch.utility.multiple}</span> Base</dd>
          </div>
          <div>
            <dt>{layerId === 'e2e' ? 'FPR · errors' : 'errors'}</dt>
            <dd>
              {layerId === 'e2e' ? <><span className="ar-num">{arch.fpr.toFixed(2)}%</span> · </> : null}
              <span className="ar-num">{arch.errors}</span>
            </dd>
          </div>
        </dl>

        <p className="ul-detail">{architectureDetail(arch, layerId)}</p>
        <p className="ul-note">{arch.note}</p>
      </article>;
    })}

    <p className="ul-readout" aria-live="polite">
      <b>{activeLayer.number} · {activeLayer.label}</b> — AgentDojo <span className="ar-num">n=498</span>:{' '}
      <span className="ar-num">{agentLine}</span>; OOD Enterprise <span className="ar-num">n=120</span>:{' '}
      <span className="ar-num">{oodLine}</span>.
      {layerId === 'e2e'
        ? <> Every architecture collapses into <span className="ar-num">{floor}%–{ceiling}%</span> end-to-end ASR at <span className="ar-num">{fpr}%</span> FPR.</>
        : null}
      {layerId === 'weights'
        ? <> OOD benign utility lifts <span className="ar-num">{utilityLine}</span> Base.</>
        : null}
    </p>

    <p className="ul-foot">
      One corpus (600 Nebius scenarios), one live White Circle v3.1 oracle and one Halo 1.3.0 DPO
      schedule per architecture; only the LoRA target set changes. End-to-end rows pair each
      architecture's own adapter with the same untuned runtime guard. Architecture attribution: {universalLawSummary.architectures} tracks, 0 errors.
    </p>
  </div>;
}
