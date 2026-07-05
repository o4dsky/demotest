const fs = require("fs");
const path = require("path");

const saveWorkflowNodeData = async (req, res) => {
  try {
    const { workflowId, nodeData } = req.body;

    if (!workflowId) {
      return res.status(400).json({
        success: false,
        message: "workflowId is required",
      });
    }

    const nodeDataDir = path.join(process.cwd(), "storage", "node-data");

    if (!fs.existsSync(nodeDataDir)) {
      fs.mkdirSync(nodeDataDir, { recursive: true });
    }

    const filePath = path.join(nodeDataDir, `${workflowId}.json`);

    fs.writeFileSync(filePath, JSON.stringify(nodeData, null, 2), "utf8");

    return res.status(200).json({
      success: true,
      message: "Node data saved",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  saveWorkflowNodeData,
};
