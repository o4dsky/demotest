export default function ColorPicker({ value, onChange }) {
  return (
    <div className="mt-2 flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-12 h-12 rounded-xl border border-white/10 bg-transparent cursor-pointer p-1"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 h-12 rounded-2xl bg-[#0f172a] border border-white/10 px-4 text-white font-mono text-sm focus:outline-none focus:border-white/30"
        placeholder="#000000"
      />
    </div>
  );
}
