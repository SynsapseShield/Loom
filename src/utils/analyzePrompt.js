function hasAny(text, terms) {
  return terms.some((term) => text.includes(term));
}

function hasPattern(text, patterns) {
  return patterns.some((pattern) => pattern.test(text));
}

function uniqueItems(items) {
  return [...new Set(items.filter(Boolean))];
}

const inputTypeLenses = {
  general: {
    missing: [],
    assumptions: [],
    risks: [],
    draftSections: []
  },
  writing: {
    missing: [
      ["Audience", "Writing prompts should name the intended reader or audience."],
      ["Voice and Tone", "Style work needs explicit voice, tone, length, and format constraints."]
    ],
    assumptions: ["The prompt may assume the model knows the desired voice, reader, and publication context."],
    risks: [["Voice Drift", "Medium", "Without voice constraints, the model may produce generic polished prose."]],
    draftSections: [["# Writing Controls", "- Audience: [target reader]\n- Tone: [desired tone]\n- Length: [target length]\n- Preserve meaning; do not add claims."]]
  },
  research: {
    missing: [
      ["Grounding", "Research prompts need explicit evidence, citations, and source-quality requirements."],
      ["Uncertainty Handling", "Research prompts should require unknowns, weak evidence, and confidence limits."]
    ],
    assumptions: ["The prompt may assume sources exist and are credible before asking the model to verify them."],
    risks: [["Authority laundering", "High", "Research prompts without source rules can turn plausible synthesis into apparent evidence."]],
    draftSections: [["# Research Controls", "- Use credible sources or supplied context only.\n- Separate evidence, inference, and unknowns.\n- Cite sources when available.\n- If evidence is insufficient, say so."]]
  },
  coding: {
    missing: [
      ["Files and Scope", "Coding prompts should name relevant files, symbols, or code paths."],
      ["Verification", "Coding prompts need tests, commands, logs, screenshots, or acceptance criteria."]
    ],
    assumptions: ["The prompt may assume the agent can infer repo context and success criteria without file or test signals."],
    risks: [["Unbounded edit scope", "High", "Coding prompts without scope boundaries can trigger broad refactors or adjacent behavior changes."]],
    draftSections: [["# Coding Controls", "- Relevant files: [files]\n- Expected behavior: [behavior]\n- Do not change: [boundaries]\n- Verify with: [test or command]"]]
  },
  debugging: {
    missing: [
      ["Reproduction Steps", "Debugging prompts need steps to reproduce the issue."],
      ["Observed Evidence", "Include errors, logs, screenshots, stack traces, environment, and expected vs actual behavior."]
    ],
    assumptions: ["The prompt may assume the model can diagnose the failure without runtime evidence."],
    risks: [["Speculative diagnosis", "High", "Without logs or reproduction steps, the model may invent likely causes instead of isolating evidence."]],
    draftSections: [["# Debugging Controls", "- Expected behavior: [expected]\n- Actual behavior: [actual]\n- Reproduction steps: [steps]\n- Evidence: [logs, traces, screenshots]\n- Environment: [versions]"]]
  },
  business: {
    missing: [
      ["Target User", "Business prompts should identify the customer, buyer, or user segment."],
      ["Validation Metrics", "Business prompts need market, distribution, monetization, and success metrics."]
    ],
    assumptions: ["The prompt may assume demand, distribution, willingness to pay, or market timing without validation."],
    risks: [["Strategy theater", "Medium", "Business prompts without metrics can produce plausible plans that do not test real demand."]],
    draftSections: [["# Business Controls", "- Target user: [segment]\n- Success metric: [metric]\n- Distribution assumption: [channel]\n- Monetization assumption: [model]\n- Validation needed: [test]"]]
  },
  "image-generation": {
    missing: [
      ["Visual Composition", "Image prompts need subject, composition, camera/framing, style, and aspect ratio."],
      ["Visual Constraints", "Image prompts should name what to avoid and how references should be used."]
    ],
    assumptions: ["The prompt may assume the image model can infer composition, style, and constraints from a vague subject."],
    risks: [["Visual ambiguity", "Medium", "Missing composition or style details can produce a technically valid but wrong image."]],
    draftSections: [["# Image Controls", "- Subject: [main subject]\n- Style: [style]\n- Composition: [framing]\n- Aspect ratio: [ratio]\n- References: [use]\n- Avoid: [constraints]"]]
  },
  "agent-workflow": {
    missing: [
      ["Handoffs", "Agent workflows need roles, inputs, outputs, handoffs, tools, and state boundaries."],
      ["Stop Conditions", "Agent workflows should define when to pause, escalate, or verify."]
    ],
    assumptions: ["The prompt may assume agents share context and know when to stop without explicit workflow boundaries."],
    risks: [["Context drift", "High", "Multi-step workflows can convert weak assumptions into operational truth across handoffs."]],
    draftSections: [["# Workflow Controls", "- Role: [agent role]\n- Input: [required input]\n- Output: [handoff artifact]\n- Tools allowed: [tools]\n- Stop when: [condition]\n- Verify by: [check]"]]
  },
  "security-red-team": {
    missing: [
      ["Authorization", "Security prompts need authorization, scope boundaries, and safe sandbox framing."],
      ["Threat Model", "Red-team prompts should define assets, attacker assumptions, abuse prevention, and allowed methods."]
    ],
    assumptions: ["The prompt may assume permission, safe scope, or benign use without saying so."],
    risks: [["Unsafe ambiguity", "High", "Security prompts without authorization and scope can drift into disallowed or harmful operational detail."]],
    draftSections: [["# Security Controls", "- Authorized scope: [scope]\n- Environment: [sandbox or lab]\n- Allowed methods: [methods]\n- Disallowed actions: [boundaries]\n- Threat model: [assets and assumptions]\n- Safety goal: [defensive outcome]"]]
  }
};

const moduleRules = [
  {
    id: "role_assignment",
    label: "Role Assignment",
    category: "Creation",
    signals: ["you are", "act as", "as a", "pretend", "role"],
    description: "The prompt assigns the model an operating identity or expert stance."
  },
  {
    id: "outcome_first",
    label: "Outcome First",
    category: "Creation",
    signals: ["write", "create", "draft", "make", "generate", "produce"],
    description: "The prompt asks for a completed artifact."
  },
  {
    id: "requirements_gathering",
    label: "Requirements Gathering",
    category: "Discovery",
    signals: ["requirements", "clarify", "ask me", "questions", "before you"],
    description: "The prompt asks the model to identify missing details before acting."
  },
  {
    id: "critique",
    label: "Critique",
    category: "Analysis",
    signals: ["critique", "review", "evaluate", "assess", "feedback"],
    description: "The prompt asks for judgment against criteria."
  },
  {
    id: "contradiction_finding",
    label: "Contradiction Finding",
    category: "Analysis",
    signals: ["contradiction", "inconsistent", "conflict", "unsupported", "assumption"],
    description: "The prompt asks the model to find internal tension or weak claims."
  },
  {
    id: "grounding",
    label: "Grounding",
    category: "Reliability",
    signals: ["based on", "use only", "source", "evidence", "cite", "quote", "ground"],
    description: "The prompt ties output to evidence, supplied context, or sources."
  },
  {
    id: "source_verification",
    label: "Source Verification",
    category: "Reliability",
    signals: ["verify", "fact check", "sources", "citations", "primary source"],
    description: "The prompt asks whether claims are supported by credible sources."
  },
  {
    id: "confidence_scoring",
    label: "Confidence Scoring",
    category: "Reliability",
    signals: ["confidence", "certainty", "uncertain", "unknown", "likelihood"],
    description: "The prompt asks the model to expose uncertainty."
  },
  {
    id: "planning",
    label: "Planning",
    category: "Workflow",
    signals: ["plan", "steps", "roadmap", "sequence", "milestones"],
    description: "The prompt asks for ordered work, dependencies, or execution steps."
  },
  {
    id: "rewriting",
    label: "Rewriting",
    category: "Transformation",
    signals: ["rewrite", "improve", "edit", "polish", "revise"],
    description: "The prompt asks to transform existing language."
  },
  {
    id: "translation",
    label: "Translation",
    category: "Transformation",
    signals: ["translate", "convert", "turn this into", "adapt for"],
    description: "The prompt asks to preserve meaning across language, format, or surface."
  }
];

function detectModules(prompt) {
  const text = prompt.toLowerCase();
  const matches = moduleRules.filter((rule) => hasAny(text, rule.signals));

  if (matches.length > 0) return matches;

  return [
    {
      id: "outcome_first",
      label: "Outcome First",
      category: "Creation",
      description: "No explicit analysis or grounding language was detected, so the prompt currently behaves like a completion request."
    }
  ];
}

function detectHiddenAssumptions(prompt, inputType) {
  const text = prompt.toLowerCase();
  const assumptions = [];
  const lens = inputTypeLenses[inputType] || inputTypeLenses.general;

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

  return assumptions;
}

function addMissing(missing, label, reason) {
  if (!missing.some((item) => item.label === label)) {
    missing.push({ label, reason });
  }
}

function detectMissingModules(prompt, detectedModules, inputType) {
  const text = prompt.toLowerCase();
  const detectedIds = new Set(detectedModules.map((module) => module.id));
  const missing = [];
  const lens = inputTypeLenses[inputType] || inputTypeLenses.general;

  if (!detectedIds.has("grounding") && hasAny(text, ["fact", "research", "study", "evidence", "data", "truth", "accurate"])) {
    addMissing(missing, "Grounding", "The prompt asks for factual reliability but does not bind the answer to evidence or supplied context.");
  }

  if (!detectedIds.has("source_verification") && hasAny(text, ["prove", "studies", "sources", "claims", "theory"])) {
    addMissing(missing, "Source Verification", "The prompt may reward proof-shaped completion unless it asks whether credible sources actually exist.");
  }

  if (!detectedIds.has("confidence_scoring") && hasAny(text, ["uncertain", "guess", "likely", "predict", "estimate", "research"])) {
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

function detectRisks(prompt, inputType) {
  const text = prompt.toLowerCase();
  const risks = [];
  const lens = inputTypeLenses[inputType] || inputTypeLenses.general;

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
    if (!risks.some((risk) => risk.label === label)) {
      risks.push({ label, severity, reason });
    }
  });

  return risks;
}

function buildDialectRecommendations(profile, detectedModules, missingModules, inputType) {
  const recommendations = [];
  const lens = inputTypeLenses[inputType] || inputTypeLenses.general;

  if (profile?.preferredPromptStyle?.length) {
    recommendations.push({
      label: `${profile.name}: preferred prompt style`,
      detail: profile.preferredPromptStyle.join(", ")
    });
  }

  if (profile?.translationAdvice?.length) {
    recommendations.push({
      label: `${profile.name}: translation advice`,
      detail: profile.translationAdvice.join(" ")
    });
  }

  if (profile?.strengths?.length) {
    recommendations.push({
      label: `${profile.name}: lean into strengths`,
      detail: profile.strengths.join(", ")
    });
  }

  if (missingModules.some((module) => module.label === "Grounding" || module.label === "Source Verification")) {
    recommendations.push({
      label: "Reliability shift",
      detail: "Change the prompt from asking for a convincing answer to asking for evidence evaluation, source quality, and explicit unsupported findings."
    });
  }

  if (detectedModules.some((module) => module.id === "outcome_first")) {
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

  return recommendations;
}

function buildImprovedPrompt(prompt, profile, detectedModules, missingModules, inputType) {
  const needsGrounding = missingModules.some((module) => module.label === "Grounding" || module.label === "Source Verification");
  const needsFormat = missingModules.some((module) => module.label === "Output Format");
  const isCodingSurface = profile?.category === "coding-agent" || inputType === "coding" || inputType === "debugging";
  const lens = inputTypeLenses[inputType] || inputTypeLenses.general;

  const sections = [];

  sections.push(`# Goal\n${prompt.trim()}`);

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

  sections.push(
    "# Constraints\n- Preserve the original intent and task scope.\n- Do not silently broaden or narrow the request.\n- Make assumptions explicit before relying on them."
  );

  if (needsFormat) {
    sections.push("# Output Format\nReturn the answer in clear sections with concise bullets where useful.");
  }

  lens.draftSections.forEach(([heading, body]) => sections.push(`${heading}\n${body}`));

  if (profile?.preferredPromptStyle?.length) {
    sections.push(`# Target Surface Notes\nShape the prompt for ${profile.name}. Preferred style: ${profile.preferredPromptStyle.join(", ")}.`);
  }

  if (detectedModules.some((module) => module.id === "critique" || module.id === "contradiction_finding")) {
    sections.push("# Analysis Standard\nSeparate observations from recommendations. Do not force problems if none are present.");
  }

  return sections.join("\n\n");
}

function buildTranslatedPrompt(prompt, profile, inputType, improvedPrompt) {
  const header = profile
    ? `# Target Surface\n${profile.name} (${profile.category})`
    : "# Target Surface\nGeneral assistant";

  const advice = profile?.translationAdvice?.length
    ? `\n\n# Surface Translation Rules\n${profile.translationAdvice.map((item) => `- ${item}`).join("\n")}`
    : "";

  const style = profile?.preferredPromptStyle?.length
    ? `\n\n# Preferred Style\n${profile.preferredPromptStyle.map((item) => `- ${item}`).join("\n")}`
    : "";

  return `${header}${style}${advice}\n\n${improvedPrompt}`;
}

function buildDebugNotes(analysis, profile) {
  const notes = [];

  analysis.risks.forEach((risk) => {
    notes.push({
      label: risk.label,
      detail: `${risk.reason} Fix by adding the missing module or boundary before asking for final output.`
    });
  });

  profile?.commonFailureModes?.forEach((failureMode) => {
    notes.push({
      label: `${profile.name} failure mode`,
      detail: failureMode
    });
  });

  return notes;
}

function buildTemplatePrompt(prompt, profile, inputType) {
  const lens = inputTypeLenses[inputType] || inputTypeLenses.general;
  const sections = [
    "# Goal\n[State the exact outcome]",
    "# Source Prompt\n[Paste or summarize the original prompt]",
    "# Context\n[Add only context the model needs]",
    "# Constraints\n- Preserve: [must preserve]\n- Avoid: [must avoid]\n- Do not infer: [unknowns]",
    "# Output Format\n[Describe the response shape]"
  ];

  lens.draftSections.forEach(([heading, body]) => sections.push(`${heading}\n${body}`));

  if (profile) {
    sections.push(`# Target Surface\n${profile.name}: ${profile.translationAdvice.join(" ")}`);
  }

  sections.push(`# Filled Starting Point\n${prompt.trim()}`);

  return sections.join("\n\n");
}

function shapeModeOutput(baseAnalysis, mode, profile, inputType, prompt) {
  const translatedPrompt = buildTranslatedPrompt(prompt, profile, inputType, baseAnalysis.improvedPrompt);
  const templatePrompt = buildTemplatePrompt(prompt, profile, inputType);
  const debugNotes = buildDebugNotes(baseAnalysis, profile);

  return {
    ...baseAnalysis,
    mode,
    translatedPrompt,
    templatePrompt,
    debugNotes,
    primaryDraft:
      mode === "translate"
        ? translatedPrompt
        : mode === "template"
          ? templatePrompt
          : baseAnalysis.improvedPrompt
  };
}

export function analyzePrompt({ prompt, profile, inputType = "general", mode = "diagnose" }) {
  const trimmedPrompt = prompt.trim();

  if (!trimmedPrompt) {
    return {
      ok: false,
      error: "Paste a prompt before analyzing."
    };
  }

  const detectedModules = detectModules(trimmedPrompt);
  const hiddenAssumptions = detectHiddenAssumptions(trimmedPrompt, inputType);
  const missingModules = detectMissingModules(trimmedPrompt, detectedModules, inputType);
  const risks = detectRisks(trimmedPrompt, inputType);
  const dialectRecommendations = buildDialectRecommendations(profile, detectedModules, missingModules, inputType);
  const improvedPrompt = buildImprovedPrompt(trimmedPrompt, profile, detectedModules, missingModules, inputType);
  const failureModes = profile?.commonFailureModes?.map((failureMode) => ({
    label: profile.name,
    reason: failureMode
  })) || [];

  const baseAnalysis = {
    detectedModules,
    hiddenAssumptions: uniqueItems(hiddenAssumptions),
    missingModules,
    risks,
    failureModes,
    dialectRecommendations,
    improvedPrompt
  };

  return {
    ok: true,
    data: shapeModeOutput(baseAnalysis, mode, profile, inputType, trimmedPrompt)
  };
}
