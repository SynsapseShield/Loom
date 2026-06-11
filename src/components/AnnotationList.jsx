function SimpleList({ title, items }) {
  if (!items?.length) return null;

  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</h3>
      <ul className="space-y-2 text-sm text-zinc-700">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="rounded-md border border-zinc-200 bg-white p-3">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AnnotationList({ annotations = [], preserved = [], changed = [], avoided = [], learningNotes = [] }) {
  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Annotations</h3>
        {annotations.length === 0 ? (
          <p className="text-sm text-zinc-500">No annotations yet.</p>
        ) : (
          <ul className="space-y-3">
            {annotations.map((annotation, index) => (
              <li key={index} className="rounded-md border border-zinc-200 bg-white p-3">
                <p className="text-sm font-medium text-zinc-900">{annotation.change}</p>
                <p className="mt-1 text-sm text-zinc-600">{annotation.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SimpleList title="Preserved Intent" items={preserved} />
      <SimpleList title="Changed" items={changed} />
      <SimpleList title="Avoided" items={avoided} />
      <SimpleList title="Learning Notes" items={learningNotes} />
    </div>
  );
}
