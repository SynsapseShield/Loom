const requiredFields = ["rewritten_prompt", "annotations", "preserved", "changed", "avoided", "learning_notes"];

function extractJsonCandidate(raw) {
  const trimmed = raw.trim();

  if (trimmed.startsWith("```")) {
    const withoutFence = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    return withoutFence.trim();
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

function validateParsed(parsed) {
  const errors = [];

  requiredFields.forEach((field) => {
    if (!(field in parsed)) errors.push(`Missing "${field}" in model response.`);
  });

  if (parsed.rewritten_prompt && typeof parsed.rewritten_prompt !== "string") {
    errors.push('"rewritten_prompt" must be a string.');
  }

  if (parsed.annotations && !Array.isArray(parsed.annotations)) {
    errors.push('"annotations" must be an array.');
  }

  if (Array.isArray(parsed.annotations)) {
    parsed.annotations.forEach((annotation, index) => {
      if (typeof annotation.change !== "string" || typeof annotation.reason !== "string") {
        errors.push(`Annotation ${index + 1} must include string "change" and "reason" fields.`);
      }
    });
  }

  ["preserved", "changed", "avoided", "learning_notes"].forEach((field) => {
    if (parsed[field] && !Array.isArray(parsed[field])) {
      errors.push(`"${field}" must be an array.`);
    }
  });

  return errors;
}

export function parseRewriteResponse(raw) {
  if (!raw || typeof raw !== "string") {
    return { ok: false, error: "The provider returned an empty response." };
  }

  const candidate = extractJsonCandidate(raw);

  try {
    const parsed = JSON.parse(candidate);
    const validationErrors = validateParsed(parsed);

    if (validationErrors.length > 0) {
      return {
        ok: false,
        error: "The provider returned JSON, but it does not match Loom's required schema.",
        details: validationErrors
      };
    }

    return { ok: true, data: parsed };
  } catch (error) {
    return {
      ok: false,
      error: "The provider returned malformed JSON.",
      details: [error.message, "Loom tried one safe cleanup pass and still could not parse the response."]
    };
  }
}
