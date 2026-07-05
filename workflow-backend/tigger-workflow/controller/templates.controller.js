const fs = require("fs");
const path = require("path");

const saveTemplate = async (req, res) => {
  try {
    const template = req.body;

    const templatesDir = path.join(process.cwd(), "storage", "templates");

    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true });
    }

    const filePath = path.join(templatesDir, `${template.templateId}.json`);

    fs.writeFileSync(filePath, JSON.stringify(template, null, 2), "utf8");

    return res.json({
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  saveTemplate,
};
