import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  authResult: {
    requestClient: {},
    user: { id: 'user-1' },
    profile: {},
  },
  getSubscriptionRowForUser: vi.fn(),
  getPublicBillingPlans: vi.fn(),
  deriveAccessState: vi.fn(),
  getStripeClient: vi.fn(),
  normalizeSubscriptionRecord: vi.fn(),
  serializeSubscriptionRecord: vi.fn(),
}));

vi.mock('../../server/auth.js', () => ({
  withAuth: (handler) => (req, res, ctx) => handler(req, res, mocks.authResult, ctx),
}));
vi.mock('../../server/observability.js', () => ({
  withObservability: (handler) => handler,
}));
vi.mock('../../server/billing-config.js', () => ({
  getPublicBillingPlans: mocks.getPublicBillingPlans,
}));
vi.mock('../../server/billing-store.js', () => ({
  deriveAccessState: mocks.deriveAccessState,
  getStripeClient: mocks.getStripeClient,
  getSubscriptionRowForUser: mocks.getSubscriptionRowForUser,
  normalizeSubscriptionRecord: mocks.normalizeSubscriptionRecord,
  serializeSubscriptionRecord: mocks.serializeSubscriptionRecord,
}));

const { default: handler } = await import('./subscription-status.js');

describe('GET /api/billing/subscription-status', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('retorna erro explícito quando não consegue consultar a tabela de assinaturas', async () => {
    mocks.getSubscriptionRowForUser.mockRejectedValue(
      new Error('relation "user_subscriptions" does not exist'),
    );
    const res = {
      setHeader: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const ctx = {
      requestId: 'request-1',
      error: vi.fn(),
      warn: vi.fn(),
    };

    await handler({ method: 'GET' }, res, ctx);

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      error:
        'Não foi possível consultar os dados da assinatura. Verifique se as migrations de cobrança foram aplicadas no Supabase.',
      requestId: 'request-1',
    });
    expect(ctx.error).toHaveBeenCalledWith(
      'billing.subscription_read_failed',
      expect.any(Error),
    );
    expect(mocks.deriveAccessState).not.toHaveBeenCalled();
  });
});
