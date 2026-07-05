import CodeEditorPkg from "@uiw/react-textarea-code-editor";

export default function CodeEditor({ value, language, onChange }) {
  return (
    <div className="mt-2 rounded-2xl border border-white/10 overflow-hidden">
      <CodeEditorPkg
        value={value || ""}
        language={language}
        onChange={(e) => onChange(e.target.value)}
        padding={16}
        style={{
          fontSize: 13,
          fontFamily: "ui-monospace, monospace",
          backgroundColor: "#0f172a",
          color: "#e2e8f0",
          minHeight: 140,
          borderRadius: "1rem",
        }}
      />
    </div>
  );
}
