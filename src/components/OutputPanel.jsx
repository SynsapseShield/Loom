import AnnotationList from "./AnnotationList.jsx";

export default function OutputPanel({ result, error, onCopy }) {
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-md border border-zinc-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-900">Rewritten Prompt</h2>
          <button
            type="button"
            onClick={onCopy}
            disabled={!result?.rewritten_prompt}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Copy
          </button>
        </div>
        <pre className="min-h-80 whitespace-pre-wrap p-4 text-sm leading-6 text-zinc-800">
          {result?.rewritten_prompt || "Your translated prompt will appear here."}
        </pre>
      </div>

      <div className="rounded-md border border-zinc-200 bg-zinc-50 shadow-sm">
        <div className="border-b border-zinc-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-900">Annotations</h2>
        </div>
        <div className="min-h-80 p-4">
          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <p className="font-medium">{error.error}</p>
              {error.details?.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {error.details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <AnnotationList
              annotations={result?.annotations}
              preserved={result?.preserved}
              changed={result?.changed}
              avoided={result?.avoided}
              learningNotes={result?.learning_notes}
            />
          )}
        </div>
      </div>
    </section>
  );
}
