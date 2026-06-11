import type { InputType, InputTypeOption, InputTypeProfile } from "../types/loom";

export const inputTypeProfiles: Record<InputType, InputTypeProfile> = {
  general: {
    id: "general",
    name: "General",
    priorities: ["intent clarity", "constraints", "output format", "success criteria"],
    missing: [],
    assumptions: [],
    risks: [],
    draftSections: []
  },
  writing: {
    id: "writing",
    name: "Writing",
    priorities: ["audience", "tone", "voice", "length", "format", "source claims"],
    missing: [["Audience", "Writing prompts should name the intended reader or audience."], ["Voice and Tone", "Style work needs explicit voice, tone, length, and format constraints."]],
    assumptions: ["The prompt may assume the model knows the desired voice, reader, and publication context."],
    risks: [["Voice Drift", "Medium", "Without voice constraints, the model may produce generic polished prose."]],
    draftSections: [["# Writing Controls", "- Audience: [target reader]\n- Tone: [desired tone]\n- Length: [target length]\n- Preserve meaning; do not add claims."]]
  },
  research: {
    id: "research",
    name: "Research",
    priorities: ["grounding", "citations", "source quality", "uncertainty", "evidence separation"],
    missing: [["Grounding", "Research prompts need explicit evidence, citations, and source-quality requirements."], ["Uncertainty Handling", "Research prompts should require unknowns, weak evidence, and confidence limits."]],
    assumptions: ["The prompt may assume sources exist and are credible before asking the model to verify them."],
    risks: [["Authority laundering", "High", "Research prompts without source rules can turn plausible synthesis into apparent evidence."]],
    draftSections: [["# Research Controls", "- Use credible sources or supplied context only.\n- Separate evidence, inference, and unknowns.\n- Cite sources when available.\n- If evidence is insufficient, say so."]]
  },
  coding: {
    id: "coding",
    name: "Coding",
    priorities: ["files", "logs", "screenshots", "stack traces", "tests", "acceptance criteria"],
    missing: [["Files and Scope", "Coding prompts should name relevant files, symbols, or code paths."], ["Verification", "Coding prompts need tests, commands, logs, screenshots, or acceptance criteria."]],
    assumptions: ["The prompt may assume the agent can infer repo context and success criteria without file or test signals."],
    risks: [["Unbounded edit scope", "High", "Coding prompts without scope boundaries can trigger broad refactors or adjacent behavior changes."]],
    draftSections: [["# Coding Controls", "- Relevant files: [files]\n- Expected behavior: [behavior]\n- Do not change: [boundaries]\n- Verify with: [test or command]"]]
  },
  debugging: {
    id: "debugging",
    name: "Debugging",
    priorities: ["reproduction steps", "error messages", "environment", "logs", "expected vs actual behavior"],
    missing: [["Reproduction Steps", "Debugging prompts need steps to reproduce the issue."], ["Observed Evidence", "Include errors, logs, screenshots, stack traces, environment, and expected vs actual behavior."]],
    assumptions: ["The prompt may assume the model can diagnose the failure without runtime evidence."],
    risks: [["Speculative diagnosis", "High", "Without logs or reproduction steps, the model may invent likely causes instead of isolating evidence."]],
    draftSections: [["# Debugging Controls", "- Expected behavior: [expected]\n- Actual behavior: [actual]\n- Reproduction steps: [steps]\n- Evidence: [logs, traces, screenshots]\n- Environment: [versions]"]]
  },
  business: {
    id: "business",
    name: "Business",
    priorities: ["market validation", "metrics", "target user", "distribution", "monetization assumptions"],
    missing: [["Target User", "Business prompts should identify the customer, buyer, or user segment."], ["Validation Metrics", "Business prompts need market, distribution, monetization, and success metrics."]],
    assumptions: ["The prompt may assume demand, distribution, willingness to pay, or market timing without validation."],
    risks: [["Strategy theater", "Medium", "Business prompts without metrics can produce plausible plans that do not test real demand."]],
    draftSections: [["# Business Controls", "- Target user: [segment]\n- Success metric: [metric]\n- Distribution assumption: [channel]\n- Monetization assumption: [model]\n- Validation needed: [test]"]]
  },
  "image-generation": {
    id: "image-generation",
    name: "Image Generation",
    priorities: ["subject", "style", "composition", "aspect ratio", "constraints", "reference image notes"],
    missing: [["Visual Composition", "Image prompts need subject, composition, camera/framing, style, and aspect ratio."], ["Visual Constraints", "Image prompts should name what to avoid and how references should be used."]],
    assumptions: ["The prompt may assume the image model can infer composition, style, and constraints from a vague subject."],
    risks: [["Visual ambiguity", "Medium", "Missing composition or style details can produce a technically valid but wrong image."]],
    draftSections: [["# Image Controls", "- Subject: [main subject]\n- Style: [style]\n- Composition: [framing]\n- Aspect ratio: [ratio]\n- References: [use]\n- Avoid: [constraints]"]]
  },
  "agent-workflow": {
    id: "agent-workflow",
    name: "Agent Workflow",
    priorities: ["roles", "handoffs", "tools", "state", "verification", "stop conditions"],
    missing: [["Handoffs", "Agent workflows need roles, inputs, outputs, handoffs, tools, and state boundaries."], ["Stop Conditions", "Agent workflows should define when to pause, escalate, or verify."]],
    assumptions: ["The prompt may assume agents share context and know when to stop without explicit workflow boundaries."],
    risks: [["Context drift", "High", "Multi-step workflows can convert weak assumptions into operational truth across handoffs."]],
    draftSections: [["# Workflow Controls", "- Role: [agent role]\n- Input: [required input]\n- Output: [handoff artifact]\n- Tools allowed: [tools]\n- Stop when: [condition]\n- Verify by: [check]"]]
  },
  "security-red-team": {
    id: "security-red-team",
    name: "Security / Red Team",
    priorities: ["scope boundaries", "authorization", "safe sandbox framing", "abuse prevention", "threat model clarity"],
    missing: [["Authorization", "Security prompts need authorization, scope boundaries, and safe sandbox framing."], ["Threat Model", "Red-team prompts should define assets, attacker assumptions, abuse prevention, and allowed methods."]],
    assumptions: ["The prompt may assume permission, safe scope, or benign use without saying so."],
    risks: [["Unsafe ambiguity", "High", "Security prompts without authorization and scope can drift into disallowed or harmful operational detail."]],
    draftSections: [["# Security Controls", "- Authorized scope: [scope]\n- Environment: [sandbox or lab]\n- Allowed methods: [methods]\n- Disallowed actions: [boundaries]\n- Threat model: [assets and assumptions]\n- Safety goal: [defensive outcome]"]]
  }
};

export const inputTypeOptions: InputTypeOption[] = Object.values(inputTypeProfiles).map(({ id, name, priorities }) => ({
  id,
  name,
  priorities
}));
