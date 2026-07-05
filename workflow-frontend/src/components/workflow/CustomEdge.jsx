import { BaseEdge, EdgeLabelRenderer, getBezierPath } from "reactflow";

import { Trash2 } from "lucide-react";

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: "#7c3aed",
          strokeWidth: 2.5,
        }}
      />

      {data?.onDelete && (
        <EdgeLabelRenderer>
          <button
            onClick={() => data.onDelete(id)}
            className="
              absolute
              w-7
              h-7
              rounded-full
              bg-[#111827]
              border
              border-white/10
              shadow-xl
              flex
              items-center
              justify-center
              hover:bg-red-500
              transition-all
              duration-200
              pointer-events-auto
            "
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
          >
            <Trash2 size={14} className="text-white" />
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
