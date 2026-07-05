class VerifyPaymentHandler {
  async execute(context, input) {
    const paymentResult = context['process-payment'];

    if (!paymentResult) {
      throw new Error('No payment result in context');
    }

    console.log(`[VerifyPayment] Success: ${paymentResult.success} | Attempt: ${paymentResult.attempt}`);

    return {
      verified:      paymentResult.success,
      transactionId: paymentResult.transactionId || null,
      attempt:       paymentResult.attempt,
      verifiedAt:    new Date().toISOString()
    };
  }
}

module.exports = VerifyPaymentHandler;