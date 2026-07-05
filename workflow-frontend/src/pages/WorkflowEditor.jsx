import {
  ReactFlow,
  Background,
  Controls,
  addEdge,
  useNodesState,
  useEdgesState,
} from "reactflow";

import "reactflow/dist/style.css";

import { useCallback, useEffect, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";

import CustomNode from "../components/workflow/CustomNode";
import CustomEdge from "../components/workflow/CustomEdge";
import Topbar from "../components/workflow/Topbar";

import { getLayoutedElements } from "../utils/layout";
import ConnectorPanel from "../components/workflow/ConnectorPanel";
import TemplatePanel from "../components/workflow/TemplatePanel";
import CategoryPanel from "../components/workflow/CategoryPanel";
import { useReactFlow } from "reactflow";
import { getTemplateFields } from "../utils/helpers";

const nodeTypes = {
  custom: CustomNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

export default function WorkflowEditor() {
  const { id } = useParams();

  const navigate = useNavigate();

  const { screenToFlowPosition } = useReactFlow();

  const [connectorMode, setConnectorMode] = useState("view");

  const [workflow, setWorkflow] = useState({
    name: "",
    label: "",
    description: "",
  });

  const [panels, setPanels] = useState({
    template: false,
    category: false,
    connector: false,
    workflow: false,
  });

  const [connectors, setConnectors] = useState(
    JSON.parse(localStorage.getItem("connectors") || "[]")
  );

  const [nodes, setNodes, onNodesChange] = useNodesState([]);

  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [connectorSearch, setConnectorSearch] = useState("");

  const [selectedNode, setSelectedNode] = useState(null);

  const updateWorkflow = (field, value) => {
    setWorkflow((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const togglePanel = (panel) => {
    setPanels((prev) => ({
      ...prev,
      [panel]: !prev[panel],
    }));
  };

  const openPanel = (panel) => {
    setPanels((prev) => ({
      ...prev,
      [panel]: true,
    }));
  };

  const closePanel = (panel) => {
    setPanels((prev) => ({
      ...prev,
      [panel]: false,
    }));
  };

  const executeNode = async (nodeId) => {
    try {
      const response = await fetch(
        "http://localhost:4000/api/workflows/execute-workflow",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nodeId,
            workflowId: id,
          }),
        }
      );

      const data = await response.json();

      console.log("Execute Response:", data);
    } catch (error) {
      console.error("Execute Error:", error);
    }
  };

  const duplicateNode = (nodeId) => {
    console.log("Duplicate clicked", nodeId);

    const nodeToDuplicate = nodes.find((n) => n.id === nodeId);

    console.log("nodes:", nodes);
    console.log("Found node:", nodeToDuplicate);

    if (!nodeToDuplicate) return;

    const duplicatedNode = {
      ...structuredClone(nodeToDuplicate),

      id: crypto.randomUUID(),

      position: {
        x: nodeToDuplicate.position.x + 80,
        y: nodeToDuplicate.position.y + 80,
      },
    };

    duplicatedNode.data.onView = () => {
      setSelectedNode(duplicatedNode);

      setConnectorMode("view");

      openPanel("connector");
    };

    duplicatedNode.data.onEdit = () => {
      setSelectedNode(duplicatedNode);

      setConnectorMode("node-edit");

      openPanel("connector");
    };

    duplicatedNode.data.onDuplicate = () => {
      duplicateNode(duplicatedNode.id);
    };

    duplicatedNode.data.onDelete = (id) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));

      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    };

    setNodes((nds) => [...nds, duplicatedNode]);
  };

  useEffect(() => {
    const workflows = JSON.parse(localStorage.getItem("workflows") || "[]");

    const workflow = workflows.find((w) => w.workflowId === id);

    if (!workflow) return;

    setWorkflow({
      name: workflow.name || "",
      label: workflow.label || "",
      description: workflow.description || "",
    });

    const templates = JSON.parse(
      localStorage.getItem("connectorTemplates") || "[]"
    );

    const restoredNodes = workflow.nodes.map((savedNode) => {
      const connector = connectors.find(
        (c) => c.connectorId === savedNode.connectorId
      );

      const template = templates.find(
        (t) => t.templateId === savedNode.templateId
      );

      const nodeFields = [];

      template?.fieldGroups?.forEach((group) => {
        group.fields?.forEach((field) => {
          nodeFields.push({
            ...field,
            groupId: group.groupId,
            groupName: group.name,
            value: savedNode.values?.[field.fieldId] || "",
          });
        });
      });

      const node = {
        id: savedNode.id,
        type: "custom",
        position: {
          x: savedNode.x,
          y: savedNode.y,
        },
        data: {},
      };

      node.data = {
        nodeId: savedNode.id,

        connector,

        templateId: savedNode.templateId || null,

        templateName: connector?.templateName,

        nodeFields,

        values: savedNode.values || {},

        label: connector?.name || "Unknown",

        type: "connector",

        onExecute: executeNode,

        onView: () => {
          setSelectedNode(node);

          setConnectorMode("view");

          openPanel("connector");
        },

        onEdit: () => {
          setSelectedNode(node);

          setConnectorMode("node-edit");

          openPanel("connector");
        },

        onDuplicate: duplicateNode,

        onDelete: (nodeId) => {
          setNodes((nds) => nds.filter((n) => n.id !== nodeId));

          setEdges((eds) =>
            eds.filter((e) => e.source !== nodeId && e.target !== nodeId)
          );
        },
      };

      return node;
    });

    setNodes(restoredNodes);

    const restoredEdges = (workflow.edges || []).map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,

      type: "custom",

      animated: true,

      markerEnd: {
        type: "arrowclosed",
        color: "#8b5cf6",
      },

      data: {
        onDelete: (edgeId) => {
          setEdges((eds) => eds.filter((e) => e.id !== edgeId));
        },
      },
    }));

    setEdges(restoredEdges);
  }, [id, connectors]);

  const updateNodeValues = (nodeId, fieldId, value) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                values: {
                  ...node.data.values,
                  [fieldId]: value,
                },
                nodeFields: node.data.nodeFields.map((field) =>
                  field.fieldId === fieldId
                    ? {
                        ...field,
                        value,
                      }
                    : field
                ),
              },
            }
          : node
      )
    );

    setSelectedNode((prev) => {
      if (!prev || prev.id !== nodeId) return prev;

      return {
        ...prev,
        data: {
          ...prev.data,
          values: {
            ...prev.data.values,
            [fieldId]: value,
          },
          nodeFields: prev.data.nodeFields.map((field) =>
            field.fieldId === fieldId
              ? {
                  ...field,
                  value,
                }
              : field
          ),
        },
      };
    });
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const raw = event.dataTransfer.getData("application/reactflow");

      if (!raw) return;

      const connector = JSON.parse(raw);

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const nodeId = crypto.randomUUID();

      const templates = JSON.parse(
        localStorage.getItem("connectorTemplates") || "[]"
      );

      const template = templates.find(
        (t) => t.templateId === connector.templateId
      );

      const nodeFields = [];

      template?.fieldGroups?.forEach((group) => {
        group.fields?.forEach((field) => {
          nodeFields.push({
            ...field,
            groupId: group.groupId,
            groupName: group.name,
            value: "",
          });
        });
      });

      const values = {};

      const fields = getTemplateFields(templates, connector.templateId);

      fields?.forEach((field) => {
        values[field.fieldId] = "";
      });

      const newNode = {
        id: nodeId,
        type: "custom",
        position,
        data: {
          nodeId,
          connector,
          values,
          nodeFields,

          onExecute: executeNode,

          onView: () => {
            setSelectedNode(newNode);

            setConnectorMode("view");
            openPanel("connector");
          },

          onEdit: () => {
            setSelectedNode(newNode);

            setConnectorMode("node-edit");
            openPanel("connector");
          },

          onDuplicate: duplicateNode,

          onDelete: (nodeId) => {
            setNodes((nds) => nds.filter((n) => n.id !== nodeId));

            setEdges((eds) =>
              eds.filter((e) => e.source !== nodeId && e.target !== nodeId)
            );
          },
        },
      };

      setNodes((nds) => [...nds, newNode]);

      setConnectorMode("node-edit");
      openPanel("connector");
    },
    [screenToFlowPosition]
  );

  const onConnect = useCallback(
    (params) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,

            type: "custom",

            animated: true,

            markerEnd: {
              type: "arrowclosed",
              color: "#8b5cf6",
            },

            data: {
              onDelete: (edgeId) => {
                setEdges((eds) => eds.filter((e) => e.id !== edgeId));
              },
            },
          },
          eds
        )
      ),
    []
  );

  const autoLayout = () => {
    const layouted = getLayoutedElements(nodes, edges);

    setNodes(layouted.nodes);

    setEdges(layouted.edges);
  };

  const saveWorkflow = async () => {
    const workflows = JSON.parse(localStorage.getItem("workflows") || "[]");

    const workflowData = {
      workflowId: id,

      name: workflow.name?.trim() || "untitled_workflow",

      label: workflow.label?.trim() || "Untitled Workflow",

      description: workflow.description?.trim() || "",

      nodes: nodes.map((node) => ({
        id: node.id,
        connectorId: node.data.connector.connectorId,
        templateId: node.data.connector.templateId || null,
        x: node.position.x,
        y: node.position.y,
        values: node.data.values || {},
      })),

      edges: edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
      })),

      updatedAt: new Date().toISOString(),
    };
    const existingIndex = workflows.findIndex((w) => w.workflowId === id);

    if (existingIndex !== -1) {
      workflows[existingIndex] = workflowData;
    } else {
      workflows.push(workflowData);
    }

    localStorage.setItem("workflows", JSON.stringify(workflows));

    await fetch("http://localhost:4000/api/workflows/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(workflowData),
    });

    const nodeData = {};

    nodes.forEach((node) => {
      nodeData[node.id] = {
        connectorId: node.data.connector?.connectorId,
        templateId: node.data.connector.templateId,
        values: node.data.values || {},
      };
    });

    await fetch("http://localhost:4000/api/workflows/node-data/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        workflowId: id,
        nodeData,
      }),
    });

    navigate(`/workflow/${id}`);
  };

  return (
    <div className="w-screen h-screen bg-[#030712]">
      <Topbar
        workflowName={workflow.name}
        setWorkflowName={(value) => updateWorkflow("name", value)}
        onSave={saveWorkflow}
        onLayout={autoLayout}
        onToggleConnectorPanel={() => togglePanel("connector")}
      />

      <div className="absolute top-5 right-[-80px] -translate-x-1/2 z-50 rounded-3xl bg-[#111827]/95 backdrop-blur-xl border border-white/10 px-4 py-3 flex flex-row items-center gap-3 shadow-2xl">
        <button
          onClick={() => {
            togglePanel("connector");
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
            panels.connector
              ? "bg-cyan-600 text-white"
              : "bg-[#1e293b] hover:bg-[#273449] text-white"
          }`}
        >
          🔌
        </button>

        <button
          onClick={() => {
            togglePanel("template");
          }}
          className={`
            w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
              panels.template
                ? "bg-violet-600 text-white"
                : "bg-[#1e293b] hover:bg-[#273449] text-white"
            }`}
        >
          🧩
        </button>
        <button
          onClick={() => {
            togglePanel("category");
          }}
          className={`
            w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
              panels.category
                ? "bg-orange-600 text-white"
                : "bg-[#1e293b] hover:bg-[#273449] text-white"
            }`}
        >
          📁
        </button>
      </div>

      <ConnectorPanel
        isOpen={panels.connector}
        onClose={() => closePanel("connector")}
        connectors={connectors}
        setConnectors={setConnectors}
        selectedNode={selectedNode}
        updateNodeValues={updateNodeValues}
        connectorMode={connectorMode}
        connectorSearch={connectorSearch}
        setConnectorSearch={setConnectorSearch}
        onOpenCategoryPanel={() => {
          openPanel("category");
        }}
        onOpenTemplatePanel={() => {
          openPanel("template");
          closePanel("category");
        }}
        workflowId={id}
      />

      <TemplatePanel
        isOpen={panels.template}
        onClose={() => closePanel("template")}
      />

      <CategoryPanel
        isOpen={panels.category}
        onClose={() => closePanel("category")}
      />

      <button
        onClick={() => togglePanel("workflow")}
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
      panels.workflow
        ? "bg-violet-600 text-white"
        : "bg-[#111827]/95 hover:bg-[#1e293b] text-white"
    }
  `}
      >
        <div
          className={`
      transition-transform
      duration-300

      ${panels.workflow ? "rotate-180" : ""}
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
              panels.workflow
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
            onClick={() => closePanel("workflow")}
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

        {/* NAME */}

        <div className="mt-8">
          <label className="text-sm text-white/50">Name</label>

          <input
            value={workflow.name}
            onChange={(e) => updateWorkflow("name", e.target.value)}
            placeholder="user_onboarding_flow"
            className="
        mt-2
        w-full
        h-12
        rounded-2xl
        bg-[#0f172a]
        border
        border-white/10
        px-4
        text-white
      "
          />
        </div>

        {/* LABEL */}

        <div className="mt-5">
          <label className="text-sm text-white/50">Label</label>

          <input
            value={workflow.label}
            onChange={(e) => updateWorkflow("label", e.target.value)}
            placeholder="User Onboarding Flow"
            className="
        mt-2
        w-full
        h-12
        rounded-2xl
        bg-[#0f172a]
        border
        border-white/10
        px-4
        text-white
      "
          />
        </div>

        {/* DESCRIPTION */}

        <div className="mt-5">
          <label className="text-sm text-white/50">Description</label>

          <textarea
            value={workflow.description}
            onChange={(e) => updateWorkflow("description", e.target.value)}
            placeholder="Describe workflow..."
            className="mt-2 w-full h-[180px] rounded-2xl bg-[#0f172a] border border-white/10 px-4 py-4 text-white resize-none"
          />
        </div>
      </div>

      <ReactFlow
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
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
        deleteKeyCode={["Backspace", "Delete"]}
      >
        <Background gap={20} size={1} color="#1e293b" />

        <Controls className="!bg-[#111827] !border !border-white/10 !rounded-2xl" />
      </ReactFlow>
    </div>
  );
}
