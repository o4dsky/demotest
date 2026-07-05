
const engine = require('../index');

//  Execution order (topological sort):
//
//  register-api → save-db → enrich-profile → publish-message → send-email
//                                                             → send-sms
//
//  send-email has two incoming edges:
//    - register-api  (needs the raw user)
//    - publish-message (needs the message published first)
//  Topological sort ensures both are complete before send-email runs.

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
    // linear chain
    { source: 'register-api',    target: 'save-db'          },
    { source: 'save-db',         target: 'enrich-profile'   },
    { source: 'enrich-profile',  target: 'publish-message'  },

    // publish-message fans out
    { source: 'publish-message', target: 'send-sms'         },
    { source: 'publish-message', target: 'send-email'        },

    // send-email also depends on register-api directly
    // this is what makes it a graph — multiple incoming edges on send-email
    { source: 'register-api',    target: 'send-email'        }
  ]
};

engine.registerWorkflow(graphWorkflow);

// ── Events ──────────────────────────────────────────────────────────────────
engine.on('execution:start', (e) => {
  console.log(`\n[START]    ${e.workflowId} | execution: ${e.id}`);
});

engine.on('node:completed', ({ nodeId, result }) => {
  const status = result.skipped ? 'SKIPPED' : '✓';
  console.log(`[NODE ${status}]  ${nodeId}`);
  if (result.output) {
    console.log(`           output:`, JSON.stringify(result.output, null, 2));
  }
});

engine.on('execution:complete', (e) => {
  console.log(`\n[DONE]     ${e.workflowId} → ${e.status}`);
  console.log(`           duration: ${e.endTime - e.startTime}ms`);
});

engine.on('execution:error', ({ error }) => {
  console.error(`\n[ERROR]    ${error.message}`);
});


// ── Test runner ──────────────────────────────────────────────────────────────
async function run() {
  try {

    // Test 1: full graph — email + sms both fire
    console.log('\n════ Test 1: email + sms ════');
    await engine.executeWorkflow('onboard-user', {
      request: {
        name:        'John Doe',
        email:       'john@example.com',
        phone:       '+1234567890',
        source:      'signup-page',
        notifyEmail: true,
        notifySms:   true
      }
    });

    // Test 2: email only — sms branch skipped
    console.log('\n════ Test 2: email only ════');
    await engine.executeWorkflow('onboard-user', {
      request: {
        name:        'Jane Doe',
        email:       'jane@example.com',
        phone:       null,
        source:      'referral',
        notifyEmail: true,
        notifySms:   false
      }
    });

    // Test 3: sms only — email branch skipped
    console.log('\n════ Test 3: sms only ════');
    await engine.executeWorkflow('onboard-user', {
      request: {
        name:        'Bob Smith',
        email:       'bob@example.com',
        phone:       '+9876543210',
        source:      'mobile-app',
        notifyEmail: false,
        notifySms:   true
      }
    });

  } catch (err) {
    console.error('Run failed:', err.message);
  }
}

run();