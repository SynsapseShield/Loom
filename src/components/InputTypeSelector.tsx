import type { InputType, InputTypeOption } from "../types/loom";

type InputTypeSelectorProps = {
  inputTypes: InputTypeOption[];
  value: InputType;
  onChange: (value: InputType) => void;
};

export default function InputTypeSelector({ inputTypes, value, onChange }: InputTypeSelectorProps) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-emerald-300/80">
        Input Type
      </span>
      <select
        className="h-11 w-full rounded-lg border border-emerald-400/20 bg-black/45 px-3 font-mono text-sm text-zinc-100 outline-none transition focus:border-emerald-300/50 focus:ring-2 focus:ring-emerald-300/10"
        value={value}
        onChange={(event) => onChange(event.target.value as InputType)}
      >
        {inputTypes.map((inputType) => (
          <option className="bg-zinc-950 text-zinc-100" key={inputType.id} value={inputType.id}>
            {inputType.name}
          </option>
        ))}
      </select>
    </label>
  );
}
