import { describe, expect, it } from 'vitest';
import type { AnimalRecord, ScheduledActivity } from '@/types';
import {
  addCalendarDays,
  applyTemplateToAnimal,
  getScheduleAgeInDays,
  getAgeInWeeksAndDays,
  getSchedulePhase,
  getScheduleDashboardSummary,
  getScheduledActivityStatus,
  parseCalendarDate,
  todayCalendarDate,
} from './cronograma';

const animal: AnimalRecord = {
  id: 'animal-1',
  tag: 'Lote A',
  supplierId: '',
  lot: '',
  species: 'Galinha Caipira',
  purpose: 'postura',
  breed: 'Caipira',
  quantity: 100,
  currentQuantity: 96,
  totalPurchasePrice: 1000,
  averageWeightKg: 1.2,
  birthDate: '2026-01-01',
  arrivalDate: '2026-01-03',
  creationSystem: 'caipira',
  status: 'ativo',
  notes: '',
  createdAt: '2026-01-01T00:00:00.000Z',
};

function activity(partial: Partial<ScheduledActivity>): ScheduledActivity {
  return {
    id: 'activity-1',
    animalId: 'animal-1',
    title: 'Pesagem',
    description: '',
    category: 'pesagem',
    scheduledDate: '2026-01-10',
    scheduledAgeDays: 9,
    priority: 'media',
    status: 'pendente',
    notes: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...partial,
  };
}

describe('cronograma - idade e datas', () => {
  it('calcula idade em dias sem deslocamento de timezone', () => {
    expect(getScheduleAgeInDays('2026-01-01', '2026-01-11')).toBe(10);
  });

  it('não permite idade negativa', () => {
    expect(getScheduleAgeInDays('2026-02-01', '2026-01-11')).toBe(0);
  });

  it('converte idade em semanas e dias', () => {
    expect(getAgeInWeeksAndDays(17)).toEqual({ weeks: 2, days: 3 });
  });

  it('identifica mudança de fase pelos limites configurados', () => {
    expect(getSchedulePhase(1)).toBe('recepcao');
    expect(getSchedulePhase(21)).toBe('inicial');
    expect(getSchedulePhase(22)).toBe('crescimento');
    expect(getSchedulePhase(43)).toBe('recria');
    expect(getSchedulePhase(106)).toBe('pre_postura');
    expect(getSchedulePhase(127)).toBe('postura');
  });

  it('soma dias com virada de ano e mês', () => {
    expect(addCalendarDays('2026-12-28', 7)).toBe('2027-01-04');
  });

  it('valida datas do calendário', () => {
    expect(parseCalendarDate('2026-02-30')).toBeNull();
  });

  it('gera data local por componentes de calendário', () => {
    expect(todayCalendarDate(new Date(2026, 0, 11, 23, 59))).toBe('2026-01-11');
  });
});

describe('cronograma - atividades', () => {
  it('marca atraso pelo dia atual sem concluir automaticamente', () => {
    expect(getScheduledActivityStatus(activity({ scheduledDate: '2026-01-09' }), '2026-01-10')).toBe('atrasada');
  });

  it('mantém cancelada ou realizada independente da data', () => {
    expect(getScheduledActivityStatus(activity({ status: 'cancelada', scheduledDate: '2026-01-01' }), '2026-01-10')).toBe('cancelada');
    expect(getScheduledActivityStatus(activity({ status: 'realizada', completedAt: '2026-01-10T12:00:00Z', scheduledDate: '2026-01-09' }), '2026-01-10')).toBe('realizada');
  });

  it('resume as atividades abertas do painel, priorizando as datas mais próximas', () => {
    const summary = getScheduleDashboardSummary([
      activity({ id: 'future', scheduledDate: '2026-01-12' }),
      activity({ id: 'cancelled', scheduledDate: '2026-01-08', status: 'cancelada' }),
      activity({ id: 'today', scheduledDate: '2026-01-10' }),
      activity({ id: 'overdue', scheduledDate: '2026-01-08' }),
      activity({ id: 'completed', scheduledDate: '2026-01-07', status: 'realizada' }),
    ], '2026-01-10');

    expect(summary.pendingCount).toBe(2);
    expect(summary.overdueCount).toBe(1);
    expect(summary.activities.map(({ activity: item }) => item.id)).toEqual([
      'overdue',
      'today',
      'future',
    ]);
  });

  it('aplica modelo ajustando datas pela data de nascimento', () => {
    const generated = applyTemplateToAnimal(
      'template-1',
      animal,
      [{
        id: 'item-1',
        templateId: 'template-1',
        title: 'Primeira pesagem',
        description: '',
        category: 'pesagem',
        phase: 'inicial',
        ageDays: 7,
        priority: 'media',
        source: 'Modelo do usuário',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }],
    );

    expect(generated).toHaveLength(1);
    expect(generated[0].scheduledDate).toBe('2026-01-08');
    expect(generated[0].scheduledAgeDays).toBe(7);
  });
});
