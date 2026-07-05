// ── MultiSelect ────────────────────────────────────────────────────────────
export default function MultiSelect({ options, value = [], onChange }) {
  const toggle = (v) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            className={`px-3 py-1 rounded-full text-sm border transition-colors ${
              active
                ? "bg-blue-600 border-blue-500 text-white"
                : "bg-white/5 border-white/10 text-white/60 hover:border-white/30"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
