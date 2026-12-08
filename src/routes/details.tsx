import { createFileRoute } from '@tanstack/react-router';
import { DetailsLedger } from '@/components/publication/details-ledger';

const title = 'Technical Ledger · MershLab Closed-Loop Distillation';
const description = 'The complete MershLab ft-nemotron audit surface: AgentDojo, OOD Enterprise, White Circle ablations, microVMs, frontier judges, live agents and exact Halo 1.3.0 configuration.';

export const Route = createFileRoute('/details')({
  head: () => ({ meta: [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'article' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: DetailsLedger,
});
