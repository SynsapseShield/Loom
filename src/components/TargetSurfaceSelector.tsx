import type { SurfaceProfile, TargetSurface } from "../types/loom";

type TargetSurfaceSelectorProps = {
  surfaceProfiles: SurfaceProfile[];
  value: TargetSurface;
  onChange: (value: TargetSurface) => void;
};

export default function TargetSurfaceSelector({ surfaceProfiles, value, onChange }: TargetSurfaceSelectorProps) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-emerald-300/80">
        Target Surface
      </span>
      <select
        className="h-11 w-full rounded-lg border border-emerald-400/20 bg-black/45 px-3 font-mono text-sm text-zinc-100 outline-none transition focus:border-emerald-300/50 focus:ring-2 focus:ring-emerald-300/10"
        value={value}
        onChange={(event) => onChange(event.target.value as TargetSurface)}
      >
        {surfaceProfiles.map((surfaceProfile) => (
          <option className="bg-zinc-950 text-zinc-100" key={surfaceProfile.id} value={surfaceProfile.id}>
            {surfaceProfile.name}
          </option>
        ))}
      </select>
    </label>
  );
}
