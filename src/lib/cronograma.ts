import type {
  AnimalRecord,
  ScheduleCategory,
  SchedulePhase,
  SchedulePriority,
  ScheduledActivity,
  ScheduledActivityStatus,
  ScheduleTemplateItem,
} from '@/types';

export const SCHEDULE_CATEGORY_LABELS: Record<ScheduleCategory, string> = {
  alimentacao: 'Alimentação',
  agua: 'Água',
  vacinacao: 'Vacinação',
  sanidade: 'Sanidade',
  pesagem: 'Pesagem',
  biosseguridade: 'Biosseguridade',
  limpeza: 'Limpeza',
  ambiancia: 'Ambiência',
  instalacoes: 'Instalações',
  manejo_geral: 'Manejo geral',
  pre_postura: 'Pré-postura',
  postura: 'Postura',
  personalizada: 'Personalizada',
};

export const SCHEDULE_PRIORITY_LABELS: Record<SchedulePriority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  urgente: 'Urgente',
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function parseCalendarDate(value: string): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return null;
  }
  return date;
}

export function formatCalendarDate(date: Date): string {
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-');
}

export function todayCalendarDate(referenceDate = new Date()): string {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  return formatCalendarDate(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())));
}

export function addCalendarDays(value: string, days: number): string {
  const date = parseCalendarDate(value);
  if (!date) return '';
  return formatCalendarDate(new Date(date.getTime() + days * MS_PER_DAY));
}

export function getScheduleAgeInDays(
  birthDate: string,
  referenceDate: string | Date = todayCalendarDate(),
): number {
  const birth = parseCalendarDate(birthDate);
  const reference =
    referenceDate instanceof Date
      ? parseCalendarDate(todayCalendarDate(referenceDate))
      : parseCalendarDate(referenceDate);
  if (!birth || !reference) return 0;
  return Math.max(0, Math.floor((reference.getTime() - birth.getTime()) / MS_PER_DAY));
}

export function getAgeInWeeksAndDays(ageDays: number): { weeks: number; days: number } {
  const safeAge = Math.max(0, Math.floor(ageDays));
  return {
    weeks: Math.floor(safeAge / 7),
    days: safeAge % 7,
  };
}

export function getSchedulePhase(ageDays: number): SchedulePhase {
  if (ageDays <= 1) return 'recepcao';
  if (ageDays <= 21) return 'inicial';
  if (ageDays <= 42) return 'crescimento';
  if (ageDays <= 105) return 'recria';
  if (ageDays <= 126) return 'pre_postura';
  return 'postura';
}

export const SCHEDULE_PHASE_LABELS: Record<SchedulePhase, string> = {
  recepcao: 'Recepção',
  inicial: 'Inicial',
  crescimento: 'Crescimento',
  recria: 'Recria',
  pre_postura: 'Pré-postura',
  postura: 'Postura',
};

export function getScheduledActivityStatus(
  activity: ScheduledActivity,
  referenceDate = todayCalendarDate(),
): ScheduledActivityStatus {
  if (activity.status === 'realizada' || activity.status === 'cancelada') {
    return activity.status;
  }
  if (activity.status === 'atrasada') return 'atrasada';
  const scheduled = parseCalendarDate(activity.scheduledDate);
  const today = parseCalendarDate(referenceDate);
  if (scheduled && today && scheduled.getTime() < today.getTime()) return 'atrasada';
  return 'pendente';
}

export function getScheduleDashboardSummary(
  activities: ScheduledActivity[],
  referenceDate = todayCalendarDate(),
) {
  const actionableActivities = activities
    .map((activity) => ({
      activity,
      status: getScheduledActivityStatus(activity, referenceDate),
    }))
    .filter(
      (entry): entry is { activity: ScheduledActivity; status: 'pendente' | 'atrasada' } =>
        entry.status === 'pendente' || entry.status === 'atrasada',
    )
    .sort((left, right) => left.activity.scheduledDate.localeCompare(right.activity.scheduledDate));

  return {
    pendingCount: actionableActivities.filter((entry) => entry.status === 'pendente').length,
    overdueCount: actionableActivities.filter((entry) => entry.status === 'atrasada').length,
    activities: actionableActivities,
  };
}

export function getScheduleSummary(
  animal: AnimalRecord,
  activities: ScheduledActivity[],
  referenceDate = todayCalendarDate(),
) {
  const ageDays = getScheduleAgeInDays(animal.birthDate, referenceDate);
  const phase = getSchedulePhase(ageDays);
  const statuses = activities.map((activity) => getScheduledActivityStatus(activity, referenceDate));
  const upcoming = activities
    .filter((activity) => {
      const status = getScheduledActivityStatus(activity, referenceDate);
      return status === 'pendente';
    })
    .sort((left, right) => left.scheduledDate.localeCompare(right.scheduledDate))[0] ?? null;

  return {
    ageDays,
    phase,
    phaseLabel: SCHEDULE_PHASE_LABELS[phase],
    pending: statuses.filter((status) => status === 'pendente').length,
    overdue: statuses.filter((status) => status === 'atrasada').length,
    completed: statuses.filter((status) => status === 'realizada').length,
    cancelled: statuses.filter((status) => status === 'cancelada').length,
    today: activities.filter((activity) => activity.scheduledDate === referenceDate).length,
    next: upcoming,
  };
}

export function getActivityAgeAtDate(
  birthDate: string,
  scheduledDate: string,
): number {
  return getScheduleAgeInDays(birthDate, scheduledDate);
}

export function applyTemplateToAnimal(
  templateId: string,
  animal: AnimalRecord,
  items: ScheduleTemplateItem[],
): Omit<ScheduledActivity, 'id' | 'createdAt' | 'updatedAt'>[] {
  return items
    .filter((item) => item.templateId === templateId)
    .map((item) => {
      const scheduledDate = addCalendarDays(animal.birthDate, item.ageDays);
      return {
        animalId: animal.id,
        templateId,
        templateItemId: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        scheduledDate,
        scheduledAgeDays: item.ageDays,
        priority: item.priority,
        status: 'pendente',
        notes: '',
      };
    });
}
