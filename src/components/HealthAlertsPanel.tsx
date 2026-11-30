import { useMemo, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronUp, Clock3, Syringe } from 'lucide-react';
import type {
  AnimalRecord,
  GalpaoRecord,
  HealthProfessionalRecord,
  HealthRecord,
  ScheduledActivity,
} from '@/types';
import { APPLICATION_METHOD_LABELS } from '@/lib/vaccineCaipiraMG';
import type { UnifiedHealthAlert } from '@/lib/vaccineCaipiraMG';
import {
  canProfessionalManageHealth,
  getAnimalCurrentQuantity,
  validateHealthRecord,
} from '@/lib/manejo';
import { getScheduleAgeInDays, parseCalendarDate } from '@/lib/cronograma';
import { findGalpaoForAnimal } from '@/components/manejo/ManejoSection.constants';

interface HealthAlertsPanelProps {
  alerts: UnifiedHealthAlert[];
  animals: AnimalRecord[];
  galpoes: GalpaoRecord[];
  healthRecords: HealthRecord[];
  healthProfessionals: HealthProfessionalRecord[];
  scheduledActivities: ScheduledActivity[];
  onSaveHealthRecord: (record: HealthRecord) => Promise<void> | void;
  onSaveScheduledActivity?: (record: ScheduledActivity) => Promise<void> | void;
}

type VaccineActionMode = 'applied' | 'planned';

interface VaccineActionState {
  alertId: string;
  mode: VaccineActionMode;
  applicationDate: string;
  plannedDate: string;
  productName: string;
  applicationMethod: string;
  affectedBirdCount: string;
  galpaoId: string;
  professionalId: string;
  nextDoseDate: string;
  notes: string;
  error: string;
  saving: boolean;
}

const priorityClasses: Record<UnifiedHealthAlert['priority'], string> = {
  urgent: 'border-red-200 bg-red-50 text-red-800',
  high: 'border-orange-200 bg-orange-50 text-orange-800',
  medium: 'border-amber-200 bg-amber-50 text-amber-800',
  low: 'border-slate-200 bg-slate-50 text-slate-700',
};

function formatAlertDate(value: string) {
  const date = parseCalendarDate(value);
  return date
    ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(date)
    : 'Data inválida';
}

function localNoonISOString(dateKey: string): string | null {
  const date = parseCalendarDate(dateKey);
  if (!date) return null;
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    12,
    0,
    0,
    0,
  ).toISOString();
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Não foi possível salvar. Tente novamente.';
}

function isVaccineAlert(alert: UnifiedHealthAlert, healthRecords: HealthRecord[]) {
  if (alert.source === 'vaccine_schedule') return true;
  if (!alert.healthRecordId) return false;
  const record = healthRecords.find((item) => item.id === alert.healthRecordId);
  return record?.procedureType === 'vacina' ||
    (record?.procedureType === 'tratamento' && record.treatmentType === 'vacina');
}

export default function HealthAlertsPanel({
  alerts,
  animals,
  galpoes,
  healthRecords,
  healthProfessionals,
  scheduledActivities,
  onSaveHealthRecord,
  onSaveScheduledActivity,
}: HealthAlertsPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [action, setAction] = useState<VaccineActionState | null>(null);
  const [notice, setNotice] = useState('');
  const authorizedProfessionals = useMemo(
    () => healthProfessionals.filter(canProfessionalManageHealth),
    [healthProfessionals],
  );
  const visibleAlerts = expanded ? alerts : alerts.slice(0, 3);

  if (alerts.length === 0) return null;

  const beginAction = (alert: UnifiedHealthAlert, mode: VaccineActionMode) => {
    const animal = animals.find((item) => item.id === alert.animalId);
    if (!animal) {
      setNotice('O lote vinculado a este alerta não está disponível.');
      return;
    }
    const sourceRecord = alert.healthRecordId
      ? healthRecords.find((item) => item.id === alert.healthRecordId)
      : undefined;
    const linkedGalpao = findGalpaoForAnimal(animal.id, galpoes);
    const vaccineName =
      alert.vaccineName ||
      sourceRecord?.productName ||
      sourceRecord?.vaccineName ||
      alert.title.replace(/^\[[^\]]+\]\s*/, '');
    setNotice('');
    setAction({
      alertId: alert.id,
      mode,
      applicationDate: '',
      plannedDate: '',
      productName: alert.vaccineDose ? `${vaccineName} (${alert.vaccineDose})` : vaccineName,
      applicationMethod: alert.applicationMethod || sourceRecord?.applicationMethod || '',
      affectedBirdCount: String(getAnimalCurrentQuantity(animal)),
      galpaoId: linkedGalpao?.id ?? galpoes[0]?.id ?? '',
      professionalId: authorizedProfessionals[0]?.id ?? '',
      nextDoseDate: '',
      notes: '',
      error: '',
      saving: false,
    });
  };

  const updateAction = (changes: Partial<VaccineActionState>) => {
    setAction((current) => current ? { ...current, ...changes } : current);
  };

  const saveAppliedVaccine = async (alert: UnifiedHealthAlert, form: VaccineActionState) => {
    const animal = animals.find((item) => item.id === alert.animalId);
    const occurredAt = localNoonISOString(form.applicationDate);
    if (!animal || !occurredAt) {
      updateAction({ error: 'Selecione uma data válida e confirme o lote.', saving: false });
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(APPLICATION_METHOD_LABELS, form.applicationMethod)) {
      updateAction({ error: 'Selecione a forma de aplicação.', saving: false });
      return;
    }
    if (!form.galpaoId) {
      updateAction({ error: 'Selecione o galpão relacionado.', saving: false });
      return;
    }

    const record: HealthRecord = {
      id: crypto.randomUUID(),
      occurredAt,
      procedureType: 'tratamento',
      animalId: animal.id,
      galpaoId: form.galpaoId,
      professionalId: form.professionalId,
      title: `Vacina aplicada: ${form.productName.trim()}`,
      affectedBirdCount: Number(form.affectedBirdCount),
      estimatedCost: 0,
      recoveryStatus: 'monitoramento',
      notes: form.notes.trim(),
      treatmentType: 'vacina',
      productName: form.productName.trim(),
      applicationMethod: form.applicationMethod,
      treatmentDetails: form.notes.trim(),
      nextDoseDate: form.nextDoseDate || undefined,
      createdAt: new Date().toISOString(),
    };
    const validation = validateHealthRecord(record, animals, healthProfessionals);
    if (!canProfessionalManageHealth(
      healthProfessionals.find((item) => item.id === form.professionalId),
    )) {
      validation.errors.push('Selecione um profissional autorizado para registrar vacinação.');
      validation.valid = false;
    }
    if (!validation.valid) {
      updateAction({ error: validation.errors.join('. '), saving: false });
      return;
    }

    try {
      await onSaveHealthRecord(record);
    } catch (error) {
      updateAction({ error: getErrorMessage(error), saving: false });
      return;
    }

    setAction(null);
    setNotice('Aplicação registrada no histórico de saúde.');

    const sourceRecord = alert.healthRecordId
      ? healthRecords.find((item) => item.id === alert.healthRecordId)
      : undefined;
    const linkedActivity = alert.scheduledActivityId
      ? scheduledActivities.find((item) => item.id === alert.scheduledActivityId)
      : undefined;
    try {
      if (sourceRecord && alert.source === 'next_dose') {
        await onSaveHealthRecord({
          ...sourceRecord,
          nextDoseDate: form.nextDoseDate || undefined,
        });
      }
      if (linkedActivity && onSaveScheduledActivity) {
        await onSaveScheduledActivity({
          ...linkedActivity,
          status: 'realizada',
          completedAt: occurredAt,
          notes: [linkedActivity.notes, `Aplicação registrada em ${form.applicationDate}.`]
            .filter(Boolean)
            .join('\n'),
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      setNotice(`Aplicação registrada. Falha ao atualizar o lembrete vinculado: ${getErrorMessage(error)}`);
    }
  };

  const savePlannedVaccine = async (alert: UnifiedHealthAlert, form: VaccineActionState) => {
    const animal = animals.find((item) => item.id === alert.animalId);
    const scheduledDate = parseCalendarDate(form.plannedDate);
    if (!animal || !scheduledDate) {
      updateAction({ error: 'Selecione uma data válida e confirme o lote.', saving: false });
      return;
    }
    if (!onSaveScheduledActivity) {
      updateAction({ error: 'O salvamento no Cronograma não está disponível.', saving: false });
      return;
    }

    const now = new Date().toISOString();
    const linkedActivity = alert.scheduledActivityId
      ? scheduledActivities.find((item) => item.id === alert.scheduledActivityId)
      : undefined;
    const plannedActivity: ScheduledActivity = linkedActivity
      ? {
          ...linkedActivity,
          scheduledDate: form.plannedDate,
          scheduledAgeDays: getScheduleAgeInDays(animal.birthDate, form.plannedDate),
          status: 'pendente',
          completedAt: undefined,
          notes: `Reagendada pelo usuário para ${form.plannedDate}.`,
          updatedAt: now,
        }
      : {
          id: crypto.randomUUID(),
          animalId: animal.id,
          title: form.productName.trim(),
          description: 'Data informada pelo usuário. Confirme a aplicação conforme orientação técnica.',
          category: 'vacinacao',
          scheduledDate: form.plannedDate,
          scheduledAgeDays: getScheduleAgeInDays(animal.birthDate, form.plannedDate),
          priority: alert.priority === 'urgent' ? 'urgente' : alert.priority === 'high' ? 'alta' : alert.priority === 'medium' ? 'media' : 'baixa',
          status: 'pendente',
          notes: `Vacina não aplicada na data prevista; planejada para ${form.plannedDate}.`,
          createdAt: now,
          updatedAt: now,
        };

    try {
      await onSaveScheduledActivity(plannedActivity);
    } catch (error) {
      updateAction({ error: getErrorMessage(error), saving: false });
      return;
    }

    const sourceRecord = alert.healthRecordId
      ? healthRecords.find((item) => item.id === alert.healthRecordId)
      : undefined;
    if (sourceRecord && alert.source === 'next_dose') {
      try {
        await onSaveHealthRecord({ ...sourceRecord, nextDoseDate: form.plannedDate });
      } catch (error) {
        setAction(null);
        setNotice(`Data planejada salva no Cronograma, mas não foi possível atualizar o registro vinculado: ${getErrorMessage(error)}`);
        return;
      }
    }
    setAction(null);
    setNotice('Nova data registrada no Cronograma.');
  };

  const submitAction = async (alert: UnifiedHealthAlert, form: VaccineActionState) => {
    updateAction({ saving: true, error: '' });
    if (form.mode === 'applied') {
      await saveAppliedVaccine(alert, form);
    } else {
      await savePlannedVaccine(alert, form);
    }
  };

  return (
    <section className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm dark:border-amber-900/50 dark:bg-slate-900/70">
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Alertas de saúde</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {alerts.length} {alerts.length === 1 ? 'alerta' : 'alertas'} entre 2 dias atrás e os próximos 2 dias
          </p>
        </div>
      </header>

      {notice && (
        <p role="status" className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200">
          {notice}
        </p>
      )}

      <div className="space-y-2">
        {visibleAlerts.map((alert) => {
          const isVaccine = isVaccineAlert(alert, healthRecords);
          const activeForm = action?.alertId === alert.id ? action : null;
          const alertAnimal = animals.find((item) => item.id === alert.animalId);
          return (
            <article key={alert.id} className={`rounded-xl border p-3 ${priorityClasses[alert.priority]}`}>
              <div className="flex flex-wrap items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" />
                      {formatAlertDate(alert.scheduledDate)}
                    </span>
                    {alert.animalTag && <span className="rounded-full bg-white/70 px-2 py-0.5">{alert.animalTag}</span>}
                  </div>
                  <h3 className="text-sm font-semibold leading-snug">{alert.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed opacity-80">{alert.description}</p>
                </div>
                {isVaccine && alert.animalId && !activeForm && (
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => beginAction(alert, 'applied')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Já aplicada
                    </button>
                    <button
                      type="button"
                      onClick={() => beginAction(alert, 'planned')}
                      className="rounded-lg border border-current/20 bg-white/70 px-2.5 py-1.5 text-xs font-semibold hover:bg-white"
                    >
                      Ainda não
                    </button>
                  </div>
                )}
              </div>

              {activeForm && (
                <form
                  className="mt-3 grid gap-3 rounded-lg border border-black/10 bg-white/80 p-3 text-slate-800 sm:grid-cols-2 dark:bg-slate-950/60 dark:text-slate-100"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void submitAction(alert, activeForm);
                  }}
                >
                  {activeForm.mode === 'applied' ? (
                    <>
                      {authorizedProfessionals.length === 0 && (
                        <p className="text-xs text-amber-700 sm:col-span-2">
                          Cadastre um profissional autorizado antes de registrar a aplicação.
                        </p>
                      )}
                      {galpoes.length === 0 && (
                        <p className="text-xs text-amber-700 sm:col-span-2">
                          Cadastre um galpão para vincular o registro de saúde.
                        </p>
                      )}
                      <label className="text-xs font-medium">
                        Data em que foi aplicada
                        <input
                          type="date"
                          required
                          value={activeForm.applicationDate}
                          onChange={(event) => updateAction({ applicationDate: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                      </label>
                      <label className="text-xs font-medium">
                        Produto / vacina
                        <input
                          required
                          value={activeForm.productName}
                          onChange={(event) => updateAction({ productName: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                      </label>
                      <label className="text-xs font-medium">
                        Forma de aplicação
                        <select
                          required
                          value={activeForm.applicationMethod}
                          onChange={(event) => updateAction({ applicationMethod: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">Selecione</option>
                          {Object.entries(APPLICATION_METHOD_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs font-medium">
                        Galpão
                        <select
                          required
                          value={activeForm.galpaoId}
                          onChange={(event) => updateAction({ galpaoId: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">Selecione</option>
                          {galpoes.map((galpao) => (
                            <option key={galpao.id} value={galpao.id}>{galpao.name}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs font-medium">
                        Profissional responsável
                        <select
                          required
                          value={activeForm.professionalId}
                          onChange={(event) => updateAction({ professionalId: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">Selecione</option>
                          {authorizedProfessionals.map((professional) => (
                            <option key={professional.id} value={professional.id}>{professional.name}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs font-medium">
                        Aves vacinadas
                        <input
                          type="number"
                          min="1"
                          max={alertAnimal ? getAnimalCurrentQuantity(alertAnimal) : undefined}
                          required
                          value={activeForm.affectedBirdCount}
                          onChange={(event) => updateAction({ affectedBirdCount: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                      </label>
                      <label className="text-xs font-medium">
                        Próxima dose (opcional)
                        <input
                          type="date"
                          value={activeForm.nextDoseDate}
                          onChange={(event) => updateAction({ nextDoseDate: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                      </label>
                      <label className="text-xs font-medium sm:col-span-2">
                        Observações da aplicação
                        <textarea
                          required
                          rows={2}
                          value={activeForm.notes}
                          onChange={(event) => updateAction({ notes: event.target.value, error: '' })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                          placeholder="Registre lote do produto, intercorrências ou outras informações relevantes."
                        />
                      </label>
                    </>
                  ) : (
                    <label className="text-xs font-medium sm:col-span-2">
                      Quando pretende aplicar?
                      <input
                        type="date"
                        required
                        value={activeForm.plannedDate}
                        onChange={(event) => updateAction({ plannedDate: event.target.value, error: '' })}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      />
                      <span className="mt-1 block font-normal text-slate-500">
                        A data será adicionada ao Cronograma; ela não registra a vacina como aplicada.
                      </span>
                    </label>
                  )}

                  {activeForm.error && (
                    <p role="alert" className="text-xs font-medium text-red-700 sm:col-span-2">
                      {activeForm.error}
                    </p>
                  )}
                  <div className="flex justify-end gap-2 sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => setAction(null)}
                      disabled={activeForm.saving}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={activeForm.saving}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                    >
                      <Syringe className="h-3.5 w-3.5" />
                      {activeForm.saving
                        ? 'Salvando...'
                        : activeForm.mode === 'applied'
                          ? 'Registrar aplicação'
                          : 'Salvar data planejada'}
                    </button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </div>

      {alerts.length > 3 && (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          {expanded ? 'Mostrar menos' : `Ver mais ${alerts.length - 3}`}
        </button>
      )}
    </section>
  );
}
