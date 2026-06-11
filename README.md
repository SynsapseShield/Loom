# Loom

Loom is a prompt pattern analysis and translation workbench.

It helps users understand what a prompt is actually doing by identifying behavioral modules, hidden assumptions, missing grounding, failure risks, model-specific dialect recommendations, and an improved prompt draft.

Loom is not a chatbot, prompt library, generic prompt generator, or multi-turn assistant.

## Current MVP

The functional UI is a single-page local workbench:

1. Paste a prompt.
2. Choose an input type.
3. Choose a target surface.
4. Choose a workbench mode.
5. Click **Analyze Prompt**.
6. Review mode-specific output:
   - Detected Modules
   - Hidden Assumptions
   - Missing Modules
   - Risk Analysis
   - Dialect Translation
   - Improved Prompt

The first pass runs locally with inspectable heuristics. No API key is required.

## Workbench Lenses

Loom uses the same analysis engine with different lenses.

Input types:

- General
- Writing
- Research
- Coding
- Debugging
- Business
- Image Generation
- Agent Workflow
- Security / Red Team

Workbench modes:

- Diagnose: modules, assumptions, missing pieces, risks, and failure modes.
- Improve: stronger prompt draft.
- Translate: prompt rewritten for the selected target surface.
- Debug: why the prompt may fail and how to fix it.
- Template: reusable structured prompt template.

Target surfaces live in `src/lib/surfaceProfiles.ts` and currently include Claude Chat, Claude API, GPT Chat, GPT API, Gemini, Grok, Cursor, Codex, and Local Llama.

## Architecture

Loom keeps these concepts separate:

- Provider: API protocol for future model calls, such as Anthropic or OpenAI-compatible local servers.
- Engine/Surface Profile: editable JSON describing the target dialect, expectations, failure modes, and first repair moves.
- Mode: the interaction shape, such as chat, inline, or patch.
- Prompt Pattern: the user's intended interaction type, such as grounding, critique, planning, or rewriting.
- Analyzer: local logic that maps prompt behavior before any model-assisted translation.

Key files:

- `src/App.tsx`: single-page workbench.
- `src/lib/analyzePrompt.ts`: local adaptive analysis engine.
- `src/lib/promptModules.ts`: rule-based prompt module detection.
- `src/lib/surfaceProfiles.ts`: target surface profiles.
- `src/lib/inputTypeProfiles.ts`: input-type lenses.
- `src/lib/workbenchModes.ts`: mode definitions.
- `src/config/profiles.json`: older provider-oriented profile config retained for future provider integration.
- `src/config/patterns.json`: editable prompt pattern definitions.
- `src/components/AnalysisWorkbench.jsx`: six-panel analysis UI.
- `AGENTS.md`: project guidance for future Codex work.

## Setup

```bash
npm install
npm run dev
```

Build check:

```bash
npm run build
```

## macOS Desktop App

Run Loom in its native desktop shell:

```bash
npm run desktop
```

Build a macOS `.app`, `.dmg`, and `.zip`:

```bash
npm run dist:mac
```

Artifacts are written to `release/`. The current build is unsigned and intended for local development. Public distribution will require an Apple Developer certificate and notarization.

## Design Notes

The UI is dark mode first, readable, slightly terminal-inspired, and intentionally scoped. The goal is to teach prompt literacy before adding heavier provider workflows.

The improved prompt draft is not meant to invent new intent. It preserves the user's original goal while adding missing grounding, format, constraints, and target-surface notes when useful.

## Future Ideas

- Model-assisted analysis through configured providers.
- Editable profile and pattern editor.
- Comparison mode across target surfaces.
- Prompt variance scoring.
- Saved analysis examples for teaching.
