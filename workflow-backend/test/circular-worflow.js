require('dotenv').config();

const engine = require('../index');

//  Loops until verify-payment returns success === true
//  or maxIterations is reached
//
//  check-balance ──► process-payment ──► verify-payment
//        ▲                                     │
//        └─────────────────────────────────────┘
//
//  Iteration 1: process-payment fails → loops back
//  Iteration 2: process-payment fails → loops back
//  Iteration 3: process-payment succeeds → exits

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
      id:          'verify-payment',
      action:      { type: 'function', handler: 'payment.verifyPayment' },
      // exit condition — stop looping when payment is verified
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
    { source: 'verify-payment',  target: 'check-balance'   }  // loop back
  ]
};

engine.registerWorkflow(circularWorkflow);

// ── Events ───────────────────────────────────────────────────────────────────
engine.on('execution:start', (e) => {
  console.log(`\n[START]   ${e.workflowId} | execution: ${e.id}`);
});

engine.on('node:completed', ({ nodeId, result }) => {
  console.log(`[NODE ✓]  ${nodeId}`);
  if (result.output) {
    console.log(`          output:`, JSON.stringify(result.output, null, 2));
  }
});

engine.on('execution:complete', (e) => {
  console.log(`\n[DONE]    ${e.workflowId} → ${e.status}`);
  console.log(`          duration: ${e.endTime - e.startTime}ms`);

  // Print final payment result
  const verify = e.results.get('verify-payment');
  if (verify?.output?.verified) {
    console.log(`\n✓ Payment successful!`);
    console.log(`  Transaction ID : ${e.context['process-payment']?.transactionId}`);
    console.log(`  Attempts       : ${verify.output.attempt}`);
    console.log(`  Verified at    : ${verify.output.verifiedAt}`);
  } else {
    console.log(`\n✗ Payment failed after max attempts`);
  }
});

engine.on('execution:error', ({ error }) => {
  console.error(`\n[ERROR]   ${error.message}`);
});


// ── Test runner ───────────────────────────────────────────────────────────────
async function run() {
  try {

    // Test 1: succeeds on 3rd attempt (maxIterations: 5)
    console.log('\n════ Test 1: succeeds on attempt 3 ════');
    await engine.executeWorkflow('process-payment', {
      request: {
        accountId: 'ACC-001',
        amount:    100
      },
      maxIterations: 5   // circular engine reads this
    });

    // Test 2: hits max iterations without success
    console.log('\n════ Test 2: max iterations reached ════');
    await engine.executeWorkflow('process-payment', {
      request: {
        accountId: 'ACC-002',
        amount:    100
      },
      maxIterations: 2   // only 2 iterations — both fail
    });

    // Test 3: insufficient balance — fails at check-balance
    console.log('\n════ Test 3: insufficient balance ════');
    await engine.executeWorkflow('process-payment', {
      request: {
        accountId: 'ACC-003',
        amount:    9999   // more than dummy balance of $500
      },
      maxIterations: 3
    });

  } catch (err) {
    console.error('Run failed:', err.message);
  }
}

run();