export default function PromptInput({ value, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-emerald-300/80">Paste Prompt Here</span>
      <textarea
        className="min-h-64 w-full resize-y rounded-lg border border-emerald-400/20 bg-black/45 p-4 font-mono text-sm leading-6 text-zinc-100 shadow-inner shadow-black/30 outline-none transition placeholder:text-zinc-600 focus:border-emerald-300/50 focus:ring-2 focus:ring-emerald-300/10"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Example: Give me five studies proving this theory..."
      />
    </label>
  );
}
