import { useState } from "react";

import { useNavigate } from "react-router-dom";

import { Workflow, Plus, Trash2, Clock3 } from "lucide-react";

export default function WorkflowDashboard() {
  const navigate = useNavigate();

  const [workflows, setWorkflows] = useState(
    JSON.parse(localStorage.getItem("workflows") || "[]")
  );

  const [deleteWorkflowId, setDeleteWorkflowId] = useState(null);

  const confirmDeleteWorkflow = () => {
    const updated = workflows.filter(
      (workflow) => workflow.workflowId !== deleteWorkflowId
    );

    localStorage.setItem("workflows", JSON.stringify(updated));

    setWorkflows(updated);

    setDeleteWorkflowId(null);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      <div
        className="
          h-20
          border-b
          border-white/10
          flex
          items-center
          justify-between
          px-8
        "
      >
        <div>
          <h1 className="text-3xl font-bold">Workflows</h1>
        </div>

        <button
          onClick={() => {
            const workflowId = crypto.randomUUID();

            navigate(`/workflow/${workflowId}/edit`);
          }}
          className="
            h-12
            px-5
            rounded-2xl
            bg-violet-600
            hover:bg-violet-500
            flex
            items-center
            gap-2
            transition
          "
        >
          <Plus size={18} />
          New Workflow
        </button>
      </div>

      <div
        className="
          p-8
          grid
          grid-cols-1
          md:grid-cols-2
          xl:grid-cols-3
          gap-6
        "
      >
        {workflows.map((workflow) => (
          <div
            key={workflow.workflowId}
            className="
              relative
              bg-[#111827]
              border
              border-white/10
              rounded-3xl
              p-6
              hover:border-violet-500/50
              transition-all
              group
            "
          >
            <button
              onClick={(e) => {
                e.stopPropagation();

                setDeleteWorkflowId(workflow.workflowId);
              }}
              className="
                absolute
                top-4
                right-4
                w-10
                h-10
                rounded-xl
                bg-red-500/10
                hover:bg-red-500
                flex
                items-center
                justify-center
                opacity-0
                group-hover:opacity-100
                transition-all
              "
            >
              <Trash2 size={16} />
            </button>

            <div
              onClick={() => navigate(`/workflow/${workflow.workflowId}`)}
              className="cursor-pointer"
            >
              <div
                className="
                  w-14
                  h-14
                  rounded-2xl
                  bg-violet-500/20
                  flex
                  items-center
                  justify-center
                "
              >
                <Workflow className="text-violet-400" />
              </div>

              <h2 className="text-xl font-semibold mt-5">{workflow.label}</h2>
              <div className="text-xs text-violet-400 mt-1">
                {workflow.name}
              </div>

              <p className="text-white/40 text-sm mt-2">
                {workflow.nodes?.length || 0} nodes
              </p>

              <div
                className="
                  mt-4
                  flex
                  items-center
                  gap-2
                  text-xs
                  text-white/40
                "
              >
                <Clock3 size={12} />

                {workflow.updatedAt
                  ? new Date(workflow.updatedAt).toLocaleString()
                  : "Recently updated"}
              </div>
            </div>
          </div>
        ))}
      </div>

      {deleteWorkflowId && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            bg-black/70
            backdrop-blur-sm
            flex
            items-center
            justify-center
          "
        >
          <div
            className="
              w-[420px]
              rounded-3xl
              border
              border-white/10
              bg-[#111827]
              p-6
              shadow-2xl
            "
          >
            <h2 className="text-2xl font-bold">Delete Workflow?</h2>

            <p className="text-white/50 mt-3 leading-relaxed">
              Are you sure you want to delete this workflow?
              <br />
              This action cannot be undone.
            </p>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setDeleteWorkflowId(null)}
                className="
                  flex-1
                  h-12
                  rounded-2xl
                  bg-[#1e293b]
                  hover:bg-[#273449]
                  transition
                "
              >
                Cancel
              </button>

              <button
                onClick={confirmDeleteWorkflow}
                className="
                  flex-1
                  h-12
                  rounded-2xl
                  bg-red-500
                  hover:bg-red-400
                  transition
                  font-medium
                "
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
