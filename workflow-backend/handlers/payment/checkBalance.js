class CheckBalanceHandler {
  async execute(context, input) {
    const { amount, accountId } = input.request;

    // Dummy balance check
    const balance = 500; // pretend this comes from a bank API

    console.log(`[CheckBalance] Account: ${accountId} | Balance: $${balance} | Required: $${amount}`);

    if (balance < amount) {
      throw new Error(`Insufficient balance: $${balance} available, $${amount} required`);
    }

    return {
      accountId,
      balance,
      amount,
      balanceCheckedAt: new Date().toISOString()
    };
  }
}

module.exports = CheckBalanceHandler;