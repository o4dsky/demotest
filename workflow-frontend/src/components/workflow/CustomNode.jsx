import { Handle, Position } from "reactflow";

import {
  Database,
  Workflow,
  Trash2,
  Copy,
  Pencil,
  Play,
  Eye,
} from "lucide-react";

export default function CustomNode({ id, data, selected }) {
  const Icon = Database;

  const deleteNode = (e) => {
    e.stopPropagation();

    if (data?.onDelete) {
      data.onDelete(id);
    }
  };

  return (
    <div
      className={`min-w-[260px] rounded-2xl border border-white/10 bg-[#111827] backdrop-blur-xl shadow-2xl px-4 py-4 transition-all duration-300 hover:scale-[1.02] hover:border-violet-500/40 group relative overflow-visible ${
        selected ? "ring-2 ring-violet-500" : ""
      }`}
    >
      <div className="absolute top-2 -right-12 z-50 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-all">
        <button
          onClick={(e) => {
            e.stopPropagation();

            data?.onExecute?.(id);
          }}
          className="w-8 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center shadow-lg"
          title="Execute Node"
        >
          <Play size={14} className="text-white" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            data?.onView();
          }}
          className="w-8 h-8 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 flex items-center justify-center"
        >
          <Eye size={14} />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            data?.onEdit();
          }}
          className="w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-400 flex items-center justify-center shadow-l"
          title="Edit Node"
        >
          <Pencil size={14} className="text-white" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            data?.onDuplicate?.(data.nodeId);
          }}
          className="w-8 h-8 rounded-lg bg-violet-500 hover:bg-violet-400 flex items-center justify-center shadow-lg"
          title="Duplicate Node"
        >
          <Copy size={14} className="text-white" />
        </button>

        <button
          onClick={deleteNode}
          className="w-8 h-8 rounded-lg bg-red-500 hover:bg-red-400 flex items-center justify-center shadow-lg"
          title="Delete Node"
        >
          <Trash2 size={14} className="text-white" />
        </button>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-3 !h-3 !bg-violet-500 !border-2 !border-[#111827]"
      />

      <Handle
        type="target"
        position={Position.Top}
        id="top"
        className="!w-3 !h-3 !bg-pink-500 !border-2 !border-[#111827]"
      />

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0">
          <Icon size={22} className="text-violet-400" />
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="text-white font-semibold truncate text-[15px]">
            {data?.connector?.name}
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-3 !h-3 !bg-emerald-500 !border-2 !border-[#111827]"
      />

      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="!w-3 !h-3 !bg-blue-500 !border-2 !border-[#111827"
      />
    </div>
  );
}
