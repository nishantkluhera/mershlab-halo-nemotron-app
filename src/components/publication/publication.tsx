import { Explorer } from './explorer';
import { Hero } from './hero';
import { Honesty } from './honesty';
import { Method } from './method';
import { Platforms, PublicationFooter } from './platforms';
import { ProblemSimulator } from './problem-simulator';
import { Reproduce } from './reproduce';
import { Results } from './results';
import { ScrollChrome } from './scroll-chrome';
import { Systems } from './systems';

export function Publication() {
  return <div className="publication-shell">
    <ScrollChrome/>
    <main>
      <Hero/>
      <ProblemSimulator/>
      <Method/>
      <Results/>
      <Honesty/>
      <Systems/>
      <Explorer/>
      <Reproduce/>
      <Platforms/>
    </main>
    <PublicationFooter/>
  </div>;
}
