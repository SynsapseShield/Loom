import type { PromptModule } from "../types/loom";

export const promptModules: PromptModule[] = [
  {
    id: "outcome-first",
    name: "Outcome First",
    category: "Creation",
    description: "The prompt asks the model to optimize for a finished result or deliverable.",
    signals: ["goal", "outcome", "result", "successful", "build me", "create a plan", "deliver", "write", "create", "draft", "generate"]
  },
  {
    id: "role-assignment",
    name: "Role Assignment",
    category: "Creation",
    description: "The prompt assigns the model an operating identity, expertise frame, or advisory role.",
    signals: ["act as", "you are", "as a", "expert", "advisor", "consultant"]
  },
  {
    id: "planning",
    name: "Planning",
    category: "Workflow",
    description: "The prompt asks for ordered work, phases, strategy, or sequencing.",
    signals: ["roadmap", "step by step", "plan", "phases", "strategy", "timeline"]
  },
  {
    id: "socratic-discovery",
    name: "Socratic Discovery",
    category: "Discovery",
    description: "The prompt asks the model to gather information through guided questions before answering.",
    signals: ["ask me questions", "interview me", "one question at a time", "clarify"]
  },
  {
    id: "few-shot-example-pattern",
    name: "Few-Shot / Example Pattern",
    category: "Creation",
    description: "The prompt gives or requests examples to define expected structure or style.",
    signals: ["example", "sample", "based on this format", "use this as a template"]
  },
  {
    id: "grounding",
    name: "Grounding",
    category: "Reliability",
    description: "The prompt ties output to evidence, supplied context, sources, or verification.",
    signals: ["cite", "sources", "evidence", "verify", "use only", "provided context", "based on", "quote"]
  },
  {
    id: "reflection-critique",
    name: "Reflection / Critique",
    category: "Analysis",
    description: "The prompt asks the model to inspect, evaluate, improve, or find flaws.",
    signals: ["review", "critique", "improve", "find flaws", "evaluate", "assess", "feedback"]
  },
  {
    id: "transformation",
    name: "Transformation",
    category: "Transformation",
    description: "The prompt asks the model to convert content into another form while preserving intent.",
    signals: ["rewrite", "translate", "convert", "summarize", "reformat", "edit", "polish"]
  },
  {
    id: "tool-context-engineering",
    name: "Tool / Context Engineering",
    category: "Workflow",
    description: "The prompt includes operational context the model needs for tool, code, or debugging work.",
    signals: ["screenshot", "logs", "files", "error message", "stack trace", "repo", "test"]
  }
];

export const defaultPromptModule: PromptModule = {
  id: "outcome-first",
  name: "Outcome First",
  category: "Creation",
  description: "No explicit analysis or grounding language was detected, so the prompt currently behaves like a completion request.",
  signals: []
};
