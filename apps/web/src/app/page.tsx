import Link from 'next/link';
import { Button, Icon } from '@fruit-labs/design';
import { CopyPrompt } from '@/components/CopyPrompt';
import { CustomDemo } from '@/components/CustomDemo';
import { Demo } from '@/components/Demo';
import { Examples } from '@/components/Examples';
import { BuildStep, PasteStep } from '@/components/Home';
import { Berries } from '@/components/PageHead';
import { StartBox } from '@/components/StartBox';
import { PROMPT } from '@/lib/prompt';
import { berryOf, components, groups } from '@/lib/site';

const features = [
  { icon: 'moon', color: 'grape', title: 'Light and dark', text: 'Every screen looks right in both, with no extra work.' },
  { icon: 'check', color: 'lime', title: 'Easy for everyone to use', text: 'Clear text, big touch areas and keyboard support are built in.' },
  { icon: 'grid', color: 'tangerine', title: 'Phone to desktop', text: 'Layouts adapt to the screen they are on.' },
  { icon: 'star', color: 'cherry', title: 'Free to use', text: 'Open source with an MIT licence, for personal and paid projects.' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: 'Fruit Design',
  description: 'Open-source React component library and design system with light and dark mode and AI agent UI.',
  url: 'https://design.fruitlabs.online',
  codeRepository: 'https://github.com/fruit-labs-org/fruit-labs-design',
  programmingLanguage: 'TypeScript',
  license: 'https://opensource.org/license/mit',
  author: { '@type': 'Person', name: 'Vishwanath', url: 'https://github.com/ms-vishwanath' },
  publisher: { '@type': 'Organization', name: 'Fruit Labs', url: 'https://design.fruitlabs.online' },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="hero-copy">
          <h1>Interfaces that feel fresh.</h1>
          <p className="lead">
            Copy one prompt into your AI coding tool. It builds your app with {components.length} polished, ready-made pieces. No design skills needed.
          </p>
          <div className="actions">
            <CopyPrompt />
            <Button size="lg" variant="gray" href="/theme-builder/">Try the theme builder</Button>
            <Button size="lg" variant="plain" href="#steps">How it works</Button>
          </div>
          <details className="full-prompt">
            <summary>Read the full prompt</summary>
            <pre tabIndex={0}>{PROMPT}</pre>
          </details>
        </div>
        <div className="stage">
          <Berries className="berry-stage" />
          <div className="glass g1"><Demo name="Calendar" /></div>
          <div className="glass g2"><Demo name="StatTile" /></div>
        </div>
      </section>

      <section className="steps" id="steps" aria-label="How it works">
        <div className="stand on-cherry">
          <Berries className="crop" />
          <h2>1. Copy</h2>
          <p>Take the prompt. It tells your AI tool everything it needs.</p>
          <div className="step-end"><CopyPrompt variant="gray" /></div>
        </div>
        <div className="stand on-tangerine">
          <Berries className="crop" />
          <h2>2. Paste</h2>
          <p>Open your project in Claude Code, Cursor, Codex or Copilot and paste it in the chat.</p>
          <div className="step-end"><PasteStep /></div>
        </div>
        <div className="stand on-grape">
          <Berries className="crop" />
          <h2>3. Build</h2>
          <p>Say what your app is for and watch. It picks the pieces and makes the screens.</p>
          <div className="step-end"><BuildStep /></div>
        </div>
      </section>

      <section className="block">
        <h2>Screens you can ask for</h2>
        <p className="lead">Each one is made from the same pieces. Pick one to see it.</p>
        <Examples />
      </section>

      <section className="block">
        <h2>Play with it</h2>
        <p className="lead">These are real. Click, type and drag.</p>
        <div className="bento">
          <div><Demo name="PromptInput" /><Demo name="LineChart" /></div>
          <div><Demo name="Slider" /><Demo name="Progress" /><Demo name="Rating" /><Demo name="SegmentedControl" /></div>
          <div><Demo name="DonutChart" /><Demo name="Button" /></div>
        </div>
      </section>

      <section className="block custom">
        <div>
          <h2>Design it your way</h2>
          <p className="lead">Our theme builder lets you try the look and feel you need before you build: 40 themes, 64 layouts, 16 sample pages, on phone, tablet or 4K. Then copy the prompt or the tokens.</p>
          <div className="actions">
            <Button href="/theme-builder/">Open the theme builder</Button>
            <Button variant="gray" href="/docs/custom-styles/">Custom styles guide</Button>
          </div>
        </div>
        <CustomDemo />
      </section>

      <section className="block features">
        {features.map((f) => (
          <div className="card" key={f.title}>
            <span className="tile" style={{ background: `var(--fd-tile-${f.color})` }}><Icon name={f.icon} /></span>
            <strong>{f.title}</strong>
            <p>{f.text}</p>
          </div>
        ))}
      </section>

      <section className="block">
        <h2>Everything in the basket</h2>
        <div className="chips">
          {groups.map((g) => (
            <Link key={g.group} href={`/components/#${g.group.toLowerCase()}`}>
              <i className={`sdot dot-${berryOf(g.group)}`} />{g.group} <span>{g.items.length}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="block dev">
        <div>
          <h2>For developers</h2>
          <p className="lead">React components, plain CSS and tokens, or the source in your own project.</p>
          <div className="actions">
            <Button href="/docs/installation/">Installation guide</Button>
            <Button variant="gray" href="/docs/mcp/">MCP server</Button>
          </div>
        </div>
        <StartBox />
      </section>

      <section className="cta on-grape">
        <Berries className="crop" />
        <h2>Try it on your project.</h2>
        <p>One prompt is all it takes to start.</p>
        <CopyPrompt variant="gray" />
      </section>
    </>
  );
}
