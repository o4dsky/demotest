import { ReactFlow, Background, Controls } from "reactflow";

import "reactflow/dist/style.css";

import { useEffect, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";

import { Home, Pencil } from "lucide-react";

import CustomNode from "../components/workflow/CustomNode";
import CustomEdge from "../components/workflow/CustomEdge";

const nodeTypes = {
  custom: CustomNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

export default function WorkflowView() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [nodes, setNodes] = useState([]);

  const [edges, setEdges] = useState([]);

  const [workflow, setWorkflow] = useState(null);

  const [isWorkflowPanelOpen, setIsWorkflowPanelOpen] = useState(false);

  useEffect(() => {
    const workflows = JSON.parse(localStorage.getItem("workflows") || "[]");

    const workflow = workflows.find((w) => w.workflowId === id);

    if (workflow) {
      setWorkflow(workflow);

      const connectors = JSON.parse(localStorage.getItem("connectors") || "[]");

      const restoredNodes = (workflow.nodes || []).map((savedNode) => {
        const connector = connectors.find(
          (c) => c.connectorId === savedNode.connectorId
        );

        return {
          id: savedNode.id,
          type: "custom",

          position: {
            x: savedNode.x || 0,
            y: savedNode.y || 0,
          },

          data: {
            nodeId: savedNode.id,
            label: connector?.name || "Unknown",
            type: "connector",
            connector,
          },
        };
      });

      const restoredEdges = (workflow.edges || []).map((edge, index) => ({
        edgeId: edge.edgeId || `edge-${index}`,
        source: edge.source,
        target: edge.target,
        type: "custom",
        animated: true,
      }));

      setNodes(restoredNodes);
      setEdges(restoredEdges);
    }
  }, [id]);

  return (
    <div className="w-screen h-screen bg-[#030712]">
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
          title="Edit Workflow"
          onClick={() => navigate(`/workflow/${id}/edit`)}
          className="
            w-11
            h-11
            rounded-xl
            bg-violet-600
            hover:bg-violet-500
            hover:scale-105
            flex
            items-center
            justify-center
            transition-all
            text-white
          "
        >
          <Pencil size={18} />
        </button>
      </div>

      <button
        onClick={() => setIsWorkflowPanelOpen(!isWorkflowPanelOpen)}
        className={`
          absolute
          left-0
          top-1/2
          -translate-y-1/2
          z-50

          w-8
          h-20

          rounded-r-2xl

          border
          border-white/10
          border-l-0

          backdrop-blur-xl
          shadow-2xl

          flex
          items-center
          justify-center

          transition-all

          ${
            isWorkflowPanelOpen
              ? "bg-violet-600 text-white"
              : "bg-[#111827]/95 hover:bg-[#1e293b] text-white"
          }
        `}
      >
        <div
          className={`
      transition-transform
      duration-300

      ${isWorkflowPanelOpen ? "rotate-180" : ""}
    `}
        >
          ❯
        </div>
      </button>

      <div
        className={`
          absolute
          top-5
          z-40
          h-[100vh]
          w-[340px]
          rounded-3xl
          border
          border-white/10
          bg-[#111827]/90
          backdrop-blur-2xl
          p-5
          shadow-2xl
          transition-all
          duration-300
          overflow-auto

          ${
            isWorkflowPanelOpen
              ? "translate-x-0 opacity-100"
              : "-translate-x-[420px] opacity-0"
          }
        `}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-white text-xl font-semibold">Workflow</h2>
          </div>

          <button
            onClick={() => setIsWorkflowPanelOpen(false)}
            className="
              w-10
              h-10
              rounded-xl
              bg-[#1e293b]
              hover:bg-[#273449]
              flex
              items-center
              justify-center
              text-white
            "
          >
            ✕
          </button>
        </div>

        <div className="mt-8">
          <div className="text-sm text-white/50">Name</div>

          <div
            className="
              mt-3
              text-white
              text-[15px]
              font-medium
              leading-relaxed
              break-words
            "
          >
            {workflow?.name || "untitled_workflow"}
          </div>

          <div className="text-xs text-white/30 mt-2">Internal identifier</div>
        </div>

        {/* LABEL */}

        <div className="mt-6">
          <div className="text-sm text-white/50">Label</div>

          <div
            className="
              mt-3
              text-white
              text-lg
              font-semibold
              leading-relaxed
              break-words
            "
          >
            {workflow?.label || "Untitled Workflow"}
          </div>

          <div className="text-xs text-white/30 mt-2">Display label</div>
        </div>

        {/* DESCRIPTION */}

        <div className="mt-6">
          <div className="text-sm text-white/50">Description</div>

          <div
            className="
              mt-3
              text-white/75
              text-[15px]
              leading-8
              break-words
              whitespace-pre-wrap
            "
          >
            {workflow?.description || "No description provided"}
          </div>
        </div>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        minZoom={0.2}
        maxZoom={1.5}
        defaultViewport={{
          x: 0,
          y: 0,
          zoom: 0.8,
        }}
        proOptions={{
          hideAttribution: true,
        }}
      >
        <Background gap={20} size={1} color="#1e293b" />

        <Controls
          className="
            !bg-[#111827]
            !border
            !border-white/10
            !rounded-2xl
          "
        />
      </ReactFlow>
    </div>
  );
}
