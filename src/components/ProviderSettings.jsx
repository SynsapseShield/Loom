export default function ProviderSettings({
  profiles,
  patterns,
  providers,
  selectedProfileId,
  selectedPatternId,
  selectedProviderId,
  model,
  baseUrl,
  apiKey,
  taskType,
  onProfileChange,
  onPatternChange,
  onProviderChange,
  onModelChange,
  onBaseUrlChange,
  onApiKeyChange,
  onTaskTypeChange
}) {
  const provider = providers.find((item) => item.provider_id === selectedProviderId);
  const showBaseUrl = provider?.family === "openai_compatible_local";

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-zinc-700">Target Profile</span>
        <select
          className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-200"
          value={selectedProfileId}
          onChange={(event) => onProfileChange(event.target.value)}
        >
          {profiles.map((profile) => (
            <option key={profile.profile_id} value={profile.profile_id}>
              {profile.display_name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-zinc-700">Prompt Pattern</span>
        <select
          className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-200"
          value={selectedPatternId}
          onChange={(event) => onPatternChange(event.target.value)}
        >
          {patterns.map((pattern) => (
            <option key={pattern.pattern_id} value={pattern.pattern_id}>
              {pattern.category}: {pattern.display_name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-zinc-700">Provider</span>
        <select
          className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-200"
          value={selectedProviderId}
          onChange={(event) => onProviderChange(event.target.value)}
        >
          {providers.map((providerOption) => (
            <option key={providerOption.provider_id} value={providerOption.provider_id}>
              {providerOption.display_name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-zinc-700">Model</span>
        <input
          className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-200"
          value={model}
          onChange={(event) => onModelChange(event.target.value)}
          placeholder="model id"
        />
      </label>

      {showBaseUrl ? (
        <label className="block lg:col-span-2">
          <span className="mb-2 block text-sm font-medium text-zinc-700">Local Base URL</span>
          <input
            className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-200"
            value={baseUrl}
            onChange={(event) => onBaseUrlChange(event.target.value)}
            placeholder="http://localhost:11434/v1"
          />
        </label>
      ) : null}

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-zinc-700">API Key</span>
        <input
          className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-200"
          type="password"
          value={apiKey}
          onChange={(event) => onApiKeyChange(event.target.value)}
          placeholder={provider?.requires_api_key ? "required" : "optional"}
        />
      </label>

      <label className="block md:col-span-2 lg:col-span-3">
        <span className="mb-2 block text-sm font-medium text-zinc-700">Task Type</span>
        <input
          className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-200"
          value={taskType}
          onChange={(event) => onTaskTypeChange(event.target.value)}
          placeholder="optional, e.g. code patch, research summary, email rewrite"
        />
      </label>
    </div>
  );
}
