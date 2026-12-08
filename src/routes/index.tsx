import { createFileRoute } from '@tanstack/react-router';
import { Publication } from '@/components/publication/publication';

const title = 'Closed-Loop Guardrail-to-Weights Distillation · MershLab';
const description = 'An interactive research publication on distilling live White Circle v3.1 provenance verdicts into Nemotron-3.5-Lightning, with exact held-out telemetry, failure modes and reproduction evidence.';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'article' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Publication,
});
