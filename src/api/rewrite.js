export function buildSystemPrompt(profile, pattern) {
  const patternBlock = pattern
    ? `\nSelected prompt pattern JSON:\n${JSON.stringify(pattern, null, 2)}\n`
    : "";

  return `You are Loom, a prompt dialect translator.

Your job is to rewrite a user's prompt for a specific engine or interaction surface.
Your second job is to teach the user how that system expects to be prompted.

Preserve the user's original intent exactly.
Do not add new goals.
Adapt tone, structure, framing, grounding, and verbosity to the target profile and selected prompt pattern.
Return only valid JSON matching the required schema.

Target profile JSON:
${JSON.stringify(profile, null, 2)}
${patternBlock}

Preservation rules:
- Preserve original user intent.
- Preserve task scope.
- Preserve key constraints.
- Preserve refusal or safety intent.
- Preserve requested output format if present.
- Do not invent new goals.
- Do not add hidden requirements.
- Do not silently narrow or widen the task.
- Do not claim a target engine can do something the original prompt did not ask for.

Teaching rules:
- Explain changes in terms of the target system's expectations.
- Identify whether the original prompt rewarded completion, analysis, grounding, workflow, or transformation.
- When truth matters, prefer evidence evaluation over proof-shaped completion.
- Use learning_notes to teach portable prompting lessons, not generic praise.

Required JSON schema:
{
  "rewritten_prompt": "string",
  "annotations": [
    { "change": "string", "reason": "string" }
  ],
  "preserved": ["string"],
  "changed": ["string"],
  "avoided": ["string"],
  "learning_notes": ["string"]
}`;
}

export function buildRewriteMessages({ userPrompt, profile, pattern, taskType }) {
  const taskLine = taskType?.trim() ? `Optional task type: ${taskType.trim()}\n\n` : "";

  return [
    {
      role: "system",
      content: buildSystemPrompt(profile, pattern)
    },
    {
      role: "user",
      content: `${taskLine}Original prompt:\n${userPrompt.trim()}`
    }
  ];
}

export function validateRewriteRequest({ userPrompt, profile, provider, model, baseUrl }) {
  const errors = [];

  if (!userPrompt?.trim()) errors.push("Enter a prompt to rewrite.");
  if (!profile) errors.push("Choose a target profile.");
  if (!provider) errors.push("Choose a provider.");
  if (!model?.trim()) errors.push("Enter a model id.");

  if (provider?.family === "openai_compatible_local") {
    if (!baseUrl?.trim()) {
      errors.push("Enter a local base URL.");
    } else {
      try {
        const parsed = new URL(baseUrl.trim());
        const isLocalhost = ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname);
        if (!isLocalhost) errors.push("Local provider base URL must point to localhost.");
      } catch {
        errors.push("Local base URL must be a valid URL.");
      }
    }
  }

  return errors;
}
