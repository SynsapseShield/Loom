# Loom Project Guidance

Loom is a prompt analysis and translation workbench. Keep changes practical, visible, and testable.

- Prefer small React components and plain utility functions.
- Keep prompt profiles and prompt patterns editable as JSON.
- Keep input types, workbench modes, and target surface profiles modular.
- Preserve the principle: same analysis engine, different lenses.
- Do not turn Loom into a chatbot or generic prompt generator.
- The first click should teach the user what their prompt is doing.
- When adding model/provider features, keep local analysis usable without API keys.
- Use `npm run build` before handoff.
