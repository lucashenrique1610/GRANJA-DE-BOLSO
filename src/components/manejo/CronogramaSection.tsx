import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {
  AnimalRecord,
  HealthProfessionalRecord,
  ManagementScheduleTemplate,
  ScheduledActivity,
  ScheduleTemplateItem,
  ScheduleCategory,
  SchedulePriority,
  SchedulePhase,
} from '@/types';
import {
  applyTemplateToAnimal,
  getActivityAgeAtDate,
  getScheduleSummary,
  getScheduledActivityStatus,
  getAgeInWeeksAndDays,
  parseCalendarDate,
  SCHEDULE_CATEGORY_LABELS,
  SCHEDULE_PHASE_LABELS,
  SCHEDULE_PRIORITY_LABELS,
  todayCalendarDate,
} from '@/lib/cronograma';

type ViewMode = 'dia' | 'semana' | 'mes' | 'idade' | 'historico';

interface CronogramaSectionProps {
  animals: AnimalRecord[];
  initialAnimalId?: string;
  professionals: HealthProfessionalRecord[];
  templates: ManagementScheduleTemplate[];
  templateItems: ScheduleTemplateItem[];
  activities: ScheduledActivity[];
  isSyncing?: boolean;
  onSaveActivity?: (record: ScheduledActivity) => Promise<void> | void;
  onDeleteActivity?: (id: string) => Promise<void> | void;
  onSaveTemplate?: (record: ManagementScheduleTemplate) => Promise<void> | void;
  onSaveTemplateItem?: (record: ScheduleTemplateItem) => Promise<void> | void;
}

const CATEGORIES = Object.keys(SCHEDULE_CATEGORY_LABELS) as ScheduleCategory[];
const PRIORITIES = ['baixa', 'media', 'alta', 'urgente'] as SchedulePriority[];
const PHASES = ['recepcao', 'inicial', 'crescimento', 'recria', 'pre_postura', 'postura'] as SchedulePhase[];

function toDateLabel(value: string) {
  const date = parseCalendarDate(value);
  return date ? date.toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'Data inválida';
}

export function CronogramaSection({
  animals,
  initialAnimalId = '',
  professionals,
  templates,
  templateItems,
  activities,
  isSyncing = false,
  onSaveActivity,
  onDeleteActivity,
  onSaveTemplate,
  onSaveTemplateItem,
}: CronogramaSectionProps) {
  const [selectedAnimalId, setSelectedAnimalId] = useState(initialAnimalId);
  const [viewMode, setViewMode] = useState<ViewMode>('dia');
  const [referenceDate, setReferenceDate] = useState(todayCalendarDate());
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [activityDraft, setActivityDraft] = useState({
    title: '',
    description: '',
    category: 'personalizada' as ScheduleCategory,
    scheduledDate: todayCalendarDate(),
    priority: 'media' as SchedulePriority,
    notes: '',
    responsibleProfessionalId: '',
  });
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateDraft, setTemplateDraft] = useState({ name: '', description: '', purpose: '' });
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [templateItemDraft, setTemplateItemDraft] = useState({
    title: '',
    description: '',
    category: 'personalizada' as ScheduleCategory,
    phase: 'inicial' as SchedulePhase,
    ageDays: 7,
    priority: 'media' as SchedulePriority,
  });
  const [editingTemplateItemId, setEditingTemplateItemId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedAnimalId || initialAnimalId || animals.length !== 1) return;
    setSelectedAnimalId(animals[0].id);
  }, [animals, initialAnimalId, selectedAnimalId]);

  const selectedAnimal = animals.find((animal) => animal.id === selectedAnimalId) ?? null;
  const lotActivities = useMemo(
    () => activities
      .filter((activity) => activity.animalId === selectedAnimalId)
      .sort((left, right) => left.scheduledDate.localeCompare(right.scheduledDate)),
    [activities, selectedAnimalId],
  );
  const summary = selectedAnimal
    ? getScheduleSummary(selectedAnimal, lotActivities, referenceDate)
    : null;
  const age = selectedAnimal ? getAgeInWeeksAndDays(summary?.ageDays ?? 0) : null;

  const resetActivityForm = () => {
    setEditingActivityId(null);
    setActivityDraft({
      title: '',
      description: '',
      category: 'personalizada',
      scheduledDate: todayCalendarDate(),
      priority: 'media',
      notes: '',
      responsibleProfessionalId: '',
    });
  };

  const openEditActivity = (activity: ScheduledActivity) => {
    setEditingActivityId(activity.id);
    setActivityDraft({
      title: activity.title,
      description: activity.description,
      category: activity.category,
      scheduledDate: activity.scheduledDate,
      priority: activity.priority,
      notes: activity.notes,
      responsibleProfessionalId: activity.responsibleProfessionalId ?? '',
    });
    setShowActivityForm(true);
  };

  const saveActivity = async (complete = false) => {
    if (!selectedAnimal || !activityDraft.title.trim()) return;
    const existing = editingActivityId
      ? lotActivities.find((activity) => activity.id === editingActivityId)
      : null;
    const scheduledAgeDays = getActivityAgeAtDate(selectedAnimal.birthDate, activityDraft.scheduledDate);
    const now = new Date().toISOString();
    const record: ScheduledActivity = {
      id: existing?.id ?? crypto.randomUUID(),
      animalId: selectedAnimal.id,
      templateId: existing?.templateId,
      templateItemId: existing?.templateItemId,
      title: activityDraft.title.trim(),
      description: activityDraft.description.trim(),
      category: activityDraft.category,
      scheduledDate: activityDraft.scheduledDate,
      scheduledAgeDays,
      priority: activityDraft.priority,
      status: complete ? 'realizada' : (existing?.status === 'cancelada' ? 'pendente' : (existing?.status ?? 'pendente')),
      completedAt: complete ? now : existing?.completedAt,
      notes: activityDraft.notes.trim(),
      responsibleProfessionalId: activityDraft.responsibleProfessionalId || undefined,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await onSaveActivity?.(record);
    setShowActivityForm(false);
    resetActivityForm();
  };

  const markCancelled = async (activity: ScheduledActivity) => {
    await onSaveActivity?.({
      ...activity,
      status: 'cancelada',
      completedAt: undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  const reopenActivity = async (activity: ScheduledActivity) => {
    await onSaveActivity?.({
      ...activity,
      status: 'pendente',
      completedAt: undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  const saveTemplate = async () => {
    if (!templateDraft.name.trim()) return;
    const now = new Date().toISOString();
    const record: ManagementScheduleTemplate = {
      id: selectedTemplateId || crypto.randomUUID(),
      name: templateDraft.name.trim(),
      description: templateDraft.description.trim(),
      purpose: templateDraft.purpose.trim(),
      createdAt: now,
      updatedAt: now,
    };
    await onSaveTemplate?.(record);
    setSelectedTemplateId(record.id);
  };

  const saveTemplateItem = async () => {
    if (!selectedTemplateId || !templateItemDraft.title.trim()) return;
    const now = new Date().toISOString();
    const existing = templateItems.find((item) => item.id === editingTemplateItemId);
    await onSaveTemplateItem?.({
      id: existing?.id ?? crypto.randomUUID(),
      templateId: selectedTemplateId,
      title: templateItemDraft.title.trim(),
      description: templateItemDraft.description.trim(),
      category: templateItemDraft.category,
      phase: templateItemDraft.phase,
      ageDays: Math.max(0, Number(templateItemDraft.ageDays)),
      priority: templateItemDraft.priority,
      source: 'Modelo personalizado',
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
    setEditingTemplateItemId(null);
  };

  const applyTemplate = async (templateId: string) => {
    if (!selectedAnimal) return;
    const items = templateItems.filter((item) => item.templateId === templateId);
    const generated = applyTemplateToAnimal(templateId, selectedAnimal, items);
    for (const draft of generated) {
      await onSaveActivity?.({
        ...draft,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const visibleActivities = useMemo(() => {
    if (!lotActivities.length) return [];
    const start = parseCalendarDate(referenceDate);
    if (!start) return lotActivities;
    if (viewMode === 'dia') {
      return lotActivities.filter((activity) => activity.scheduledDate === referenceDate);
    }
    if (viewMode === 'semana') {
      const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
      return lotActivities.filter((activity) => {
        const date = parseCalendarDate(activity.scheduledDate);
        return date && date >= start && date < end;
      });
    }
    if (viewMode === 'mes') {
      return lotActivities.filter((activity) => activity.scheduledDate.slice(0, 7) === referenceDate.slice(0, 7));
    }
    if (viewMode === 'historico') {
      return lotActivities.filter((activity) => ['realizada', 'cancelada'].includes(getScheduledActivityStatus(activity, referenceDate)));
    }
    return lotActivities;
  }, [lotActivities, referenceDate, viewMode]);

  const statusBadge = (activity: ScheduledActivity) => {
    const status = getScheduledActivityStatus(activity, referenceDate);
    const styles: Record<typeof status, string> = {
      pendente: 'border-sky-200 bg-sky-50 text-sky-700',
      realizada: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      atrasada: 'border-red-200 bg-red-50 text-red-700',
      cancelada: 'border-slate-200 bg-slate-100 text-slate-600',
    };
    const labels: Record<typeof status, string> = {
      pendente: 'Pendente',
      realizada: 'Realizada',
      atrasada: 'Atrasada',
      cancelada: 'Cancelada',
    };
    return (
      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <section className="app-section-card space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="app-section-badge">Lote</div>
            <h2 className="text-xl font-extrabold text-[#0f1c2b]">Cronograma de manejo</h2>
            <p className="mt-1 text-sm text-gray-500">A idade biológica é calculada pela data de nascimento do lote.</p>
          </div>
          <label className="min-w-[280px] space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">Lote cadastrado</span>
            <select
              value={selectedAnimalId}
              onChange={(event) => setSelectedAnimalId(event.target.value)}
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm"
            >
              <option value="">Selecione um lote</option>
              {animals.map((animal) => (
                <option key={animal.id} value={animal.id}>{animal.tag} • {animal.species}</option>
              ))}
            </select>
          </label>
        </div>

        {selectedAnimal && summary && age ? (
          <>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              {[
                { label: 'Idade atual', value: `${age.weeks} sem + ${age.days} d` },
                { label: 'Fase atual', value: SCHEDULE_PHASE_LABELS[summary.phase] },
                { label: 'Pendentes', value: String(summary.pending) },
                { label: 'Atrasadas', value: String(summary.overdue) },
                { label: 'Concluídas', value: String(summary.completed) },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-gray-200 bg-slate-50 p-4">
                  <div className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-500">{item.label}</div>
                  <div className="mt-2 text-xl font-extrabold text-[#0f1c2b]">{item.value}</div>
                </div>
              ))}
            </div>
            {summary.next && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
                <Clock3 className="mr-2 inline h-4 w-4" />
                Próxima atividade: <strong>{summary.next.title}</strong> em {toDateLabel(summary.next.scheduledDate)}.
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-slate-50 p-8 text-center text-sm text-gray-500">
            Selecione um lote para visualizar ou criar atividades.
          </div>
        )}
      </section>

      {selectedAnimal && (
        <>
          <section className="app-section-card space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {([
                ['dia', 'Diário'],
                ['semana', 'Semanal'],
                ['mes', 'Mensal'],
                ['idade', 'Linha do tempo'],
                ['historico', 'Histórico'],
              ] as Array<[ViewMode, string]>).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${viewMode === id ? 'bg-brand-primary text-white' : 'border border-gray-300 bg-white text-gray-700'}`}
                >
                  {label}
                </button>
              ))}
              <input
                type="date"
                value={referenceDate}
                onChange={(event) => setReferenceDate(event.target.value)}
                className="ml-auto rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => { resetActivityForm(); setShowActivityForm(true); }}
                className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-4 py-2 text-sm font-bold text-white"
              >
                <Plus className="h-4 w-4" /> Nova atividade
              </button>
            </div>

            {showActivityForm && (
              <div className="rounded-2xl border border-brand-primary/20 bg-slate-50 p-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="space-y-1 md:col-span-2">
                    <span className="text-xs font-bold text-gray-600">Título</span>
                    <input value={activityDraft.title} onChange={(event) => setActivityDraft((draft) => ({ ...draft, title: event.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  </label>
                  <label className="space-y-1 md:col-span-2">
                    <span className="text-xs font-bold text-gray-600">Descrição</span>
                    <textarea value={activityDraft.description} onChange={(event) => setActivityDraft((draft) => ({ ...draft, description: event.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" rows={2} />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-gray-600">Categoria</span>
                    <select value={activityDraft.category} onChange={(event) => setActivityDraft((draft) => ({ ...draft, category: event.target.value as ScheduleCategory }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
                      {CATEGORIES.map((category) => <option key={category} value={category}>{SCHEDULE_CATEGORY_LABELS[category]}</option>)}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-gray-600">Data programada</span>
                    <input type="date" value={activityDraft.scheduledDate} onChange={(event) => setActivityDraft((draft) => ({ ...draft, scheduledDate: event.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-gray-600">Prioridade</span>
                    <select value={activityDraft.priority} onChange={(event) => setActivityDraft((draft) => ({ ...draft, priority: event.target.value as SchedulePriority }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
                      {PRIORITIES.map((priority) => <option key={priority} value={priority}>{SCHEDULE_PRIORITY_LABELS[priority]}</option>)}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-bold text-gray-600">Responsável</span>
                    <select value={activityDraft.responsibleProfessionalId} onChange={(event) => setActivityDraft((draft) => ({ ...draft, responsibleProfessionalId: event.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
                      <option value="">Não atribuído</option>
                      {professionals.filter((professional) => professional.isActive).map((professional) => <option key={professional.id} value={professional.id}>{professional.name}</option>)}
                    </select>
                  </label>
                  <label className="space-y-1 md:col-span-2">
                    <span className="text-xs font-bold text-gray-600">Observações da realização</span>
                    <textarea value={activityDraft.notes} onChange={(event) => setActivityDraft((draft) => ({ ...draft, notes: event.target.value }))} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" rows={2} />
                  </label>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => void saveActivity(false)} disabled={isSyncing} className="rounded-full bg-brand-primary px-4 py-2 text-sm font-bold text-white">
                    {editingActivityId ? 'Salvar alterações' : 'Salvar atividade'}
                  </button>
                  {editingActivityId && (
                    <button type="button" onClick={() => void saveActivity(true)} disabled={isSyncing} className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Registrar realizada
                    </button>
                  )}
                  <button type="button" onClick={() => { setShowActivityForm(false); resetActivityForm(); }} className="rounded-full border border-gray-300 px-4 py-2 text-sm font-bold text-gray-700">Cancelar</button>
                </div>
              </div>
            )}

            {visibleActivities.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                Nenhuma atividade encontrada nesta visualização.
              </div>
            ) : (
              <div className={viewMode === 'mes' ? 'grid gap-2 md:grid-cols-7' : 'space-y-2'}>
                {visibleActivities.map((activity) => (
                  <article key={activity.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                    <div className="flex flex-wrap items-start gap-3">
                      <CalendarDays className="mt-0.5 h-5 w-5 text-brand-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-[#0f1c2b]">{activity.title}</h3>
                          {statusBadge(activity)}
                          <span className="text-xs font-bold text-gray-500">{toDateLabel(activity.scheduledDate)} • D{activity.scheduledAgeDays}</span>
                        </div>
                        {activity.description && <p className="mt-1 text-xs text-gray-600">{activity.description}</p>}
                        {activity.notes && <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">{activity.notes}</p>}
                      </div>
                      <div className="flex gap-1">
                        {getScheduledActivityStatus(activity, referenceDate) !== 'realizada' && (
                          <button type="button" onClick={() => openEditActivity(activity)} className="rounded-lg p-2 text-gray-500 hover:bg-slate-100" title="Editar">
                            <Edit3 className="h-4 w-4" />
                          </button>
                        )}
                        {getScheduledActivityStatus(activity, referenceDate) === 'cancelada' ? (
                          <button type="button" onClick={() => void reopenActivity(activity)} className="rounded-lg p-2 text-sky-600 hover:bg-sky-50" title="Reabrir">
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        ) : (
                          <button type="button" onClick={() => void markCancelled(activity)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" title="Cancelar">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                        {getScheduledActivityStatus(activity, referenceDate) !== 'cancelada' && (
                          <button type="button" onClick={() => openEditActivity(activity)} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50" title="Registrar realização">
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="app-section-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="app-section-badge">Modelos</div>
                <h2 className="mt-2 text-lg font-extrabold text-[#0f1c2b]">Cronogramas reutilizáveis</h2>
              </div>
              <button type="button" onClick={() => setShowTemplateForm((value) => !value)} className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-bold">
                <Plus className="h-4 w-4" /> Modelo
              </button>
            </div>

            {showTemplateForm && (
              <div className="grid gap-3 rounded-2xl border border-gray-200 bg-slate-50 p-4 md:grid-cols-3">
                <input placeholder="Nome do modelo" value={templateDraft.name} onChange={(event) => setTemplateDraft((draft) => ({ ...draft, name: event.target.value }))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                <input placeholder="Finalidade" value={templateDraft.purpose} onChange={(event) => setTemplateDraft((draft) => ({ ...draft, purpose: event.target.value }))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                <input placeholder="Descrição" value={templateDraft.description} onChange={(event) => setTemplateDraft((draft) => ({ ...draft, description: event.target.value }))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                <button type="button" onClick={() => void saveTemplate()} className="rounded-xl bg-brand-primary px-4 py-2 text-sm font-bold text-white md:col-span-3">Salvar modelo</button>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {templates.map((template) => (
                <div key={template.id} className="rounded-2xl border border-gray-200 p-4">
                  <h3 className="text-sm font-extrabold text-[#0f1c2b]">{template.name}</h3>
                  <p className="mt-1 text-xs text-gray-500">{template.description || template.purpose || 'Modelo personalizado'}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => { setSelectedTemplateId(template.id); setTemplateDraft({ name: template.name, description: template.description, purpose: template.purpose }); }} className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-bold">Editar</button>
                    <button type="button" onClick={() => void applyTemplate(template.id)} className="rounded-full bg-brand-primary px-3 py-1.5 text-xs font-bold text-white">Aplicar ao lote</button>
                  </div>
                </div>
              ))}
            </div>

            {selectedTemplateId && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
                <h3 className="text-sm font-extrabold text-sky-900">Atividades do modelo</h3>
                {templateItems.filter((item) => item.templateId === selectedTemplateId).length > 0 && (
                  <div className="mt-3 space-y-2">
                    {templateItems.filter((item) => item.templateId === selectedTemplateId).sort((left, right) => left.ageDays - right.ageDays).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setEditingTemplateItemId(item.id);
                          setTemplateItemDraft({
                            title: item.title,
                            description: item.description,
                            category: item.category,
                            phase: item.phase,
                            ageDays: item.ageDays,
                            priority: item.priority,
                          });
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-sky-200 bg-white px-3 py-2 text-left text-sm"
                      >
                        <span><strong>D{item.ageDays}</strong> • {item.title}</span>
                        <Edit3 className="h-4 w-4 text-sky-700" />
                      </button>
                    ))}
                  </div>
                )}
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  <input placeholder="Título da atividade" value={templateItemDraft.title} onChange={(event) => setTemplateItemDraft((draft) => ({ ...draft, title: event.target.value }))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  <input type="number" min={0} value={templateItemDraft.ageDays} onChange={(event) => setTemplateItemDraft((draft) => ({ ...draft, ageDays: Number(event.target.value) }))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm" />
                  <select value={templateItemDraft.category} onChange={(event) => setTemplateItemDraft((draft) => ({ ...draft, category: event.target.value as ScheduleCategory }))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm">
                    {CATEGORIES.map((category) => <option key={category} value={category}>{SCHEDULE_CATEGORY_LABELS[category]}</option>)}
                  </select>
                  <select value={templateItemDraft.phase} onChange={(event) => setTemplateItemDraft((draft) => ({ ...draft, phase: event.target.value as SchedulePhase }))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm">
                    {PHASES.map((phase) => <option key={phase} value={phase}>{SCHEDULE_PHASE_LABELS[phase]}</option>)}
                  </select>
                  <button type="button" onClick={() => void saveTemplateItem()} className="rounded-xl border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-800 md:col-span-2">
                    {editingTemplateItemId ? 'Salvar alteração da atividade' : 'Adicionar atividade ao modelo'}
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
