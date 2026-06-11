import type { WorkbenchModeOption } from "../types/loom";

export const workbenchModeOptions: WorkbenchModeOption[] = [
  {
    id: "diagnose",
    name: "Diagnose",
    description: "Map modules, assumptions, missing pieces, risks, and failure modes."
  },
  {
    id: "improve",
    name: "Improve",
    description: "Generate a stronger version of the prompt."
  },
  {
    id: "translate",
    name: "Translate",
    description: "Rewrite the prompt for the selected target surface."
  },
  {
    id: "debug",
    name: "Debug",
    description: "Explain why the prompt may fail and how to fix it."
  },
  {
    id: "template",
    name: "Template",
    description: "Turn the prompt into a reusable structured template."
  }
];
