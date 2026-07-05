require('dotenv').config();

const engine = require('../index');

// ── Workflow definitions ──────────────────────────────────────────────────────

const circularWorkflow = {
  id:   'process-payment',
  type: 'circular',
  nodes: [
    {
      id:     'check-balance',
      action: { type: 'function', handler: 'payment.checkBalance' }
    },
    {
      id:     'process-payment',
      action: { type: 'function', handler: 'payment.processPayment' }
    },
    {
      id:            'verify-payment',
      action:        { type: 'function', handler: 'payment.verifyPayment' },
      exitCondition: {
        field:    'verify-payment.verified',
        operator: 'eq',
        value:    true
      }
    }
  ],
  edges: [
    { source: 'check-balance',   target: 'process-payment' },
    { source: 'process-payment', target: 'verify-payment'  },
    { source: 'verify-payment',  target: 'check-balance'   }
  ],

  // ── Schedule: runs every 2 minutes ──
  schedule: {
    interval: 2 * 60 * 1000   // 2 minutes in milliseconds
  }
};

const linearWorkflow = {
  id:   'register-user',
  type: 'linear',
  nodes: [
    {
      id:     'register-api',
      action: { type: 'function', handler: 'api.registerUser', saveAs: 'user' }
    },
    {
      id:     'save-db',
      action: { type: 'function', handler: 'db.saveUser' }
    },
    {
      id:     'publish-message',
      action: { type: 'function', handler: 'queue.publishMessage' }
    },
    {
      id:     'send-email',
      action: { type: 'function', handler: 'notification.sendEmail' }
    }
  ],
  edges: [
    { source: 'register-api',    target: 'save-db'          },
    { source: 'save-db',         target: 'publish-message'   },
    { source: 'publish-message', target: 'send-email'        }
  ],

  // ── Schedule: runs every 3 minutes ──
  schedule: {
    interval: 3 * 60 * 1000   // 3 minutes in milliseconds
  }
};

const treeWorkflow = {
  id:   'register-and-notify',
  type: 'tree',
  nodes: [
    {
      id:     'register-api',
      action: { type: 'function', handler: 'api.registerUser', saveAs: 'user' }
    },
    {
      id:     'save-db',
      action: { type: 'function', handler: 'db.saveUser' }
    },
    {
      id:     'publish-message',
      action: { type: 'function', handler: 'queue.publishMessage' }
    },
    {
      id:        'send-email',
      action:    { type: 'function', handler: 'notification.sendEmail' },
      condition: { field: 'user.notifyEmail', operator: 'eq', value: true }
    },
    {
      id:        'send-sms',
      action:    { type: 'function', handler: 'notification.sendSms' },
      condition: { field: 'user.notifySms', operator: 'eq', value: true }
    }
  ],
  edges: [
    { source: 'register-api',    target: 'save-db'          },
    { source: 'save-db',         target: 'publish-message'   },
    { source: 'publish-message', target: 'send-email'        },
    { source: 'publish-message', target: 'send-sms'          }
  ],

  // ── Schedule: runs every 2 minutes via cron ──
  schedule: {
    cron: '*/2 * * * *'   // every 2 minutes
  }
};

const graphWorkflow = {
  id:   'onboard-user',
  type: 'graph',
  nodes: [
    {
      id:     'register-api',
      action: { type: 'function', handler: 'api.registerUser', saveAs: 'user' }
    },
    {
      id:     'save-db',
      action: { type: 'function', handler: 'db.saveUser' }
    },
    {
      id:     'enrich-profile',
      action: { type: 'function', handler: 'api.enrichProfile', saveAs: 'user' }
    },
    {
      id:     'publish-message',
      action: { type: 'function', handler: 'queue.publishMessage' }
    },
    {
      id:        'send-email',
      action:    { type: 'function', handler: 'notification.sendEmail' },
      condition: { field: 'user.notifyEmail', operator: 'eq', value: true }
    },
    {
      id:        'send-sms',
      action:    { type: 'function', handler: 'notification.sendSms' },
      condition: { field: 'user.notifySms', operator: 'eq', value: true }
    }
  ],
  edges: [
    { source: 'register-api',    target: 'save-db'          },
    { source: 'save-db',         target: 'enrich-profile'   },
    { source: 'enrich-profile',  target: 'publish-message'  },
    { source: 'publish-message', target: 'send-email'        },
    { source: 'publish-message', target: 'send-sms'          },
    { source: 'register-api',    target: 'send-email'        }
  ],

  // ── Schedule: runs every 3 minutes via cron ──
  schedule: {
    cron: '*/3 * * * *'   // every 3 minutes
  }
};


// ── Register all workflows ────────────────────────────────────────────────────
engine.registerWorkflow(circularWorkflow);
engine.registerWorkflow(linearWorkflow);
engine.registerWorkflow(treeWorkflow);
engine.registerWorkflow(graphWorkflow);


// ── Events ───────────────────────────────────────────────────────────────────
engine.on('execution:start', (e) => {
  console.log(`\n[${timestamp()}] [START]   ${e.workflowId} | ${e.id}`);
});

engine.on('node:completed', ({ nodeId, result }) => {
  const status = result.skipped ? 'SKIP' : '✓';
  console.log(`[${timestamp()}] [NODE ${status}]  ${nodeId}`);
});

engine.on('execution:complete', (e) => {
  console.log(`[${timestamp()}] [DONE]    ${e.workflowId} → ${e.status} | ${e.endTime - e.startTime}ms`);
});

engine.on('execution:error', ({ execution, error }) => {
  console.error(`[${timestamp()}] [ERROR]   ${execution.workflowId} → ${error.message}`);
});

function timestamp() {
  return new Date().toLocaleTimeString();
}


// ── Manual trigger on startup then let schedule take over ────────────────────
async function runOnce(workflowId, input) {
  console.log(`\n${'═'.repeat(50)}`);
  console.log(`Manual trigger: ${workflowId}`);
  console.log('═'.repeat(50));
  try {
    await engine.executeWorkflow(workflowId, input);
  } catch (err) {
    console.error(`Manual trigger failed [${workflowId}]:`, err.message);
  }
}

async function start() {

  // ── Trigger each workflow once immediately on startup ──
  await runOnce('process-payment', {
    request:       { accountId: 'ACC-001', amount: 100 },
    maxIterations: 5
  });

  await runOnce('register-user', {
    request: {
      name:  'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      notifyEmail: true,
      notifySms:   true
    }
  });

  await runOnce('register-and-notify', {
    request: {
      name:        'Jane Doe',
      email:       'jane@example.com',
      phone:       '+1234567890',
      notifyEmail: true,
      notifySms:   true
    }
  });

  await runOnce('onboard-user', {
    request: {
      name:        'Bob Smith',
      email:       'bob@example.com',
      phone:       '+9876543210',
      source:      'signup-page',
      notifyEmail: true,
      notifySms:   true
    }
  });

  // ── Schedules are now active — print next fire times ──
  console.log(`\n${'═'.repeat(50)}`);
  console.log('All workflows registered and scheduled:');
  console.log('  process-payment      → every 2 min (interval)');
  console.log('  register-user        → every 3 min (interval)');
  console.log('  register-and-notify  → every 2 min (cron: */2 * * * *)');
  console.log('  onboard-user         → every 3 min (cron: */3 * * * *)');
  console.log('═'.repeat(50));
  console.log('\nScheduler running... Press Ctrl+C to stop.\n');

  // ── Show countdown every 30 seconds ──
  let tick = 0;
  setInterval(() => {
    tick += 30;
    const mins = Math.floor(tick / 60);
    const secs = tick % 60;
    console.log(`[${timestamp()}] Uptime: ${mins}m ${secs}s | Active executions: ${engine.activeExecutions}`);
  }, 30_000);
}

start();