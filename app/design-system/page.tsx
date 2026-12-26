import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Badge,
  Button,
  Card,
  SegmentedControl,
  Switch,
  TextField,
} from "@/components/ui";
import { ThemePicker } from "./theme-picker";

export const metadata: Metadata = { title: "Design system | Closetria" };

const colors = [
  ["brand", "bg-brand"],
  ["brand-soft", "bg-brand-soft"],
  ["brand-text", "bg-brand-text"],
  ["accent", "bg-accent"],
  ["cream", "bg-cream"],
  ["canvas", "bg-canvas"],
  ["surface", "bg-surface"],
  ["ink", "bg-ink"],
  ["ink-muted", "bg-ink-muted"],
  ["success", "bg-success"],
  ["danger", "bg-danger"],
];

const type = [
  ["display", "text-display"],
  ["large-title", "text-large-title"],
  ["title-1", "text-title-1"],
  ["title-2", "text-title-2"],
  ["title-3", "text-title-3"],
  ["body", "text-body"],
  ["callout", "text-callout"],
  ["subhead", "text-subhead"],
  ["footnote", "text-footnote"],
  ["caption", "text-caption"],
];

const corners = [
  ["sm", "rounded-sm"],
  ["md", "rounded-md"],
  ["lg", "rounded-lg"],
  ["xl", "rounded-xl"],
  ["full", "rounded-full"],
];

/* Strips of colour behind the glass, so its blur is visible. */
const strips = [
  "bg-brand grow-3",
  "bg-cream grow-2",
  "bg-accent grow",
  "bg-surface grow-2",
  "bg-brand-text grow",
  "bg-brand-soft grow-3",
  "bg-ink grow",
  "bg-brand grow-2",
  "bg-cream grow",
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <h2 className="text-title-1">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-5 py-10 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-display">Closetria design system</h1>
          <p className="mt-3 text-ink-muted">
            Every value here comes from{" "}
            <code className="font-mono text-subhead">design-system/tokens.css</code>.
          </p>
        </div>
        <ThemePicker />
      </header>

      <Section title="Glass">
        <div className="relative isolate overflow-hidden rounded-xl p-5 sm:p-12">
          <div aria-hidden className="absolute inset-0 -z-10 flex">
            {strips.map((strip, index) => (
              <div key={index} className={strip} />
            ))}
          </div>
          <Card material="glass" className="mx-auto max-w-md">
            <h3 className="text-title-2">Glass card</h3>
            <p className="mt-2">Colour behind the card shows through, softly blurred.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button>Primary</Button>
              <Button variant="glass">Glass</Button>
            </div>
          </Card>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg">Primary</Button>
            <Button size="lg" variant="glass">
              Glass
            </Button>
            <Button size="lg" variant="glass" iconOnly aria-label="Add">
              <svg aria-hidden viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M10 4v12M4 10h12" />
              </svg>
            </Button>
          </div>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="glass">Glass</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="plain">Plain</Button>
          <Button variant="danger">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Section>

      <Section title="Colour">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {colors.map(([name, swatch]) => (
            <li key={name}>
              <div className={`h-20 rounded-lg border border-line ${swatch}`} />
              <p className="mt-2 text-footnote">{name}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        <ul className="flex flex-col gap-4">
          {type.map(([name, style]) => (
            <li key={name} className={style}>
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Form controls">
        <Card className="grid gap-6 sm:grid-cols-2">
          <TextField label="Name" placeholder="Your name" hint="Shown on your profile." />
          <TextField label="Email" defaultValue="name@" error="Enter a full email address." />
          <Switch label="Notifications" defaultChecked />
          <Switch label="Private profile" />
          <SegmentedControl
            label="View"
            defaultValue="grid"
            className="sm:col-span-2 sm:justify-self-start"
            options={[
              { value: "grid", label: "Grid" },
              { value: "list", label: "List" },
              { value: "board", label: "Board" },
            ]}
          />
        </Card>
      </Section>

      <Section title="Cards and badges">
        <div className="grid gap-5 sm:grid-cols-2">
          <Card>
            <h3 className="text-title-3">Solid card</h3>
            <p className="mt-2 text-ink-muted">The default for content on a plain page.</p>
          </Card>
          <Card material="cream">
            <h3 className="text-title-3">Cream card</h3>
            <p className="mt-2">A warm surface for one highlighted block.</p>
          </Card>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="brand">Brand</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
      </Section>

      <Section title="Corners">
        <ul className="flex flex-wrap gap-5">
          {corners.map(([name, corner]) => (
            <li key={name} className="text-center text-footnote">
              <div className={`mb-2 size-20 bg-brand-soft ${corner}`} />
              {name}
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
