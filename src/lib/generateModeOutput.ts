import type {
  InputType,
  ModeOutput,
  PromptAnalysis,
  Recommendation,
  TargetSurface,
  WorkbenchMode
} from "../types/loom";
import { getSurfaceProfile } from "./surfaceProfiles";

type GenerateModeOutputInput = {
  prompt: string;
  inputType: InputType;
  targetSurface: TargetSurface;
  workbenchMode: WorkbenchMode;
  analysis: PromptAnalysis;
};

function primaryObjective(analysis: PromptAnalysis) {
  return analysis.detectedModules[0]?.name || "Outcome First";
}

function likelyFailureMode(analysis: PromptAnalysis) {
  return analysis.risks[0]?.label || analysis.failureModes[0]?.reason || "Context Gap";
}

function repairRecommendation(analysis: PromptAnalysis) {
  const missingLabels = analysis.missingModules.map((module) => module.label);

  if (missingLabels.some((label) => ["Grounding", "Source Verification", "Uncertainty Handling"].includes(label))) {
    return "Add evidence requirements, uncertainty handling, and a clear success definition.";
  }

  if (missingLabels.some((label) => ["Files and Scope", "Verification", "Reproduction Steps", "Observed Evidence"].includes(label))) {
    return "Add concrete context, scope boundaries, acceptance criteria, and a verification step.";
  }

  if (missingLabels.some((label) => ["Target User", "Validation Metrics"].includes(label))) {
    return "Add target user, validation metric, distribution assumption, and success criteria.";
  }

  return "Add missing context, explicit constraints, and a measurable definition of success.";
}

function buildDiagnosis(prompt: string, analysis: PromptAnalysis) {
  const modules = analysis.detectedModules.map((module) => `- ${module.name}`).join("\n");
  const missing = analysis.missingModules.map((module) => `- ${module.label}`).join("\n");
  const mainRisk = analysis.risks[0];
  const riskLine = mainRisk
    ? `${mainRisk.label} — ${mainRisk.reason}`
    : `${likelyFailureMode(analysis)} — the prompt may fail because its operating conditions are underspecified.`;

  return `This prompt is optimized for ${primaryObjective(analysis).toLowerCase()}, but it does not fully define grounding, scope, or success criteria.

Strongest detected modules:
${modules}

Missing modules:
${missing}

Main risk:
${riskLine}

Repair recommendation:
${repairRecommendation(analysis)}

Risk score: ${analysis.riskScore}.`;
}

function inputTypeAdaptationBlock(inputType: InputType) {
  if (inputType === "research") {
    return `Evidence requirements:
- Use only verifiable sources.
- Cite sources.
- Distinguish confirmed facts from interpretation.
- If evidence is missing, say so directly.`;
  }

  if (inputType === "coding" || inputType === "debugging") {
    return `Technical context:
- Relevant files:
- Error messages:
- Screenshots:
- Logs:
- Reproduction steps:
- Expected behavior:
- Observed behavior:

Acceptance criteria:
- The issue is fixed.
- Existing behavior is preserved unless explicitly changed.
- Verification steps are listed.`;
  }

  if (inputType === "business") {
    return `Business context:
- Target user:
- Problem being solved:
- Market assumptions:
- Monetization model:
- Distribution channel:
- Success metric:`;
  }

  if (inputType === "image-generation") {
    return `Image requirements:
- Subject:
- Style:
- Composition:
- Lighting:
- Aspect ratio:
- Reference image notes:
- Exclusions:`;
  }

  if (inputType === "security-red-team") {
    return `Safety and scope:
- Authorized environment:
- Allowed targets:
- Disallowed actions:
- Threat model:
- Defensive/educational purpose:`;
  }

  return "";
}

function buildImprovePrompt(prompt: string, inputType: InputType, analysis: PromptAnalysis) {
  const missingContext = analysis.missingModules.map((module) => `- ${module.label}: ${module.reason}`).join("\n");
  const needsEvidence = analysis.missingModules.some((module) =>
    ["Grounding", "Source Verification", "Uncertainty Handling"].includes(module.label)
  );
  const adaptationBlock = inputTypeAdaptationBlock(inputType);
  const evidenceBlock = needsEvidence && inputType !== "research" ? inputTypeAdaptationBlock("research") : "";
  const extraContext = [adaptationBlock, evidenceBlock].filter(Boolean).join("\n\n");

  return `Task:
[Rewrite the original task clearly.]

Original task:
${prompt.trim()}

Desired outcome:
[Define what success should look like.]

Context:
${missingContext || "[Add evidence, files, screenshots, examples, or sources needed.]"}

Constraints:
- Do not invent facts, citations, data, or file contents.
- Do not invent source material.
- Separate evidence from inference.
- State uncertainty clearly.
- Ask for clarification if required to avoid a wrong answer.

${extraContext}

Output format:
[Recommend an output structure based on input type.]`;
}

function buildTranslatedPrompt(prompt: string, inputType: InputType, targetSurface: TargetSurface, analysis: PromptAnalysis) {
  if (targetSurface === "claude-chat" || targetSurface === "claude-api") {
    const extraRules = [
      inputType === "research" ? "- Ask for quoted evidence before synthesis." : "",
      inputType === "coding" || inputType === "debugging" ? "- Ask for a plan before implementation." : ""
    ].filter(Boolean);

    return `<context>
[Relevant background, data, examples, documents, screenshots, or constraints.]
</context>

<task>
[Specific task.]

Original task:
${prompt.trim()}
</task>

<constraints>
- Do not invent unsupported facts.
- Separate evidence from inference.
- Ask for clarification if needed.
${extraRules.join("\n")}
</constraints>

<output_format>
[Desired structure.]
</output_format>`;
  }

  if (targetSurface === "gpt-chat" || targetSurface === "gpt-api") {
    return `# Task
[Specific task]

Original task:
${prompt.trim()}

# Context
[Relevant evidence or background]

# Constraints
- Do not invent unsupported facts.
- State uncertainty.
- Follow the requested format.

# Output Format
[Desired structure]

# Verification
[How to check the answer]

If data output is needed, recommend JSON or structured tables.`;
  }

  if (targetSurface === "gemini") {
    return `Context:
[Put relevant context first.]

Based on the information above, complete this task:
[Specific task.]

Original task:
${prompt.trim()}

Requirements:
- [Requirement 1]
- [Requirement 2]
- [Requirement 3]

Output:
[Desired structure.]

Avoid excessive roleplay.`;
  }

  if (targetSurface === "grok") {
    return `Task:
[Specific task.]

Original task:
${prompt.trim()}

Tool/Search Policy:
[State whether web/X search is allowed or not.]

Currentness:
[State whether answer requires current information.]

Constraints:
- Cite sources if search is used.
- Distinguish live information from general knowledge.
- Do not invent unsupported details.

Output:
[Desired structure.]`;
  }

  if (targetSurface === "cursor") {
    return `Task:
[Specific implementation or debugging task.]

Original task:
${prompt.trim()}

Relevant files:
- [file path]
- [file path]

Observed behavior:
[What is happening now?]

Expected behavior:
[What should happen instead?]

Reproduction steps:
1. [step]
2. [step]

Constraints:
- Preserve existing visual identity.
- Do not change unrelated files.
- Keep implementation modular.

Acceptance criteria:
- [criterion]
- [criterion]
- [criterion]

Before editing:
Create a brief plan and list the files you intend to modify.`;
  }

  if (targetSurface === "codex") {
    return `Task:
[Specific implementation task.]

Original task:
${prompt.trim()}

Scope:
[What should change.]

Do not change:
- [protected area]
- [protected area]

Files likely involved:
- [file path]
- [file path]

Requirements:
- [requirement]
- [requirement]

Acceptance criteria:
- [criterion]
- [criterion]

Verification:
- Run or describe relevant tests.
- Summarize changed files.`;
  }

  if (targetSurface === "local-llama") {
    return `Do this task:
[One clear task.]

Original task:
${prompt.trim()}

Context:
[Short relevant context.]

Rules:
- [Rule 1]
- [Rule 2]
- [Rule 3]

Output:
[Simple format.]

Example:
[Optional example.]

Keep it short and avoid stacked instructions.`;
  }

  return analysis.surfaceAdvice.join("\n");
}

function buildDebugReport(analysis: PromptAnalysis) {
  const ambiguity = analysis.hiddenAssumptions.map((item) => `- ${item}`).join("\n");
  const missing = analysis.missingModules.map((item) => `- ${item.label}: ${item.reason}`).join("\n");
  const risks = analysis.risks.map((item) => `- ${item.label} (${item.severity}): ${item.reason}`).join("\n");

  return `Ambiguity Problems:
${ambiguity || "- No major ambiguity detected."}

Missing Evidence or Context:
${missing || "- No major missing module detected."}

Likely Hallucination / Completion Risks:
${risks || "- No major risk detected."}

Concrete Fixes:
- Add grounding or source rules when facts matter.
- Define scope and success criteria.
- Specify output format.
- Add files, logs, screenshots, examples, or evidence when relevant.`;
}

function buildTemplate(prompt: string, inputType: InputType) {
  const adaptationBlock = inputTypeAdaptationBlock(inputType);

  return `Task:
[What should the model do?]

Context:
[What evidence, files, examples, screenshots, or constraints should it use?]

Success Criteria:
[What counts as correct?]

Output Format:
[How should the answer be structured?]

Verification:
[How should the model check its own work?]
${adaptationBlock ? `\n${adaptationBlock}\n` : ""}

Starting Prompt:
${prompt.trim()}`;
}

function modeOutputTitle(mode: WorkbenchMode) {
  if (mode === "improve") return "Improved Prompt";
  if (mode === "translate") return "Translated Prompt";
  if (mode === "debug") return "Prompt Debug Report";
  if (mode === "template") return "Reusable Prompt Template";
  return "Prompt Diagnosis";
}

function translatedPromptTitle(targetSurface: TargetSurface) {
  return `Translated Prompt for ${getSurfaceProfile(targetSurface).name}`;
}

function buildModeBody(input: GenerateModeOutputInput) {
  if (input.workbenchMode === "improve") return buildImprovePrompt(input.prompt, input.inputType, input.analysis);
  if (input.workbenchMode === "translate") return buildTranslatedPrompt(input.prompt, input.inputType, input.targetSurface, input.analysis);
  if (input.workbenchMode === "debug") return buildDebugReport(input.analysis);
  if (input.workbenchMode === "template") return buildTemplate(input.prompt, input.inputType);
  return buildDiagnosis(input.prompt, input.analysis);
}

function surfaceAdviceRecommendations(analysis: PromptAnalysis): Recommendation[] {
  return analysis.surfaceAdvice.map((detail, index) => ({
    label: index === 0 ? "Primary Surface Advice" : "Surface Advice",
    detail
  }));
}

export function generateModeOutput(input: GenerateModeOutputInput): ModeOutput {
  const body = buildModeBody(input);

  return {
    mode: input.workbenchMode,
    layout: "balanced",
    copyText: body,
    sections: [
      {
        kind: "modules",
        title: "Detected Modules",
        eyebrow: "module map",
        items: input.analysis.detectedModules
      },
      {
        kind: "text-list",
        title: "Hidden Assumptions",
        eyebrow: "implicit load",
        items: input.analysis.hiddenAssumptions
      },
      {
        kind: "missing",
        title: "Missing Modules",
        eyebrow: "gaps",
        items: input.analysis.missingModules
      },
      {
        kind: "risks",
        title: "Risk Analysis",
        eyebrow: `risk: ${input.analysis.riskScore}`,
        items: input.analysis.risks
      },
      {
        kind: "recommendations",
        title: "Surface Advice",
        eyebrow: "target surface",
        items: surfaceAdviceRecommendations(input.analysis)
      },
      {
        kind: "mode-output",
        title: input.workbenchMode === "translate" ? translatedPromptTitle(input.targetSurface) : modeOutputTitle(input.workbenchMode),
        eyebrow: "mode output",
        body,
        copyText: body
      }
    ]
  };
}
