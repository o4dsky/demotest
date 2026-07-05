import { useRef } from "react";

export default function FileUpload({ value, onChange }) {
  const ref = useRef(null);
  return (
    <div className="mt-2">
      <div
        onClick={() => ref.current?.click()}
        className="w-full rounded-2xl border border-dashed border-white/20 bg-white/5 hover:bg-white/10 transition-colors px-4 py-6 text-center cursor-pointer"
      >
        {value ? (
          <p className="text-sm text-white truncate">{value.name || value}</p>
        ) : (
          <p className="text-sm text-white/40">Click to upload a file</p>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0])}
      />
    </div>
  );
}
