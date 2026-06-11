export type InputType =
  | "general"
  | "writing"
  | "research"
  | "coding"
  | "debugging"
  | "business"
  | "image-generation"
  | "agent-workflow"
  | "security-red-team";

export type WorkbenchMode =
  | "diagnose"
  | "improve"
  | "translate"
  | "debug"
  | "template";

export type TargetSurface =
  | "claude-chat"
  | "claude-api"
  | "gpt-chat"
  | "gpt-api"
  | "gemini"
  | "grok"
  | "cursor"
  | "codex"
  | "local-llama";

export type InputTypeOption = {
  id: InputType;
  name: string;
  priorities: string[];
};

export type SurfaceCategory = "chat" | "api" | "coding-agent" | "local-model";

export type SurfaceProfile = {
  id: TargetSurface;
  name: string;
  category: SurfaceCategory;
  strengths: string[];
  preferredPromptStyle: string[];
  commonFailureModes: string[];
  translationAdvice: string[];
};

export type WorkbenchModeOption = {
  id: WorkbenchMode;
  name: string;
  description: string;
};

export type PromptModule = {
  id: string;
  name: string;
  category: "Discovery" | "Creation" | "Analysis" | "Reliability" | "Workflow" | "Transformation";
  description: string;
  signals: string[];
};

export type MissingModule = {
  label: string;
  reason: string;
};

export type RiskSeverity = "Low" | "Medium" | "High";

export type RiskItem = {
  label: string;
  severity: RiskSeverity;
  reason: string;
};

export type Recommendation = {
  label: string;
  detail: string;
};

export type FailureMode = {
  label: string;
  reason: string;
};

export type InputTypeProfile = {
  id: InputType;
  name: string;
  priorities: string[];
  missing: Array<[string, string]>;
  assumptions: string[];
  risks: Array<[string, RiskSeverity, string]>;
  draftSections: Array<[string, string]>;
};

export type PromptAnalysis = {
  detectedModules: PromptModule[];
  hiddenAssumptions: string[];
  missingModules: MissingModule[];
  risks: RiskItem[];
  riskScore: RiskSeverity;
  surfaceAdvice: string[];
  failureModes: FailureMode[];
  dialectRecommendations: Recommendation[];
  improvedPrompt: string;
  translatedPrompt: string;
  templatePrompt: string;
  debugNotes: Recommendation[];
  primaryDraft: string;
  mode: WorkbenchMode;
};

export type AnalyzePromptInput = {
  prompt: string;
  inputType: InputType;
  targetSurface: TargetSurface;
  workbenchMode: WorkbenchMode;
};

export type ModeOutputSection =
  | {
      kind: "modules";
      title: string;
      eyebrow: string;
      items: PromptModule[];
    }
  | {
      kind: "text-list";
      title: string;
      eyebrow: string;
      items: string[];
    }
  | {
      kind: "missing";
      title: string;
      eyebrow: string;
      items: MissingModule[];
    }
  | {
      kind: "risks";
      title: string;
      eyebrow: string;
      items: RiskItem[];
    }
  | {
      kind: "failures";
      title: string;
      eyebrow: string;
      items: FailureMode[];
    }
  | {
      kind: "recommendations";
      title: string;
      eyebrow: string;
      items: Recommendation[];
    }
  | {
      kind: "mode-output";
      title: string;
      eyebrow: string;
      body: string;
      copyText?: string;
    }
  | {
      kind: "draft";
      title: string;
      eyebrow: string;
      draft: string;
    };

export type ModeOutput = {
  mode: WorkbenchMode;
  layout: "balanced" | "draft";
  sections: ModeOutputSection[];
  copyText?: string;
};

export type ControlPanelProps = {
  inputTypes: InputTypeOption[];
  surfaceProfiles: SurfaceProfile[];
  workbenchModes: WorkbenchModeOption[];
  inputType: InputType;
  targetSurface: TargetSurface;
  workbenchMode: WorkbenchMode;
  activeLensText: string;
  copyState: string;
  onInputTypeChange: (value: InputType) => void;
  onTargetSurfaceChange: (value: TargetSurface) => void;
  onWorkbenchModeChange: (value: WorkbenchMode) => void;
};
