function ListBlock({ title, items }) {
  if (!items?.length) return null;

  return (
    <section>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</h3>
      <ul className="mt-2 grid gap-2 md:grid-cols-2">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="rounded-md border border-zinc-200 bg-white p-3 text-sm text-zinc-700">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function LearningPanel({ profile, pattern }) {
  if (!profile) return null;

  const expectationItems = profile.expectations
    ? Object.entries(profile.expectations).map(([key, value]) => `${key.replaceAll("_", " ")}: ${value}`)
    : [];

  return (
    <aside className="rounded-md border border-zinc-200 bg-zinc-50 p-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">What This Surface Expects</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-700">{profile.dialect_notes}</p>
          <p className="mt-2 text-sm leading-6 text-zinc-700">
            <span className="font-medium">Pattern:</span> {pattern?.display_name || "Auto Detect"} —{" "}
            {pattern?.purpose || "Loom will infer the interaction objective."}
          </p>
        </div>

        <div className="space-y-4">
          <ListBlock title="Expectations" items={expectationItems} />
          <ListBlock title="First Repair Moves" items={profile.first_repair_moves} />
        </div>
      </div>
    </aside>
  );
}
