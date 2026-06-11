import type { ControlPanelProps } from "../types/loom";
import InputTypeSelector from "./InputTypeSelector";
import TargetSurfaceSelector from "./TargetSurfaceSelector";
import WorkbenchModeSelector from "./WorkbenchModeSelector";

export default function ControlPanel({
  inputTypes,
  surfaceProfiles,
  workbenchModes,
  inputType,
  targetSurface,
  workbenchMode,
  activeLensText,
  copyState,
  onInputTypeChange,
  onTargetSurfaceChange,
  onWorkbenchModeChange
}: ControlPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <InputTypeSelector inputTypes={inputTypes} value={inputType} onChange={onInputTypeChange} />
      <TargetSurfaceSelector surfaceProfiles={surfaceProfiles} value={targetSurface} onChange={onTargetSurfaceChange} />
      <WorkbenchModeSelector modes={workbenchModes} value={workbenchMode} onChange={onWorkbenchModeChange} />
      <div className="rounded-lg border border-zinc-800 bg-black/35 p-4">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-300/80">Active Lens</p>
        <p className="mt-3 text-sm leading-6 text-zinc-400">{activeLensText}</p>
      </div>
      <button
        type="submit"
        className="h-12 rounded-lg border border-emerald-300/30 bg-emerald-300/15 px-5 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-emerald-50 transition hover:bg-emerald-300/25"
      >
        Analyze Prompt
      </button>
      {copyState ? <p className="font-mono text-xs text-emerald-300">{copyState}</p> : null}
    </div>
  );
}
