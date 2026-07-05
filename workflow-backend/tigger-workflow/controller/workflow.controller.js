const fs = require("fs");
const fsPromise = require("fs/promises");
const path = require("path");
const engine = require("../../index.js");

const saveWorkflow = async (req, res) => {
  try {
    const workflow = req.body;

    if (!workflow?.workflowId) {
      return res.status(400).json({
        success: false,
        message: "Workflow id is required",
      });
    }

    const workflowsDir = path.join(process.cwd(), "storage", "workflows");

    if (!fs.existsSync(workflowsDir)) {
      fs.mkdirSync(workflowsDir, { recursive: true });
    }

    const filePath = path.join(workflowsDir, `${workflow.workflowId}.json`);

    fs.writeFileSync(filePath, JSON.stringify(workflow, null, 2), "utf8");

    return res.status(200).json({
      success: true,
      message: "Workflow saved successfully",
      file: `${workflow.id}.json`,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

function isLinear(nodes, edges) {
  if (edges.length !== nodes.length - 1) return false;

  const incoming = {};
  const outgoing = {};

  nodes.forEach((n) => {
    incoming[n.id] = 0;
    outgoing[n.id] = 0;
  });

  edges.forEach((e) => {
    outgoing[e.source]++;
    incoming[e.target]++;
  });

  let starts = 0;
  let ends = 0;

  for (const node of nodes) {
    if (incoming[node.id] === 0) starts++;
    if (outgoing[node.id] === 0) ends++;

    if (incoming[node.id] > 1) return false;
    if (outgoing[node.id] > 1) return false;
  }

  return starts === 1 && ends === 1;
}

function isTree(nodes, edges) {
  if (edges.length !== nodes.length - 1) return false;

  const incoming = {};

  nodes.forEach((n) => {
    incoming[n.id] = 0;
  });

  edges.forEach((e) => {
    incoming[e.target]++;
  });

  const roots = nodes.filter((n) => incoming[n.id] === 0);

  return roots.length === 1;
}

function detectCycle(nodes, edges) {
  const graph = new Map();
  const visited = new Set();
  const recursionStack = new Set();

  nodes.forEach((node) => graph.set(node.id, []));
  edges.forEach((edge) => {
    graph.get(edge.source).push(edge.target);
  });

  const hasCycle = (node) => {
    visited.add(node);
    recursionStack.add(node);

    const neighbors = graph.get(node) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (hasCycle(neighbor)) return true;
      } else if (recursionStack.has(neighbor)) {
        return true;
      }
    }

    recursionStack.delete(node);
    return false;
  };

  for (const node of graph.keys()) {
    if (!visited.has(node)) {
      if (hasCycle(node)) return true;
    }
  }

  return false;
}

function isCircular(nodes, edges) {
  return detectCycle(nodes, edges);
}

function detectWorkflowType(nodes, edges) {
  if (isCircular(nodes, edges)) {
    return "circular";
  }

  if (isLinear(nodes, edges)) {
    return "linear";
  }

  if (isTree(nodes, edges)) {
    return "tree";
  }

  return "graph";
}

const executeWorkflow = async (req, res) => {
  try {
    const { workflowId, request } = req.body;

    const workflowPath = path.join(
      process.cwd(),
      "storage",
      "workflows",
      `${workflowId}.json`
    );

    const workflowFile = await fsPromise.readFile(workflowPath, "utf8");

    const workflow = JSON.parse(workflowFile);

    const nodeDataPath = path.join(
      process.cwd(),
      "storage",
      "node-data",
      `${workflowId}.json`
    );

    const nodeDataFile = await fsPromise.readFile(nodeDataPath, "utf8");

    const nodeData = JSON.parse(nodeDataFile);

    const executableWorkflow = {
      id: workflow.workflowId,
      type: detectWorkflowType(workflow.nodes, workflow.edges),
      nodes: [],
      edges: workflow.edges || [],
    };

    console.log(
      "detectWorkflowType",
      detectWorkflowType(workflow.nodes, workflow.edges)
    );

    for (const workflowNode of workflow.nodes) {
      const templatePath = path.join(
        process.cwd(),
        "storage",
        "templates",
        `${workflowNode.templateId}.json`
      );

      const templateFile = await fsPromise.readFile(templatePath, "utf8");

      const template = JSON.parse(templateFile);

      const values = nodeData[workflowNode.id]?.values || {};

      const action = {};

      template.fieldGroups?.forEach((group) => {
        group.fields?.forEach((field) => {
          const value = values[field.fieldId];

          if (field.label === "handler") {
            action.type = field.type;
          }

          action[field.label] = value;
        });
      });

      executableWorkflow.nodes.push({
        id: workflowNode.id,
        action,
      });
    }

    // console.log(
    //   "Executable Workflow:",
    //   JSON.stringify(executableWorkflow, null, 2)
    // );

    engine.registerWorkflow(executableWorkflow);

    const result = await engine.executeWorkflow(executableWorkflow.id, {
      request: {
        name: "Rahul",
        email: "rahulsoni81999@gmail.com",
      },
    });

    return res.json({
      success: true,
      workflow: executableWorkflow,
      result,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  saveWorkflow,
  executeWorkflow,
};
