class EnrichProfileHandler {
  async execute(context, input) {
    const user = context.user || input.user;
    if (!user) throw new Error('No user in context');

    // Dummy enrichment — in real system this would call
    // a third-party API (clearbit, fullcontact, etc.)
    const enriched = {
      ...user,
      plan:       'free',
      source:     input.request?.source || 'direct',
      enrichedAt: new Date().toISOString(),
      metadata: {
        timezone: 'UTC',
        locale:   'en-US'
      }
    };

    console.log(`[EnrichProfile] Enriched user: ${user.name}`);
    return enriched;
  }
}

module.exports = EnrichProfileHandler;