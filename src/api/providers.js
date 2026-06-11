function normalizeOpenAICompatibleUrl(baseUrl) {
  const trimmed = baseUrl.trim().replace(/\/$/, "");
  if (trimmed.endsWith("/chat/completions") || trimmed.endsWith("/completions")) {
    return trimmed;
  }
  if (trimmed.endsWith("/v1")) {
    return `${trimmed}/chat/completions`;
  }
  return `${trimmed}/v1/chat/completions`;
}

async function readProviderError(response) {
  const text = await response.text();
  try {
    const json = JSON.parse(text);
    return json.error?.message || json.message || text;
  } catch {
    return text || `${response.status} ${response.statusText}`;
  }
}

async function callAnthropic({ provider, apiKey, model, messages }) {
  if (!apiKey?.trim()) {
    throw new Error("Anthropic requires an API key.");
  }

  const system = messages.find((message) => message.role === "system")?.content || "";
  const userMessages = messages.filter((message) => message.role !== "system");

  const response = await fetch(provider.base_url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey.trim(),
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify({
      model: model.trim(),
      max_tokens: 2000,
      temperature: 0.2,
      system,
      messages: userMessages
    })
  });

  if (!response.ok) {
    throw new Error(await readProviderError(response));
  }

  const data = await response.json();
  return data.content?.map((block) => block.text || "").join("\n").trim() || "";
}

async function callOpenAICompatibleLocal({ baseUrl, apiKey, model, messages }) {
  const url = normalizeOpenAICompatibleUrl(baseUrl);
  const headers = { "content-type": "application/json" };
  if (apiKey?.trim()) headers.authorization = `Bearer ${apiKey.trim()}`;

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: model.trim(),
      messages,
      temperature: 0.2,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    throw new Error(await readProviderError(response));
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || data.choices?.[0]?.text?.trim() || "";
}

export async function callProvider({ provider, apiKey, baseUrl, model, messages }) {
  if (provider.family === "anthropic") {
    return callAnthropic({ provider, apiKey, model, messages });
  }

  if (provider.family === "openai_compatible_local") {
    return callOpenAICompatibleLocal({ baseUrl, apiKey, model, messages });
  }

  throw new Error(`Unsupported provider family "${provider.family}".`);
}
