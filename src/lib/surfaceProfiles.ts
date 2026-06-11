import type { SurfaceProfile, TargetSurface } from "../types/loom";

export const surfaceProfiles: SurfaceProfile[] = [
  {
    id: "claude-chat",
    name: "Claude Chat",
    category: "chat",
    strengths: ["long-context reading", "structured reasoning", "careful tone", "evidence-aware analysis"],
    preferredPromptStyle: ["clear sections", "XML-like boundaries", "context before final question", "explicit constraints"],
    commonFailureModes: ["over-explaining", "suggesting when action was intended", "polished synthesis without enough evidence"],
    translationAdvice: ["Separate context, task, constraints, and output.", "Ask for evidence before conclusions.", "Use examples when format matters."]
  },
  {
    id: "claude-api",
    name: "Claude API",
    category: "api",
    strengths: ["system-message steering", "structured extraction", "tool workflows", "long-context tasks"],
    preferredPromptStyle: ["system field for durable behavior", "XML sections", "strict output contract", "quote-first grounding"],
    commonFailureModes: ["schema drift without examples", "verbosity mismatch", "tool-use ambiguity"],
    translationAdvice: ["Put durable behavior in system instructions.", "Use explicit schemas and examples.", "Define tool and abstention policy."]
  },
  {
    id: "gpt-chat",
    name: "GPT Chat",
    category: "chat",
    strengths: ["general instruction following", "format adaptation", "brainstorming", "concise transformation"],
    preferredPromptStyle: ["instructions first", "clear delimiters", "explicit output format", "positive requirements"],
    commonFailureModes: ["subtle scope expansion", "confident unsupported claims", "format drift in loose prompts"],
    translationAdvice: ["Top-load the task.", "Separate context with delimiters.", "Convert vague goals into criteria and format."]
  },
  {
    id: "gpt-api",
    name: "GPT API",
    category: "api",
    strengths: ["structured outputs", "tool calling", "classification", "repeatable transformations"],
    preferredPromptStyle: ["developer instructions", "JSON schema", "examples after instructions", "low-temperature extraction"],
    commonFailureModes: ["prose-only schema requests", "missing edge-case handling", "overconfidence when grounding is absent"],
    translationAdvice: ["Use schema-first prompting.", "State allowed sources and abstention rules.", "Move reusable behavior into higher-level instructions."]
  },
  {
    id: "gemini",
    name: "Gemini",
    category: "chat",
    strengths: ["large-context synthesis", "multimodal analysis", "direct task execution", "few-shot formatting"],
    preferredPromptStyle: ["direct prompts", "long context first", "question last", "consistent examples"],
    commonFailureModes: ["over-analysis from ornate prompts", "style mismatch without examples", "lost objective in verbose stacks"],
    translationAdvice: ["Simplify instructions.", "Use an anchoring phrase after context.", "Keep examples consistently formatted."]
  },
  {
    id: "grok",
    name: "Grok",
    category: "chat",
    strengths: ["direct analysis", "tool-aware currentness", "fast iteration", "plainspoken critique"],
    preferredPromptStyle: ["direct ask", "explicit tool policy", "currentness requirement", "structured deliverable"],
    commonFailureModes: ["offline answers to current questions", "unsupported claims when search policy is vague", "tool behavior changing task scope"],
    translationAdvice: ["Say whether search is allowed.", "State whether current facts matter.", "Pin deliverable shape and citation expectations."]
  },
  {
    id: "cursor",
    name: "Cursor",
    category: "coding-agent",
    strengths: ["repo-aware editing", "planning before coding", "tool execution", "test-driven iteration"],
    preferredPromptStyle: ["files and symbols", "acceptance criteria", "commands to run", "scope boundaries"],
    commonFailureModes: ["large refactors from vague asks", "missing verification", "editing adjacent behavior"],
    translationAdvice: ["Name relevant files.", "Add failing tests or commands.", "Define done conditions and no-go areas."]
  },
  {
    id: "codex",
    name: "Codex",
    category: "coding-agent",
    strengths: ["codebase inspection", "patch implementation", "terminal verification", "structured handoff"],
    preferredPromptStyle: ["clear goal", "repo constraints", "verification command", "expected changed behavior"],
    commonFailureModes: ["ambiguous scope", "missing test signal", "over-broad implementation from product prose"],
    translationAdvice: ["Give a concrete task and acceptance criteria.", "Mention relevant commands and files.", "Ask for verification and concise summary."]
  },
  {
    id: "local-llama",
    name: "Local Llama",
    category: "local-model",
    strengths: ["private local iteration", "simple transformations", "template-controlled behavior", "offline drafting"],
    preferredPromptStyle: ["short sections", "official chat template", "simple schemas", "repeated key constraints"],
    commonFailureModes: ["template mismatch", "dropped late instructions", "malformed JSON", "overconfident local synthesis"],
    translationAdvice: ["Keep instructions compact.", "Check the serving template.", "Use simple output formats and explicit unknown handling."]
  }
];

export function getSurfaceProfile(targetSurface: TargetSurface): SurfaceProfile {
  return surfaceProfiles.find((profile) => profile.id === targetSurface) || surfaceProfiles[0];
}
