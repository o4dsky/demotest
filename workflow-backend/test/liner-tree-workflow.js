require("dotenv").config();

const engine = require("../index");

const workflow = {
  id: "register-and-notify",
  type: "tree",
  nodes: [
    {
      id: "register-api",
      action: { type: "function", handler: "api.registerUser", saveAs: "user" },
    },
    {
      id: "save-db",
      action: { type: "function", handler: "db.saveUser" },
    },
    {
      id: "publish-message",
      action: { type: "function", handler: "queue.publishMessage" },
    },
    {
      id: "send-email",
      action: { type: "function", handler: "notification.sendEmail" },
      condition: { field: "user.notifyEmail", operator: "eq", value: true },
    },
    {
      id: "send-sms",
      action: { type: "function", handler: "notification.sendSms" },
      condition: { field: "user.notifySms", operator: "eq", value: true },
    },
  ],
  edges: [
    { source: "register-api", target: "save-db" },
    { source: "save-db", target: "publish-message" },
    { source: "publish-message", target: "send-email" },
    { source: "publish-message", target: "send-sms" },
  ],
};

engine.registerWorkflow(workflow);

engine.on("execution:start", (e) => console.log(`\n[START]  ${e.workflowId}`));
engine.on("node:completed", (e) => console.log(`[NODE ✓] ${e.nodeId}`));
engine.on("execution:complete", (e) =>
  console.log(`[DONE]   ${e.workflowId} → ${e.status}`)
);
engine.on("execution:error", ({ error }) =>
  console.error(`[ERROR]  ${error?.message}`)
);

async function run() {
  try {
    // Both email and sms
    console.log("\n─── Test 1: email + sms ───");
    await engine.executeWorkflow("register-and-notify", {
      request: {
        name: "John Doe",
        email: "john@example.com",
        phone: "+1234567890",
        notifyEmail: true,
        notifySms: true,
      },
    });

    // Email only
    console.log("\n─── Test 2: email only ───");
    await engine.executeWorkflow("register-and-notify", {
      request: {
        name: "Jane Doe",
        email: "jane@example.com",
        phone: null,
        notifyEmail: true,
        notifySms: false,
      },
    });

    // SMS only
    console.log("\n─── Test 3: sms only ───");
    await engine.executeWorkflow("register-and-notify", {
      request: {
        name: "Bob Smith",
        email: "bob@example.com",
        phone: "+9876543210",
        notifyEmail: false,
        notifySms: true,
      },
    });
  } catch (err) {
    console.error("Run failed:", err.message);
  }
}

run();
