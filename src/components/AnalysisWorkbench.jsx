import ModeOutputPanel from "./ModeOutputPanel";
import { generateModeOutput } from "../lib/generateModeOutput";

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-zinc-700 bg-zinc-950/50 p-6 text-sm leading-6 text-zinc-400">
      Paste a prompt and run analysis. Loom will map the prompt's behavior before drafting a better version.
    </div>
  );
}

export default function AnalysisWorkbench({ analysis, error, mode, prompt, inputType, targetSurface, onCopy }) {
  if (error) {
    return (
      <div className="rounded-lg border border-red-400/25 bg-red-950/30 p-4 text-sm text-red-100">
        {error}
      </div>
    );
  }

  if (!analysis) return <EmptyState />;

  return (
    <ModeOutputPanel
      output={generateModeOutput({
        prompt,
        inputType,
        targetSurface,
        workbenchMode: mode,
        analysis
      })}
      onCopy={onCopy}
    />
  );
}
