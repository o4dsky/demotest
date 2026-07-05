import { Home, Save, LayoutGrid } from "lucide-react";

import { useNavigate } from "react-router-dom";

export default function Topbar({ onSave, onLayout }) {
  const navigate = useNavigate();

  return (
    <div
      className="
        absolute
        top-5
        left-1/2
        -translate-x-1/2
        z-50
        flex
        items-center
        gap-3
        bg-[#111827]/90
        backdrop-blur-xl
        border
        border-white/10
        rounded-2xl
        px-3
        py-3
        shadow-2xl
      "
    >
      <button
        title="Go to Dashboard"
        onClick={() => navigate("/")}
        className="
          w-11
          h-11
          rounded-xl
          bg-[#1e293b]
          hover:bg-[#273449]
          hover:scale-105
          flex
          items-center
          justify-center
          transition-all
          text-white
        "
      >
        <Home size={18} />
      </button>

      <button
        title="Auto Arrange Workflow"
        onClick={onLayout}
        className="
          w-11
          h-11
          rounded-xl
          bg-[#1e293b]
          hover:bg-[#273449]
          hover:scale-105
          flex
          items-center
          justify-center
          transition-all
          text-white
        "
      >
        <LayoutGrid size={18} />
      </button>

      <button
        title="Save Workflow"
        onClick={onSave}
        className="
          w-11
          h-11
          rounded-xl
          bg-emerald-600
          hover:bg-emerald-500
          hover:scale-105
          flex
          items-center
          justify-center
          transition-all
          text-white
        "
      >
        <Save size={18} />
      </button>
    </div>
  );
}
