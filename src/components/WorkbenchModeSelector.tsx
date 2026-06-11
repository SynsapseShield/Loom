import type { WorkbenchMode, WorkbenchModeOption } from "../types/loom";

type WorkbenchModeSelectorProps = {
  modes: WorkbenchModeOption[];
  value: WorkbenchMode;
  onChange: (value: WorkbenchMode) => void;
};

export default function WorkbenchModeSelector({ modes, value, onChange }: WorkbenchModeSelectorProps) {
  return (
    <div>
      <span className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-emerald-300/80">
        Workbench Mode
      </span>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-1">
        {modes.map((mode) => {
          const isSelected = value === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChange(mode.id)}
              className={`rounded-lg border px-3 py-2 text-left font-mono text-xs uppercase tracking-[0.08em] transition ${
                isSelected
                  ? "border-emerald-300/50 bg-emerald-300/20 text-emerald-50"
                  : "border-zinc-800 bg-black/30 text-zinc-400 hover:border-emerald-300/25 hover:text-zinc-100"
              }`}
              title={mode.description}
            >
              {mode.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
