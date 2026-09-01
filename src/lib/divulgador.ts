import { supabase } from '@/lib/supabase';
import { getMyUser } from '@/lib/supabase';
import type {
  ValidarCodigoDivulgadorResult,
  RegistrarIndicacaoResult,
  DivulgadorMetricasDashboard,
  DivulgadorFullDashboard,
  DivulgadorReferralListItem,
  DivulgadorProfileInfo,
  ReferralOriginInfo,
  DivulgadorIndicadoBillingStatus,
} from '@/types';

export interface MyDivulgadorProfile extends DivulgadorProfileInfo, ReferralOriginInfo {}

export async function getMyDivulgadorProfile(): Promise<MyDivulgadorProfile> {
  const user = await getMyUser();

  if (!user) {
    return {
      isDivulgador: false,
      divulgadorCodigo: null,
      divulgadorEnabledAt: null,
      indicadoPorUserId: null,
      indicadoPorCodigo: null,
    };
  }

  const row = user as Record<string, unknown>;

  return {
    isDivulgador: Boolean(row.is_divulgador),
    divulgadorCodigo: typeof row.divulgador_codigo === 'string' && row.divulgador_codigo.trim() ? row.divulgador_codigo : null,
    divulgadorEnabledAt: typeof row.divulgador_enabled_at === 'string' ? row.divulgador_enabled_at : null,
    indicadoPorUserId: typeof row.indicado_por_user_id === 'string' ? row.indicado_por_user_id : null,
    indicadoPorCodigo: typeof row.indicado_por_codigo === 'string' && row.indicado_por_codigo.trim() ? row.indicado_por_codigo : null,
  };
}

export async function validarCodigoDivulgador(
  codigo: string,
): Promise<ValidarCodigoDivulgadorResult> {
  if (!supabase) {
    throw new Error('Cliente Supabase indisponivel. Tente novamente em alguns segundos.');
  }

  const { data, error } = await supabase.rpc('validar_codigo_divulgador', {
    p_codigo: codigo,
  });

  if (error) {
    throw error;
  }

  const row = (data ?? [])[0] ?? null;

  if (!row) {
    return {
      valido: false,
      codigoFormatado: null,
      divulgadorUserId: null,
      divulgadorNome: null,
      mensagem: 'Nao foi possivel validar o codigo. Tente novamente.',
    };
  }

  return {
    valido: Boolean(row.valido),
    codigoFormatado: row.codigo_formatado ?? null,
    divulgadorUserId: row.divulgador_user_id ?? null,
    divulgadorNome: row.divulgador_nome ?? null,
    mensagem: String(row.mensagem ?? ''),
  };
}

export async function registrarIndicacao(
  codigo: string,
): Promise<RegistrarIndicacaoResult> {
  if (!supabase) {
    throw new Error('Cliente Supabase indisponivel. Efetue login novamente.');
  }

  const { data, error } = await supabase.rpc('registrar_indicacao', {
    p_codigo_divulgador: codigo,
  });

  if (error) {
    throw error;
  }

  const row = (data ?? [])[0] ?? null;

  if (!row) {
    return {
      sucesso: false,
      mensagem: 'Nao foi possivel registrar a indicacao. Tente novamente.',
      divulgadorNome: null,
      codigoAplicado: null,
    };
  }

  return {
    sucesso: Boolean(row.sucesso),
    mensagem: String(row.mensagem ?? ''),
    divulgadorNome: row.divulgador_nome ?? null,
    codigoAplicado: row.codigo_aplicado ?? null,
  };
}

export async function getDivulgadorMetricas(): Promise<DivulgadorMetricasDashboard | null> {
  if (!supabase) {
    throw new Error('Cliente Supabase indisponivel. Efetue login novamente.');
  }

  const { data, error } = await supabase.rpc('divulgador_minhas_metricas');

  if (error) {
    // Se o erro for por não ser divulgador, retornar null silenciosamente
    if (error.message?.includes('nao e um divulgador') || error.code === '42501') {
      return null;
    }
    throw error;
  }

  const row = (data ?? [])[0] ?? null;

  if (!row) {
    return null;
  }

  return {
    codigo: String(row.codigo ?? ''),
    dataAtivacao: row.data_ativacao ?? null,
    totalIndicadosCadastrados: Number(row.total_indicados_cadastrados ?? 0),
    totalQueAssinaram: Number(row.total_que_assinaram ?? 0),
    totalEmTeste: Number(row.total_em_teste ?? 0),
    totalApenasTesteNaoAssinou: Number(row.total_apenas_teste_nao_assinou ?? 0),
    receitaGeradaCents: Number(row.receita_gerada_cents ?? 0),
  };
}

export async function getDivulgadorListaIndicados(): Promise<DivulgadorReferralListItem[]> {
  if (!supabase) {
    throw new Error('Cliente Supabase indisponivel. Efetue login novamente.');
  }

  // Usar RPC SECURITY DEFINER para bypassar RLS de user_subscriptions
  const { data, error } = await supabase.rpc('divulgador_lista_indicados');

  if (error) {
    // Se o erro for por não ser divulgador, retornar array vazio silenciosamente
    if (error.message?.includes('nao e um divulgador') || error.code === '42501') {
      return [];
    }
    throw error;
  }

  const referrals = (data ?? []) as Array<{
    id: string;
    indicado_user_id: string;
    indicado_nome: string;
    indicado_email: string;
    codigo_usado: string;
    data_cadastro_indicado: string;
    assinou_plano: boolean;
    data_assinatura: string | null;
    plano_assinado: string | null;
    valor_assinatura_cents: number | null;
    status_billing: string;
    trial_ends_at: string | null;
    dias_restantes_teste: number | null;
  }>;

  return referrals.map((r) => ({
    id: r.id,
    indicadoUserId: r.indicado_user_id,
    indicadoNome: r.indicado_nome?.trim() ? r.indicado_nome : 'Sem nome',
    indicadoEmail: r.indicado_email?.trim() ? r.indicado_email : 'Sem e-mail',
    codigoUsado: r.codigo_usado,
    dataCadastroIndicado: r.data_cadastro_indicado,
    assinouPlano: Boolean(r.assinou_plano),
    dataAssinatura: r.data_assinatura ?? null,
    planoAssinado: r.plano_assinado ?? null,
    valorAssinaturaCents:
      typeof r.valor_assinatura_cents === 'number' ? r.valor_assinatura_cents : null,
    statusBilling: r.status_billing as DivulgadorIndicadoBillingStatus,
    trialEndsAt: r.trial_ends_at,
    diasRestantesTeste: r.dias_restantes_teste,
  }));
}

export async function getDivulgadorFullDashboard(): Promise<DivulgadorFullDashboard | null> {
  const [metricas, indicados] = await Promise.all([
    getDivulgadorMetricas(),
    getDivulgadorListaIndicados(),
  ]);

  if (!metricas) {
    return null;
  }

  return {
    ...metricas,
    indicados,
  };
}

export async function gerarProprioCodigoDivulgador(): Promise<{ sucesso: boolean; mensagem: string; codigoGerado: string | null }> {
  if (!supabase) {
    throw new Error('Cliente Supabase indisponivel. Efetue login novamente.');
  }

  const { data, error } = await supabase.rpc('divulgador_gerar_proprio_codigo');

  if (error) {
    throw error;
  }

  const row = (data ?? [])[0] ?? null;

  if (!row) {
    return {
      sucesso: false,
      mensagem: 'Nao foi possivel gerar o codigo. Tente novamente.',
      codigoGerado: null,
    };
  }

  return {
    sucesso: Boolean(row.sucesso),
    mensagem: String(row.mensagem ?? ''),
    codigoGerado: row.codigo_gerado ?? null,
  };
}
