class ProcessPaymentHandler {
  async execute(context, input) {
    const iteration = context['check-balance']?.iteration || 0;

    // Simulate random failure for first 2 attempts, succeed on 3rd
    // In real system this calls Stripe, Razorpay, etc.
    const shouldFail = iteration < 2;

    console.log(`[ProcessPayment] Attempt ${iteration + 1} | ${shouldFail ? 'FAILED' : 'SUCCESS'}`);

    if (shouldFail) {
      return {
        success:   false,
        attempt:   iteration + 1,
        reason:    'Payment gateway timeout',
        retryAt:   new Date().toISOString()
      };
    }

    return {
      success:       true,
      attempt:       iteration + 1,
      transactionId: `TXN-${Date.now()}`,
      amount:        input.request.amount,
      processedAt:   new Date().toISOString()
    };
  }
}

module.exports = ProcessPaymentHandler;