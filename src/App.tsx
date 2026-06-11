import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import PromptInput from "./components/PromptInput.jsx";
import AnalysisWorkbench from "./components/AnalysisWorkbench.jsx";
import ControlPanel from "./components/ControlPanel";
import { analyzePrompt } from "./lib/analyzePrompt";
import { inputTypeOptions } from "./lib/inputTypeProfiles";
import { getSurfaceProfile, surfaceProfiles } from "./lib/surfaceProfiles";
import { workbenchModeOptions } from "./lib/workbenchModes";
import type { InputType, PromptAnalysis, TargetSurface, WorkbenchMode } from "./types/loom";

function App() {
  const [promptText, setPromptText] = useState("");
  const [targetSurface, setTargetSurface] = useState<TargetSurface>(surfaceProfiles[0]?.id || "claude-chat");
  const [inputType, setInputType] = useState<InputType>(inputTypeOptions[0]?.id || "general");
  const [workbenchMode, setWorkbenchMode] = useState<WorkbenchMode>("diagnose");
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null);
  const [error, setError] = useState("");
  const [copyState, setCopyState] = useState("");

  const selectedProfile = getSurfaceProfile(targetSurface);
  const selectedInput = inputTypeOptions.find((item) => item.id === inputType);
  const selectedModeConfig = workbenchModeOptions.find((mode) => mode.id === workbenchMode);
  const activeLensText = `${selectedInput?.name} input, ${selectedProfile?.name} surface, ${selectedModeConfig?.name} mode. Same analysis engine, different lens.`;

  function handleAnalyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCopyState("");

    if (!promptText.trim()) {
      setError("Paste a prompt before analyzing.");
      setAnalysis(null);
      return;
    }

    const result = analyzePrompt(promptText, inputType, targetSurface, workbenchMode);

    setError("");
    setAnalysis(result);
  }

  async function handleCopyDraft(text?: string) {
    const copyText = text || analysis?.primaryDraft;
    if (!copyText) return;
    await navigator.clipboard.writeText(copyText);
    setCopyState("draft copied");
    window.setTimeout(() => setCopyState(""), 1300);
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.14),transparent_30%),linear-gradient(180deg,#09090b,#18181b)] px-4 py-6 text-zinc-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <header className="rounded-lg border border-emerald-400/20 bg-black/35 p-5 shadow-lg shadow-black/30">
          <div className="font-mono text-xs leading-5 text-emerald-300/70">╔════════════════════════════════════╗</div>
          <h1 className="mt-2 text-4xl font-semibold tracking-normal text-zinc-50">LOOM</h1>
          <p className="mt-1 font-mono text-sm text-zinc-400">Prompt Pattern Analysis Workbench</p>
          <div className="mt-2 font-mono text-xs leading-5 text-emerald-300/70">╚════════════════════════════════════╝</div>
        </header>

        <form className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 shadow-lg shadow-black/20" onSubmit={handleAnalyze}>
          <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
            <PromptInput value={promptText} onChange={setPromptText} />
            <ControlPanel
              inputTypes={inputTypeOptions}
              surfaceProfiles={surfaceProfiles}
              workbenchModes={workbenchModeOptions}
              inputType={inputType}
              targetSurface={targetSurface}
              workbenchMode={workbenchMode}
              activeLensText={activeLensText}
              copyState={copyState}
              onInputTypeChange={setInputType}
              onTargetSurfaceChange={setTargetSurface}
              onWorkbenchModeChange={setWorkbenchMode}
            />
          </div>
        </form>

        <AnalysisWorkbench
          analysis={analysis}
          error={error}
          mode={workbenchMode}
          prompt={promptText}
          inputType={inputType}
          targetSurface={targetSurface}
          onCopy={handleCopyDraft}
        />
      </div>
    </main>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
