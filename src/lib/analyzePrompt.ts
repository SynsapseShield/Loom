import type {
  FailureMode,
  InputType,
  MissingModule,
  PromptAnalysis,
  PromptModule,
  Recommendation,
  RiskItem,
  RiskSeverity,
  SurfaceProfile,
  TargetSurface,
  WorkbenchMode
} from "../types/loom";
import { inputTypeProfiles } from "./inputTypeProfiles";
import { defaultPromptModule, promptModules } from "./promptModules";
import { getSurfaceProfile } from "./surfaceProfiles";

function hasAny(text: string, terms: string[]) {
  return terms.some((term) => text.includes(term));
}

function hasPattern(text: string, patterns: RegExp[]) {
  return patterns.some((pattern) => pattern.test(text));
}

function uniqueItems(items: string[]) {
  return [...new Set(items.filter(Boolean))];
}

function detectModules(prompt: string): PromptModule[] {
  const text = prompt.toLowerCase();
  const matches = promptModules.filter((rule) => hasAny(text, rule.signals));
  return matches.length > 0 ? matches : [defaultPromptModule];
}

function detectHiddenAssumptions(prompt: string, inputType: InputType) {
  const text = prompt.toLowerCase();
  const assumptions: string[] = [];
  const lens = inputTypeProfiles[inputType];

  if (hasAny(text, ["prove", "show that", "make the case"])) {
    assumptions.push("The prompt assumes the desired conclusion is true instead of asking whether evidence supports it.");
  }

  if (hasAny(text, ["best", "perfect", "ideal"]) && !hasAny(text, ["criteria", "because", "for"])) {
    assumptions.push("The prompt asks for a quality judgment without defining the evaluation criteria.");
  }

  if (hasAny(text, ["research", "facts", "studies", "statistics"]) && !hasAny(text, ["source", "cite", "verify", "evidence"])) {
    assumptions.push("The prompt implies factual grounding but does not require sources or verification.");
  }

  if (hasAny(text, ["write", "create", "draft", "generate"]) && !hasAny(text, ["audience", "tone", "format", "length"])) {
    assumptions.push("The prompt expects a useful artifact but leaves audience, format, tone, or length implicit.");
  }

  if (hasPattern(text, [/\bthis\b/, /\bit\b/, /\bthey\b/]) && prompt.length < 180) {
    assumptions.push("Short referential wording may depend on context the model cannot see.");
  }

  assumptions.push(...lens.assumptions);

  if (assumptions.length === 0) {
    assumptions.push("No major hidden assumption was obvious, but the prompt still benefits from explicit success criteria.");
  }

  return uniqueItems(assumptions);
}

function addMissing(missing: MissingModule[], label: string, reason: string) {
  if (!missing.some((item) => item.label === label)) {
    missing.push({ label, reason });
  }
}

function detectMissingModules(prompt: string, detectedModules: PromptModule[], inputType: InputType) {
  const text = prompt.toLowerCase();
  const detectedIds = new Set(detectedModules.map((module) => module.id));
  const missing: MissingModule[] = [];
  const lens = inputTypeProfiles[inputType];

  if (!detectedIds.has("grounding") && hasAny(text, ["fact", "research", "study", "evidence", "data", "truth", "accurate"])) {
    addMissing(missing, "Grounding", "The prompt asks for factual reliability but does not bind the answer to evidence or supplied context.");
  }

  if (!detectedIds.has("source-verification") && hasAny(text, ["prove", "studies", "sources", "claims", "theory"])) {
    addMissing(missing, "Source Verification", "The prompt may reward proof-shaped completion unless it asks whether credible sources actually exist.");
  }

  if (!detectedIds.has("confidence-scoring") && hasAny(text, ["uncertain", "guess", "likely", "predict", "estimate", "research"])) {
    addMissing(missing, "Confidence Scoring", "The prompt would be safer if it required uncertainty, confidence, or unknowns to be stated explicitly.");
  }

  if (!hasAny(text, ["format", "json", "bullets", "table", "list", "schema", "return"])) {
    addMissing(missing, "Output Format", "The prompt does not define the shape of the final answer.");
  }

  if (!hasAny(text, ["do not", "don't", "avoid", "must not", "only", "preserve"])) {
    addMissing(missing, "Constraints", "The prompt gives the model little guidance about boundaries or forbidden changes.");
  }

  lens.missing.forEach(([label, reason]) => addMissing(missing, label, reason));

  return missing.length > 0 ? missing : [{ label: "None obvious", reason: "The prompt already includes basic behavioral controls." }];
}

function detectRisks(prompt: string, inputType: InputType) {
  const text = prompt.toLowerCase();
  const risks: RiskItem[] = [];
  const lens = inputTypeProfiles[inputType];

  if (hasAny(text, ["prove", "five studies", "sources proving", "make the case"])) {
    risks.push({
      label: "Authority laundering",
      severity: "High",
      reason: "The prompt pressures the model to produce evidence-shaped output instead of evaluating whether evidence exists."
    });
  }

  if (hasAny(text, ["research", "latest", "current", "today", "recent"]) && !hasAny(text, ["browse", "search", "source", "cite"])) {
    risks.push({
      label: "Ungrounded currentness",
      severity: "High",
      reason: "The prompt asks for time-sensitive facts without granting or requiring verification."
    });
  }

  if (prompt.length < 80) {
    risks.push({
      label: "Underspecified objective",
      severity: "Medium",
      reason: "The model may optimize for a plausible completion rather than the user's actual standard."
    });
  }

  if (!hasAny(text, ["if unknown", "if unsupported", "say so", "insufficient", "do not infer"])) {
    risks.push({
      label: "No abstention rule",
      severity: "Medium",
      reason: "The prompt does not tell the model when to stop, qualify, or say evidence is missing."
    });
  }

  if (!hasAny(text, ["audience", "criteria", "constraints", "requirements", "success"])) {
    risks.push({
      label: "Implicit success criteria",
      severity: "Low",
      reason: "The model has to infer what a good answer means."
    });
  }

  lens.risks.forEach(([label, severity, reason]) => {
    if (!risks.some((risk) => risk.label === label)) risks.push({ label, severity, reason });
  });

  return risks;
}

function buildDialectRecommendations(
  profile: SurfaceProfile,
  detectedModules: PromptModule[],
  missingModules: MissingModule[],
  inputType: InputType,
  workbenchMode: WorkbenchMode
) {
  const recommendations: Recommendation[] = [];
  const lens = inputTypeProfiles[inputType];

  recommendations.push({
    label: `${profile.name}: preferred prompt style`,
    detail: profile.preferredPromptStyle.join(", ")
  });

  recommendations.push({
    label: `${profile.name}: translation advice`,
    detail: profile.translationAdvice.join(" ")
  });

  recommendations.push({
    label: `${profile.name}: lean into strengths`,
    detail: profile.strengths.join(", ")
  });

  if (missingModules.some((module) => module.label === "Grounding" || module.label === "Source Verification")) {
    recommendations.push({
      label: "Reliability shift",
      detail: "Change the prompt from asking for a convincing answer to asking for evidence evaluation, source quality, and explicit unsupported findings."
    });
  }

  if (detectedModules.some((module) => module.id === "outcome-first")) {
    recommendations.push({
      label: "Completion pressure",
      detail: "Outcome-first prompts should include constraints, audience, format, and abstention rules so the model does not optimize only for polish."
    });
  }

  if (lens.missing.length > 0) {
    recommendations.push({
      label: "Input lens priorities",
      detail: `For this input type, prioritize ${lens.missing.map(([label]) => label.toLowerCase()).join(", ")}.`
    });
  }

  recommendations.push({
    label: "Workbench mode focus",
    detail: buildModeAdvice(workbenchMode)
  });

  return recommendations;
}

function buildImprovedPrompt(
  prompt: string,
  profile: SurfaceProfile,
  detectedModules: PromptModule[],
  missingModules: MissingModule[],
  inputType: InputType
) {
  const needsGrounding = missingModules.some((module) => module.label === "Grounding" || module.label === "Source Verification");
  const needsFormat = missingModules.some((module) => module.label === "Output Format");
  const isCodingSurface = profile.category === "coding-agent" || inputType === "coding" || inputType === "debugging";
  const lens = inputTypeProfiles[inputType];
  const sections: string[] = [`# Goal\n${prompt.trim()}`];

  if (isCodingSurface) {
    sections.push("# Scope\n- Work only on the files or code paths needed for this request.\n- Preserve existing behavior unless explicitly changed.");
    sections.push("# Verification\n- State what you changed.\n- Include the test, command, or check that would verify the result.");
  } else {
    sections.push("# Context\nUse the user's prompt as the source of intent. Do not add new goals.");
  }

  if (needsGrounding) {
    sections.push(
      "# Grounding Rules\n- Determine whether enough evidence exists before making strong claims.\n- Separate supported facts, inferences, and unknowns.\n- If evidence is weak, missing, or outside available context, say so clearly.\n- Do not fabricate citations, studies, sources, or statistics."
    );
  }

  sections.push("# Constraints\n- Preserve the original intent and task scope.\n- Do not silently broaden or narrow the request.\n- Make assumptions explicit before relying on them.");

  if (needsFormat) sections.push("# Output Format\nReturn the answer in clear sections with concise bullets where useful.");

  lens.draftSections.forEach(([heading, body]) => sections.push(`${heading}\n${body}`));

  sections.push(`# Target Surface Notes\nShape the prompt for ${profile.name}. Preferred style: ${profile.preferredPromptStyle.join(", ")}.`);

  if (detectedModules.some((module) => module.id === "reflection-critique")) {
    sections.push("# Analysis Standard\nSeparate observations from recommendations. Do not force problems if none are present.");
  }

  return sections.join("\n\n");
}

function buildTranslatedPrompt(prompt: string, profile: SurfaceProfile, improvedPrompt: string) {
  return `# Target Surface\n${profile.name} (${profile.category})\n\n# Preferred Style\n${profile.preferredPromptStyle.map((item) => `- ${item}`).join("\n")}\n\n# Surface Translation Rules\n${profile.translationAdvice.map((item) => `- ${item}`).join("\n")}\n\n${improvedPrompt}`;
}

function buildDebugNotes(analysis: Pick<PromptAnalysis, "risks">, profile: SurfaceProfile) {
  const notes: Recommendation[] = analysis.risks.map((risk) => ({
    label: risk.label,
    detail: `${risk.reason} Fix by adding the missing module or boundary before asking for final output.`
  }));

  profile.commonFailureModes.forEach((failureMode) => {
    notes.push({ label: `${profile.name} failure mode`, detail: failureMode });
  });

  return notes;
}

function buildTemplatePrompt(prompt: string, profile: SurfaceProfile, inputType: InputType) {
  const lens = inputTypeProfiles[inputType];
  const sections = [
    "# Goal\n[State the exact outcome]",
    "# Source Prompt\n[Paste or summarize the original prompt]",
    "# Context\n[Add only context the model needs]",
    "# Constraints\n- Preserve: [must preserve]\n- Avoid: [must avoid]\n- Do not infer: [unknowns]",
    "# Output Format\n[Describe the response shape]"
  ];

  lens.draftSections.forEach(([heading, body]) => sections.push(`${heading}\n${body}`));
  sections.push(`# Target Surface\n${profile.name}: ${profile.translationAdvice.join(" ")}`);
  sections.push(`# Filled Starting Point\n${prompt.trim()}`);

  return sections.join("\n\n");
}

function calculateRiskScore(risks: RiskItem[], missingModules: MissingModule[]): RiskSeverity {
  if (risks.some((risk) => risk.severity === "High") || missingModules.length >= 5) return "High";
  if (risks.some((risk) => risk.severity === "Medium") || missingModules.length >= 3) return "Medium";
  return "Low";
}

function buildModeAdvice(workbenchMode: WorkbenchMode) {
  if (workbenchMode === "improve") {
    return "Prioritize a stronger prompt draft with clearer task, desired outcome, constraints, context, and output format.";
  }

  if (workbenchMode === "translate") {
    return "Prioritize target-surface dialect: reshape the same intent for the selected model or interface without adding new goals.";
  }

  if (workbenchMode === "debug") {
    return "Prioritize likely failure causes: ambiguity, missing evidence, overbroad scope, completion pressure, and concrete fixes.";
  }

  if (workbenchMode === "template") {
    return "Prioritize reusable structure: convert the prompt into slots for task, context, success criteria, output format, and verification.";
  }

  return "Prioritize diagnosis: identify what behavior the prompt rewards, which modules are present, which are missing, and where it may fail.";
}

function buildSurfaceAdvice(profile: SurfaceProfile, inputType: InputType, workbenchMode: WorkbenchMode) {
  const lens = inputTypeProfiles[inputType];
  return [
    `${profile.name} works best with: ${profile.preferredPromptStyle.join(", ")}.`,
    `Lean into ${profile.name}'s strengths: ${profile.strengths.join(", ")}.`,
    ...profile.translationAdvice,
    `For ${lens.name} input, prioritize: ${lens.priorities.join(", ")}.`,
    buildModeAdvice(workbenchMode)
  ];
}

function shapeModeOutput(baseAnalysis: Omit<PromptAnalysis, "mode" | "translatedPrompt" | "templatePrompt" | "debugNotes" | "primaryDraft">, mode: WorkbenchMode, profile: SurfaceProfile, inputType: InputType, prompt: string): PromptAnalysis {
  const translatedPrompt = buildTranslatedPrompt(prompt, profile, baseAnalysis.improvedPrompt);
  const templatePrompt = buildTemplatePrompt(prompt, profile, inputType);
  const debugNotes = buildDebugNotes(baseAnalysis, profile);

  return {
    ...baseAnalysis,
    mode,
    translatedPrompt,
    templatePrompt,
    debugNotes,
    primaryDraft: mode === "translate" ? translatedPrompt : mode === "template" ? templatePrompt : baseAnalysis.improvedPrompt
  };
}

export function analyzePrompt(
  prompt: string,
  inputType: InputType,
  targetSurface: TargetSurface,
  workbenchMode: WorkbenchMode
): PromptAnalysis {
  const trimmedPrompt = prompt.trim();

  const profile = getSurfaceProfile(targetSurface);
  const detectedModules = detectModules(trimmedPrompt);
  const hiddenAssumptions = detectHiddenAssumptions(trimmedPrompt, inputType);
  const missingModules = detectMissingModules(trimmedPrompt, detectedModules, inputType);
  const risks = detectRisks(trimmedPrompt, inputType);
  const riskScore = calculateRiskScore(risks, missingModules);
  const surfaceAdvice = buildSurfaceAdvice(profile, inputType, workbenchMode);
  const dialectRecommendations = buildDialectRecommendations(profile, detectedModules, missingModules, inputType, workbenchMode);
  const improvedPrompt = buildImprovedPrompt(trimmedPrompt, profile, detectedModules, missingModules, inputType);
  const failureModes: FailureMode[] = profile.commonFailureModes.map((failureMode) => ({
    label: profile.name,
    reason: failureMode
  }));

  return shapeModeOutput(
    {
      detectedModules,
      hiddenAssumptions,
      missingModules,
      risks,
      riskScore,
      surfaceAdvice,
      failureModes,
      dialectRecommendations,
      improvedPrompt
    },
    workbenchMode,
    profile,
    inputType,
    trimmedPrompt
  );
}
