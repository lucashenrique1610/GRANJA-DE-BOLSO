import React, { useEffect, useMemo, useState } from 'react';
import {
  Megaphone,
  Copy,
  Check,
  Users,
  Hourglass,
  CheckCircle2,
  AlertTriangle,
  Filter,
  Calendar,
  Mail,
  User as UserIcon,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import {
  getDivulgadorFullDashboard,
  getMyDivulgadorProfile,
  gerarProprioCodigoDivulgador,
} from '@/lib/divulgador';
import type {
  DivulgadorFullDashboard,
  DivulgadorReferralListItem,
  DivulgadorIndicadoBillingStatus,
} from '@/types';

type FiltroStatus = 'todos' | 'trial_active' | 'assinou' | 'trial_expired_nao_assinou';

const STATUS_LABEL: Record<DivulgadorIndicadoBillingStatus, string> = {
  trial_active: 'Em teste',
  trial_expired_nao_assinou: 'Não assinou',
  assinou: 'Assinou',
  sem_info: 'Sem informação',
};

const STATUS_BADGE_CLASS: Record<DivulgadorIndicadoBillingStatus, string> = {
  trial_active:
    'rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-800',
  trial_expired_nao_assinou:
    'rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-red-700',
  assinou:
    'rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-700',
  sem_info:
    'rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-600',
};

const FILTROS: Array<{ id: FiltroStatus; label: string; icon?: React.ReactNode }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'trial_active', label: 'Em teste', icon: <Hourglass className="w-4 h-4" /> },
  { id: 'assinou', label: 'Assinaram', icon: <CheckCircle2 className="w-4 h-4" /> },
  {
    id: 'trial_expired_nao_assinou',
    label: 'Não assinaram',
    icon: <AlertTriangle className="w-4 h-4" />,
  },
];

function formatarData(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatarValorReais(cents: number | null): string {
  if (cents === null || cents === undefined) return '—';
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

const DivulgadoresPage: React.FC = () => {
  const { toast } = useToast();
  const [dashboard, setDashboard] = useState<DivulgadorFullDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiouCodigo, setCopiouCodigo] = useState(false);
  const [copiouLink, setCopiouLink] = useState(false);
  const [filtro, setFiltro] = useState<FiltroStatus>('todos');
  const [isDivulgador, setIsDivulgador] = useState<boolean | null>(null);
  const [semCodigo, setSemCodigo] = useState(false);
  const [isGerandoCodigo, setIsGerandoCodigo] = useState(false);

  const gerarCodigo = async () => {
    try {
      setIsGerandoCodigo(true);
      setError(null);
      
      const resultado = await gerarProprioCodigoDivulgador();
      
      if (resultado.sucesso) {
        setSemCodigo(false);
        toast({ 
          variant: 'success', 
          title: 'Código gerado!', 
          description: resultado.mensagem 
        });
        // Recarregar os dados — o código agora estará em users.divulgador_codigo
        // e será o mesmo exibido no painel ADM
        await carregarDados();
      } else {
        setError(resultado.mensagem);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erro ao gerar código.';
      console.error('Erro ao gerar código:', err);
      setError(message);
    } finally {
      setIsGerandoCodigo(false);
    }
  };

  const carregarDados = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSemCodigo(false);
      
      const profile = await getMyDivulgadorProfile();
      
      if (!profile.isDivulgador) {
        setIsDivulgador(false);
        setDashboard(null);
        return;
      }
      
      setIsDivulgador(true);
      
      // Divulgador ativo mas sem código → exibir tela de geração
      // O código gerado aqui é gravado em users.divulgador_codigo,
      // a mesma coluna que o painel ADM exibe — sempre iguais.
      if (!profile.divulgadorCodigo) {
        setSemCodigo(true);
        return;
      }
      
      const data = await getDivulgadorFullDashboard();
      setDashboard(data);
    } catch (err) {
      console.error('Erro:', err);
      setError('Erro ao carregar dados: ' + (err instanceof Error ? err.message : 'Erro desconhecido'));
      setIsDivulgador(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const linkCompartilhavel = useMemo(() => {
    if (!dashboard?.codigo) return '';
    const base =
      typeof window !== 'undefined'
        ? `${window.location.protocol}//${window.location.host}`
        : 'https://granjadebolso.online';
    return `${base}/?ref=${encodeURIComponent(dashboard.codigo)}`;
  }, [dashboard?.codigo]);

  const indicadosFiltrados = useMemo<DivulgadorReferralListItem[]>(() => {
    const base = dashboard?.indicados ?? [];
    if (filtro === 'todos') return base;
    return base.filter((i: DivulgadorReferralListItem) => i.statusBilling === filtro);
  }, [dashboard?.indicados, filtro]);

  const copiarParaAreaTransferencia = async (
    texto: string,
    sucesso: string,
    setFlag: (v: boolean) => void,
  ) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
      } else {
        const ta = document.createElement('textarea');
        ta.value = texto;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setFlag(true);
      toast({ variant: 'success', title: 'Copiado!', description: sucesso });
      window.setTimeout(() => setFlag(false), 2200);
    } catch (err) {
      toast({
        variant: 'error',
        title: 'Não foi possível copiar',
        description: 'Selecione e copie manualmente.',
      });
    }
  };

  const metricas = dashboard;

  return (
    <div className="app-section">
      <div className="max-w-7xl mx-auto space-y-6">
        <section className="app-section-card">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="app-section-badge flex items-center gap-2">
                <Megaphone className="w-4 h-4" />
                Programa de Divulgação
              </span>
              {metricas?.dataAtivacao && (
                <span className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 font-semibold">
                  <Calendar className="w-4 h-4" />
                  Ativo desde {formatarData(metricas.dataAtivacao)}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="max-w-3xl">
                <h1 className="app-section-title">Seu Painel de Divulgador</h1>
                <p className="app-section-description">
                  Compartilhe seu código de indicação e acompanhe em tempo real quem
                  se cadastrou, está em período de teste e quem já assinou um plano.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                onClick={carregarDados}
                disabled={isLoading}
              >
                Atualizar
              </Button>
            </div>
          </div>

          {isLoading && !dashboard && (
            <div className="min-h-[280px] flex items-center justify-center mt-6">
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-brand-primary animate-spin" />
                <p className="text-sm font-semibold">Carregando seu painel de divulgador...</p>
              </div>
            </div>
          )}

          {!isLoading && error && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <AlertTriangle className="w-12 h-12 mx-auto text-red-600 mb-3" />
              <h3 className="text-lg font-bold text-red-800 mb-1">
                Não foi possível carregar os dados
              </h3>
              <p className="text-sm text-red-700 mb-4">{error}</p>
              <Button variant="primary" size="sm" onClick={carregarDados}>
                Tentar novamente
              </Button>
            </div>
          )}

          {!isLoading && isDivulgador === false && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
              <XCircle className="w-14 h-14 mx-auto text-slate-400 mb-4" />
              <h3 className="text-xl font-bold text-slate-800 mb-2">
                Você ainda não é um divulgador
              </h3>
              <p className="text-sm text-slate-600 mb-6 max-w-md mx-auto">
                O programa de divulgação está disponível para usuários selecionados. 
                Entre em contato com a administração para saber como participar.
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button variant="primary" size="sm" onClick={carregarDados}>
                  Verificar novamente
                </Button>
              </div>
            </div>
          )}

          {/* Divulgador ativo sem código: tela para gerar */}
          {!isLoading && isDivulgador === true && semCodigo && (
            <div className="mt-6 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-yellow-50/50 p-8 text-center">
              <div className="w-16 h-16 rounded-3xl bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <Megaphone className="w-8 h-8 text-amber-700" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">
                Gere seu código de divulgador
              </h3>
              <p className="text-sm text-slate-600 mb-2 max-w-md mx-auto">
                Você foi habilitado como divulgador! Gere agora seu código único para
                começar a indicar pessoas.
              </p>
              <p className="text-xs text-slate-500 mb-6 max-w-md mx-auto font-semibold">
                ⚡ O código gerado aqui é o mesmo exibido no painel administrativo.
              </p>
              <Button
                variant="primary"
                size="sm"
                icon={isGerandoCodigo ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Megaphone className="w-4 h-4" />}
                onClick={gerarCodigo}
                disabled={isGerandoCodigo}
              >
                {isGerandoCodigo ? 'Gerando código...' : 'Gerar meu código'}
              </Button>
            </div>
          )}

          {/* Erro genérico para divulgador ativo */}
          {!isLoading && isDivulgador === true && !semCodigo && error && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <AlertTriangle className="w-12 h-12 mx-auto text-red-600 mb-3" />
              <h3 className="text-lg font-bold text-red-800 mb-1">
                Erro
              </h3>
              <p className="text-sm text-red-700 mb-4">{error}</p>
              <Button variant="primary" size="sm" onClick={carregarDados}>
                Tentar novamente
              </Button>
            </div>
          )}

          {!isLoading && isDivulgador === true && !semCodigo && dashboard && (
            <div className="mt-6 space-y-8">
              <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-yellow-50/50 p-5">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-amber-800">
                  <Megaphone className="h-3.5 w-3.5" />
                  Seu código de indicação
                </div>
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-5 py-4 font-mono text-xl sm:text-2xl font-black tracking-widest text-slate-900 shadow-inner">
                        {dashboard.codigo}
                      </div>
                      <Button
                        variant={copiouCodigo ? 'primary' : 'secondary'}
                        size="sm"
                        icon={
                          copiouCodigo ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )
                        }
                        onClick={() =>
                          copiarParaAreaTransferencia(
                            dashboard.codigo,
                            `Código ${dashboard.codigo} copiado para a área de transferência.`,
                            setCopiouCodigo,
                          )
                        }
                      >
                        {copiouCodigo ? 'Copiado!' : 'Copiar código'}
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-slate-500 font-black">
                      Link compartilhável
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                      <code className="text-xs sm:text-sm break-all text-slate-700 bg-white rounded-xl px-4 py-3 border border-slate-200 flex-1">
                        {linkCompartilhavel}
                      </code>
                      <Button
                        variant="primary"
                        size="sm"
                        icon={
                          copiouLink ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )
                        }
                        onClick={() =>
                          copiarParaAreaTransferencia(
                            linkCompartilhavel,
                            'Link de indicação copiado. Compartilhe com seus contatos!',
                            setCopiouLink,
                          )
                        }
                      >
                        {copiouLink ? 'Copiado!' : 'Copiar link'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="kpi-card rounded-3xl border border-sky-100 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">
                      Usaram seu código
                    </span>
                    <div className="w-9 h-9 rounded-2xl bg-sky-100 flex items-center justify-center text-sky-600">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-slate-900 tabular-nums leading-none">
                    {metricas.totalIndicadosCadastrados}
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-semibold">
                    cadastros realizados
                  </p>
                </div>

                <div className="kpi-card rounded-3xl border border-amber-100 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">
                      Em período de teste
                    </span>
                    <div className="w-9 h-9 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700">
                      <Hourglass className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-amber-700 tabular-nums leading-none">
                    {metricas.totalEmTeste}
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-semibold">
                    ativos agora no trial
                  </p>
                </div>

                <div className="kpi-card rounded-3xl border border-emerald-100 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">
                      Assinaram
                    </span>
                    <div className="w-9 h-9 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-emerald-700 tabular-nums leading-none">
                    {metricas.totalQueAssinaram}
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-semibold">
                    planos pagos convertidos
                  </p>
                </div>

                <div className="kpi-card rounded-3xl border border-red-100 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">
                      Só teste, não assinou
                    </span>
                    <div className="w-9 h-9 rounded-2xl bg-red-100 flex items-center justify-center text-red-700">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-red-700 tabular-nums leading-none">
                    {metricas.totalApenasTesteNaoAssinou}
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-semibold">
                    teste expirado sem conversão
                  </p>
                </div>
              </section>

              {/* Verificação de consistência das métricas */}
              <div className="text-xs text-slate-500 font-medium">
                <span className="text-slate-400">Soma das categorias: </span>
                <span className="font-semibold tabular-nums">
                  {metricas.totalEmTeste + metricas.totalQueAssinaram + metricas.totalApenasTesteNaoAssinou}
                </span>
                <span className="text-slate-400"> de </span>
                <span className="font-semibold tabular-nums">{metricas.totalIndicadosCadastrados}</span>
                <span className="text-slate-400"> cadastrados</span>
                {metricas.totalIndicadosCadastrados !==
                  (metricas.totalEmTeste + metricas.totalQueAssinaram + metricas.totalApenasTesteNaoAssinou) && (
                  <span className="ml-2 text-amber-600 font-semibold">
                    ⚠️ Soma não fecha - verificar dados
                  </span>
                )}
              </div>

              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                      <Users className="w-5 h-5 text-slate-700" />
                      Indicados
                      <span className="text-sm font-bold text-slate-500">
                        ({indicadosFiltrados.length} de {dashboard.indicados.length})
                      </span>
                    </h2>
                    <p className="text-sm text-slate-600 mt-1 font-medium">
                      Acompanhe cada indicação individualmente.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-black uppercase tracking-[0.14em]">
                      <Filter className="w-3.5 h-3.5" />
                      Filtrar
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {FILTROS.map((f) => (
                        <Button
                          key={f.id}
                          variant={filtro === f.id ? 'primary' : 'ghost'}
                          size="sm"
                          icon={f.icon}
                          onClick={() => setFiltro(f.id)}
                        >
                          {f.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {indicadosFiltrados.length === 0 ? (
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center">
                    <Users className="w-14 h-14 mx-auto text-slate-400 mb-4" />
                    <h3 className="text-lg font-black text-slate-800 mb-1">
                      {filtro === 'todos'
                        ? 'Você ainda não tem indicações'
                        : 'Nenhum indicado corresponde ao filtro'}
                    </h3>
                    <p className="text-sm text-slate-600 font-medium">
                      {filtro === 'todos'
                        ? 'Compartilhe seu código para começar a acompanhar suas indicações aqui.'
                        : 'Tente selecionar outro filtro.'}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-3xl border border-slate-200 overflow-hidden bg-white">
                    <div className="hidden md:block">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr>
                            <th className="text-left px-5 py-4 font-black uppercase tracking-wide text-[11px]">Nome</th>
                            <th className="text-left px-5 py-4 font-black uppercase tracking-wide text-[11px]">E-mail</th>
                            <th className="text-left px-5 py-4 font-black uppercase tracking-wide text-[11px]">Status</th>
                            <th className="text-left px-5 py-4 font-black uppercase tracking-wide text-[11px]">Cadastrado em</th>
                            <th className="text-left px-5 py-4 font-black uppercase tracking-wide text-[11px]">Plano</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {indicadosFiltrados.map((i: DivulgadorReferralListItem) => (
                            <tr
                              key={i.id}
                              className="text-slate-800 hover:bg-slate-50 transition-colors"
                            >
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                    <UserIcon className="w-5 h-5" />
                                  </div>
                                  <span className="font-bold">{i.indicadoNome}</span>
                                </div>
                              </td>
                              <td className="px-5 py-4">
                                <span className="inline-flex items-center gap-1.5 text-slate-600 text-xs font-semibold">
                                  <Mail className="w-3.5 h-3.5" />
                                  {i.indicadoEmail}
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex flex-col gap-1">
                                  <span className={STATUS_BADGE_CLASS[i.statusBilling]}>
                                    {STATUS_LABEL[i.statusBilling]}
                                  </span>
                                  {i.statusBilling === 'trial_active' && i.diasRestantesTeste !== null && (
                                    <span className="text-xs text-amber-700 font-bold">
                                      {i.diasRestantesTeste} dia
                                      {i.diasRestantesTeste === 1 ? '' : 's'} restantes
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-5 py-4 text-slate-600 text-xs font-semibold">
                                <span className="inline-flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {formatarData(i.dataCadastroIndicado)}
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                {i.assinouPlano ? (
                                  <div className="flex flex-col gap-0.5">
                                    <span className="font-black text-slate-900">
                                      {i.planoAssinado || 'Plano pago'}
                                    </span>
                                    <span className="text-xs text-emerald-700 font-bold">
                                      {formatarValorReais(i.valorAssinaturaCents)}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-slate-400 text-xs font-bold">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="md:hidden divide-y divide-slate-100">
                      {indicadosFiltrados.map((i: DivulgadorReferralListItem) => (
                        <div key={i.id} className="p-5 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                <UserIcon className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 truncate">
                                  {i.indicadoNome}
                                </p>
                                <p className="text-xs text-slate-500 truncate flex items-center gap-1 font-semibold">
                                  <Mail className="w-3 h-3 shrink-0" />
                                  {i.indicadoEmail}
                                </p>
                              </div>
                            </div>
                            <span className={STATUS_BADGE_CLASS[i.statusBilling] + ' shrink-0 text-[10px]'}>
                              {STATUS_LABEL[i.statusBilling]}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <div className="text-slate-500 uppercase tracking-wider font-black mb-1 text-[10px]">
                                Cadastro
                              </div>
                              <div className="text-slate-800 font-bold flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatarData(i.dataCadastroIndicado)}
                              </div>
                            </div>
                            <div>
                              <div className="text-slate-500 uppercase tracking-wider font-black mb-1 text-[10px]">
                                Plano
                              </div>
                              {i.assinouPlano ? (
                                <div className="text-slate-800 space-y-0.5">
                                  <div className="font-bold truncate">
                                    {i.planoAssinado || 'Plano pago'}
                                  </div>
                                  <div className="text-emerald-700 font-bold">
                                    {formatarValorReais(i.valorAssinaturaCents)}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-slate-400 font-bold">—</div>
                              )}
                            </div>
                          </div>
                          {i.statusBilling === 'trial_active' && i.diasRestantesTeste !== null && (
                            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800 font-bold">
                              <Hourglass className="w-4 h-4 inline mr-2" />
                              {i.diasRestantesTeste} dia
                              {i.diasRestantesTeste === 1 ? '' : 's'} de teste restantes
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DivulgadoresPage;
