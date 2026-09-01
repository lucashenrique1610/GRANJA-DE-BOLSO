import { deriveAccessState, getSupabaseAdminClient, serializeSubscriptionRecord } from './billing-store.js';

function getDateValue(value) {
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export async function listAdminUsersOverview() {
  const adminClient = getSupabaseAdminClient();
  if (!adminClient) {
    throw new Error('Supabase administrativo não configurado.');
  }

  const [
    { data: users, error: usersError },
    { data: granjas, error: granjasError },
    { data: subscriptions, error: subscriptionsError },
    { data: referrals, error: referralsError },
  ] = await Promise.all([
    adminClient
      .from('users')
      .select(
        'id, created_at, full_name, email, phone, app_role, is_divulgador, divulgador_enabled_at, divulgador_codigo, indicado_por_codigo',
      )
      .order('created_at', { ascending: false }),
    adminClient
      .from('granjas')
      .select('id, user_id, farm_name, city, state')
      .order('created_at', { ascending: false }),
    adminClient
      .from('user_subscriptions')
      .select('*')
      .order('updated_at', { ascending: false }),
    adminClient
      .from('divulgador_referrals')
      .select('*'),
  ]);

  if (usersError) {
    throw usersError;
  }

  if (granjasError) {
    throw granjasError;
  }

  if (subscriptionsError) {
    throw subscriptionsError;
  }

  if (referralsError) {
    throw referralsError;
  }

  const granjaByUserId = new Map();
  for (const granja of granjas || []) {
    if (!granjaByUserId.has(granja.user_id)) {
      granjaByUserId.set(granja.user_id, granja);
    }
  }

  const subscriptionByUserId = new Map();
  for (const subscription of subscriptions || []) {
    if (!subscriptionByUserId.has(subscription.user_id)) {
      subscriptionByUserId.set(subscription.user_id, subscription);
    }
  }

  const referralsByDivulgadorId = new Map();
  for (const referral of referrals || []) {
    const bucket = referralsByDivulgadorId.get(referral.divulgador_user_id) ?? [];
    bucket.push(referral);
    referralsByDivulgadorId.set(referral.divulgador_user_id, bucket);
  }

  const rows = (users || []).map((user) => {
    const granja = granjaByUserId.get(user.id) || null;
    const subscription = subscriptionByUserId.get(user.id) || null;
    const access = deriveAccessState(subscription, user);
    const referralsDoUsuario = referralsByDivulgadorId.get(user.id) ?? [];

    let divulgadorMetrics = undefined;
    if (Boolean(user.is_divulgador)) {
      const totalCadastrados = referralsDoUsuario.length;
      const totalAssinaram = referralsDoUsuario.filter((r) => Boolean(r.assinou_plano)).length;
      const receitaCents = referralsDoUsuario.reduce(
        (acc, r) => acc + (typeof r.valor_assinatura_cents === 'number' ? r.valor_assinatura_cents : 0),
        0,
      );

      // Calcular métricas de trial (simplificado - poderia usar RPC também)
      const userIdsIndicados = referralsDoUsuario.map((r) => r.indicado_user_id);
      const subscriptionsIndicados = (subscriptions || []).filter((s) =>
        userIdsIndicados.includes(s.user_id)
      );

      const totalEmTeste = referralsDoUsuario.filter((r) => {
        if (r.assinou_plano) return false;
        const sub = subscriptionsIndicados.find((s) => s.user_id === r.indicado_user_id);
        return sub?.status === 'trialing' && sub.trial_ends_at && new Date(sub.trial_ends_at) > new Date();
      }).length;

      const totalApenasTesteNaoAssinou = referralsDoUsuario.filter((r) => {
        if (r.assinou_plano) return false;
        const sub = subscriptionsIndicados.find((s) => s.user_id === r.indicado_user_id);
        if (!sub) return true; // Sem assinatura conta como "só teste não assinou"
        return ['trial_expired', 'canceled', 'incomplete_expired', 'unpaid'].includes(sub.status) ||
               (sub.status === 'trialing' && (!sub.trial_ends_at || new Date(sub.trial_ends_at) <= new Date()));
      }).length;

      divulgadorMetrics = {
        totalIndicadosCadastrados: totalCadastrados,
        totalQueAssinaram: totalAssinaram,
        totalEmTeste,
        totalApenasTesteNaoAssinou,
        receitaGeradaCents: receitaCents,
      };
    }

    return {
      id: user.id,
      createdAt: user.created_at || null,
      fullName: user.full_name || 'Sem nome',
      email: user.email || '',
      phone: user.phone || null,
      appRole: user.app_role || 'usuario',
      isDivulgador: Boolean(user.is_divulgador),
      divulgadorEnabledAt: user.divulgador_enabled_at || null,
      divulgadorCodigo: user.divulgador_codigo ?? null,
      indicadoPorCodigo: user.indicado_por_codigo ?? null,
      divulgadorMetrics,
      farm: granja
        ? {
            id: granja.id,
            name: granja.farm_name || 'Sem granja',
            city: granja.city || null,
            state: granja.state || null,
          }
        : null,
      subscription: serializeSubscriptionRecord(subscription),
      access,
    };
  });

  rows.sort((a, b) => getDateValue(b.createdAt) - getDateValue(a.createdAt));

  const totalIndicadosCadastrados = (referrals || []).length;
  const totalIndicadosAssinaram = (referrals || []).filter((r) => Boolean(r.assinou_plano)).length;
  const receitaTotalReferralCents = (referrals || []).reduce(
    (acc, r) => acc + (typeof r.valor_assinatura_cents === 'number' ? r.valor_assinatura_cents : 0),
    0,
  );

  // Calcular métricas globais de trial
  const userIdsIndicados = (referrals || []).map((r) => r.indicado_user_id);
  const subscriptionsIndicados = (subscriptions || []).filter((s) =>
    userIdsIndicados.includes(s.user_id)
  );

  const totalIndicadosEmTeste = (referrals || []).filter((r) => {
    if (r.assinou_plano) return false;
    const sub = subscriptionsIndicados.find((s) => s.user_id === r.indicado_user_id);
    return sub?.status === 'trialing' && sub.trial_ends_at && new Date(sub.trial_ends_at) > new Date();
  }).length;

  const totalIndicadosApenasTesteNaoAssinou = (referrals || []).filter((r) => {
    if (r.assinou_plano) return false;
    const sub = subscriptionsIndicados.find((s) => s.user_id === r.indicado_user_id);
    if (!sub) return true;
    return ['trial_expired', 'canceled', 'incomplete_expired', 'unpaid'].includes(sub.status) ||
           (sub.status === 'trialing' && (!sub.trial_ends_at || new Date(sub.trial_ends_at) <= new Date()));
  }).length;

  const summary = {
    totalUsers: rows.length,
    totalAdmins: rows.filter((row) => row.appRole === 'admin').length,
    totalDivulgadores: rows.filter((row) => row.isDivulgador).length,
    totalActiveSubscriptions: rows.filter((row) => row.subscription?.status === 'active').length,
    totalTrialActive: rows.filter((row) => row.access.reason === 'trial_active').length,
    totalIndicadosCadastrados,
    totalIndicadosAssinaram,
    totalIndicadosEmTeste,
    totalIndicadosApenasTesteNaoAssinou,
    receitaTotalReferralCents,
  };

  return {
    summary,
    users: rows,
  };
}
