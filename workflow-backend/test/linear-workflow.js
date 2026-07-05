// require('dotenv').config();

const engine = require('../index');

const workflow = {
  "id": "register-user",
  "type": "linear",
  "nodes": [
    {
      "id": "register-api",
      "action": {
        "type": "function",
        "handler": "api.loginUser",
        "saveAs": "user"
      }
    },
    {
      "id": "save-db",
      "action": {
        "type": "function",
        "handler": "db.saveUser"
      }
    },
    {
      "id": "publish-message",
      "action": {
        "type": "function",
        "handler": "queue.publishMessage"
      }
    },
    {
      "id": "send-email",
      "action": {
        "type": "function",
        "handler": "notification.sendEmail"
      }
    }
  ],
  "edges": [
    { "source": "register-api",    "target": "save-db"        },
    { "source": "save-db",         "target": "publish-message" },
    { "source": "publish-message", "target": "send-email"      }
  ]
};

engine.registerWorkflow(workflow);

// Listen to events so you can see what's happening
engine.on('execution:start',   (e)      => console.log('Started:',  e.id));
engine.on('node:completed',    (e)      => console.log('Node done:', e.nodeId));
engine.on('execution:complete',(e)      => console.log('Finished:', e.id, e.status));
engine.on('execution:error',   ({error})=> console.error('Failed:',  error.message));

// Must match workflow.id, and must be async to catch errors properly
async function run() {
  try {
    const result = await engine.executeWorkflow(
      'register-user',          // fix: was 'linear-demo'
      {
        request: {              // input passed to registerUser handler
          name:  'John Doe',
          email: 'john@example.com'
        }
      }
    );

    console.log('Execution result:', result.status);
  } catch (err) {
    console.error('Execution failed:', err.message);
  }
}

run();