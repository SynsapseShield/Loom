import type { ModeOutput, ModeOutputSection } from "../types/loom";
import type React from "react";

type ModeOutputPanelProps = {
  output: ModeOutput;
  onCopy: (text: string) => void;
};

function Panel({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-emerald-400/15 bg-zinc-950/70 shadow-lg shadow-black/20">
      <div className="border-b border-emerald-400/15 px-4 py-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-emerald-300/70">{eyebrow}</p>
        <h2 className="mt-1 text-base font-semibold text-zinc-100">{title}</h2>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function ModuleList({ section }: { section: Extract<ModeOutputSection, { kind: "modules" }> }) {
  return (
    <div className="space-y-3">
      {section.items.map((module) => (
        <article key={module.id} className="rounded-md border border-zinc-800 bg-zinc-900/70 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-emerald-300">{module.category}</span>
            <h3 className="text-sm font-semibold text-zinc-100">{module.name}</h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-zinc-400">{module.description}</p>
        </article>
      ))}
    </div>
  );
}

function TextList({ section }: { section: Extract<ModeOutputSection, { kind: "text-list" }> }) {
  return (
    <ul className="space-y-2">
      {section.items.map((item, index) => (
        <li key={index} className="rounded-md border border-zinc-800 bg-zinc-900/70 p-3 text-sm leading-6 text-zinc-300">
          {item}
        </li>
      ))}
    </ul>
  );
}

function MissingList({ section }: { section: Extract<ModeOutputSection, { kind: "missing" }> }) {
  return (
    <ul className="space-y-2">
      {section.items.map((item, index) => (
        <li key={index} className="rounded-md border border-zinc-800 bg-zinc-900/70 p-3">
          <p className="text-sm font-semibold text-zinc-100">{item.label}</p>
          <p className="mt-1 text-sm leading-6 text-zinc-400">{item.reason}</p>
        </li>
      ))}
    </ul>
  );
}

function RiskList({ section }: { section: Extract<ModeOutputSection, { kind: "risks" }> }) {
  return (
    <ul className="space-y-2">
      {section.items.map((item, index) => (
        <li key={index} className="rounded-md border border-zinc-800 bg-zinc-900/70 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-amber-300/30 px-2 py-0.5 font-mono text-[11px] uppercase text-amber-200">
              {item.severity}
            </span>
            <p className="text-sm font-semibold text-zinc-100">{item.label}</p>
          </div>
          <p className="mt-2 text-sm leading-6 text-zinc-400">{item.reason}</p>
        </li>
      ))}
    </ul>
  );
}

function FailureList({ section }: { section: Extract<ModeOutputSection, { kind: "failures" }> }) {
  return (
    <ul className="space-y-2">
      {section.items.map((item, index) => (
        <li key={index} className="rounded-md border border-zinc-800 bg-zinc-900/70 p-3">
          <p className="font-mono text-xs text-rose-200">{item.label}</p>
          <p className="mt-1 text-sm leading-6 text-zinc-400">{item.reason}</p>
        </li>
      ))}
    </ul>
  );
}

function RecommendationList({ section }: { section: Extract<ModeOutputSection, { kind: "recommendations" }> }) {
  return (
    <ul className="space-y-2">
      {section.items.map((item, index) => (
        <li key={index} className="rounded-md border border-zinc-800 bg-zinc-900/70 p-3">
          <p className="text-sm font-semibold text-emerald-100">{item.label}</p>
          <p className="mt-1 text-sm leading-6 text-zinc-400">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}

function DraftBlock({ section, onCopy }: { section: Extract<ModeOutputSection, { kind: "draft" }>; onCopy: (text: string) => void }) {
  return (
    <>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={() => onCopy(section.draft)}
          className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-3 py-1.5 font-mono text-xs text-emerald-100 transition hover:bg-emerald-300/20"
        >
          copy draft
        </button>
      </div>
      <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap rounded-md border border-zinc-800 bg-black/50 p-4 font-mono text-xs leading-6 text-zinc-200">
        {section.draft}
      </pre>
    </>
  );
}

function ModeOutputBlock({ section, onCopy }: { section: Extract<ModeOutputSection, { kind: "mode-output" }>; onCopy: (text: string) => void }) {
  return (
    <>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={() => onCopy(section.copyText || section.body)}
          className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-3 py-1.5 font-mono text-xs text-emerald-100 transition hover:bg-emerald-300/20"
        >
          copy
        </button>
      </div>
      <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap rounded-md border border-zinc-800 bg-black/50 p-4 font-mono text-xs leading-6 text-zinc-200">
        {section.body}
      </pre>
    </>
  );
}

function SectionBody({ section, onCopy }: { section: ModeOutputSection; onCopy: (text: string) => void }) {
  if (section.kind === "modules") return <ModuleList section={section} />;
  if (section.kind === "text-list") return <TextList section={section} />;
  if (section.kind === "missing") return <MissingList section={section} />;
  if (section.kind === "risks") return <RiskList section={section} />;
  if (section.kind === "failures") return <FailureList section={section} />;
  if (section.kind === "recommendations") return <RecommendationList section={section} />;
  if (section.kind === "mode-output") return <ModeOutputBlock section={section} onCopy={onCopy} />;
  return <DraftBlock section={section} onCopy={onCopy} />;
}

export default function ModeOutputPanel({ output, onCopy }: ModeOutputPanelProps) {
  const gridClass = output.layout === "draft" ? "grid gap-4 lg:grid-cols-[1fr_1.2fr]" : "grid gap-4 lg:grid-cols-2";

  return (
    <div className={gridClass}>
      {output.sections.map((section) => (
        <Panel key={`${output.mode}-${section.title}`} title={section.title} eyebrow={section.eyebrow}>
          <SectionBody section={section} onCopy={onCopy} />
        </Panel>
      ))}
    </div>
  );
}
