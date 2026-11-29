import {
  AnimalRecord,
  GalpaoRecord,
  HealthProfessionalRecord,
  HealthRecord,
  MortalityRecord,
  VeterinaryStockRecord,
  ManejoRecord,
  DisponibilidadeVenda,
  HealthProfessionalAccessLevel,
  MortalityCause,
  MortalityCauseStatus,
  VeterinaryStockCategory,
  VaccineApplicationMethod,
} from '@/types';
import { APPLICATION_METHOD_LABELS } from '@/lib/vaccineCaipiraMG';

export const TURNO_LABELS: Record<string, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
};

export const TAMANHO_OVOS_LABELS: Record<string, string> = {
  pequeno: 'Pequeno',
  medio: 'Médio',
  grande: 'Grande',
  extra: 'Extra',
};

export const HEALTH_PROCEDURE_LABELS: Record<string, string> = {
  consulta: 'Consulta',
  tratamento: 'Tratamento',
  monitoramento: 'Monitoramento',
  vacina: 'Vacina',
  medicamento: 'Medicamento',
  outro: 'Outro',
};

export const HEALTH_RECOVERY_LABELS: Record<HealthRecord['recoveryStatus'], string> = {
  em_tratamento: 'Em tratamento',
  recuperado: 'Recuperado',
  monitoramento: 'Monitoramento',
  cronico: 'Crônico',
};

export const ACCESS_LABELS: Record<HealthProfessionalAccessLevel, string> = {
  visualizacao: 'Somente leitura',
  registro: 'Registro autorizado',
  gestao: 'Gestão completa',
};

export const STOCK_CATEGORY_LABELS: Record<VeterinaryStockCategory, string> = {
  vacina: 'Vacina',
  medicamento: 'Medicamento',
  material: 'Material',
  outro: 'Outro',
};

export const MORTALITY_CAUSE_LABELS: Record<MortalityCause, string> = {
  doenca: 'Doença',
  estresse_calor: 'Estresse por Calor',
  outros: 'Outros',
};

export const MORTALITY_CAUSE_STATUS_LABELS: Record<MortalityCauseStatus, string> = {
  suspeita: 'Suspeita',
  confirmada: 'Confirmada',
};

export const HEALTH_PROCEDURE_OPTIONS = [
  { value: 'consulta', label: 'Consulta' },
  { value: 'tratamento', label: 'Tratamento' },
  { value: 'monitoramento', label: 'Monitoramento' },
];

export const APPLICATION_METHOD_OPTIONS: { value: VaccineApplicationMethod | 'outro'; label: string }[] = [
  { value: 'agua_bebida', label: APPLICATION_METHOD_LABELS.agua_bebida },
  { value: 'ocular', label: APPLICATION_METHOD_LABELS.ocular },
  { value: 'spray', label: APPLICATION_METHOD_LABELS.spray },
  { value: 'subcutanea', label: APPLICATION_METHOD_LABELS.subcutanea },
  { value: 'intramuscular', label: APPLICATION_METHOD_LABELS.intramuscular },
  { value: 'puncao_asa', label: APPLICATION_METHOD_LABELS.puncao_asa },
  { value: 'outro', label: 'Outro' },
];

export function buildHealthTitle(
  draft: Pick<HealthRecord, 'procedureType' | 'treatmentType' | 'productName' | 'animalId'>,
  animalTag?: string,
): string {
  const normalizedProcedureType = normalizeHealthProcedureType(draft.procedureType);
  const procedureLabel = HEALTH_PROCEDURE_LABELS[normalizedProcedureType] ?? 'Intervenção de Saúde';

  if (normalizedProcedureType === 'tratamento') {
    const treatmentLabel = draft.treatmentType === 'vacina' ? 'Vacinação' : draft.treatmentType === 'medicamento' ? 'Medicação' : 'Tratamento';
    const product = draft.productName?.trim();
    if (product && animalTag) {
      return `${treatmentLabel}: ${product} • ${animalTag}`;
    }
    if (product) {
      return `${treatmentLabel}: ${product}`;
    }
    if (animalTag) {
      return `${treatmentLabel} no lote ${animalTag}`;
    }
    return treatmentLabel;
  }

  if (normalizedProcedureType === 'consulta') {
    return animalTag ? `Consulta Veterinária • ${animalTag}` : 'Consulta Veterinária';
  }

  return animalTag ? `Monitoramento • ${animalTag}` : 'Monitoramento de Saúde';
}

export const emptyGalpaoDraft: Omit<GalpaoRecord, 'id' | 'createdAt'> = {
  name: '',
  code: '',
  capacity: 0,
  currentBirdCount: 0,
  lotes: [],
  mortalityThresholdPercent: 5,
  location: '',
  notes: '',
};

export const emptyProfessionalDraft: Omit<HealthProfessionalRecord, 'id' | 'createdAt'> = {
  name: '',
  role: '',
  councilNumber: '',
  phone: '',
  email: '',
  accessLevel: 'registro',
  isActive: true,
  notes: '',
};

export const emptyHealthDraft: Omit<HealthRecord, 'id' | 'createdAt'> = {
  occurredAt: new Date().toISOString().slice(0, 16),
  procedureType: 'consulta',
  animalId: '',
  galpaoId: '',
  professionalId: '',
  title: '',
  diseaseName: '',
  affectedBirdCount: 0,
  estimatedCost: 0,
  recoveryStatus: 'monitoramento',
  notes: '',
  vaccineName: '',
  medicationName: '',
  applicationMethod: '',
  treatmentDetails: '',
  consultationCost: 0,
  returnDate: '',
  treatmentType: undefined,
  productName: '',
  nextDoseDate: undefined,
};

export const emptyStockDraft: Omit<VeterinaryStockRecord, 'id' | 'createdAt'> = {
  name: '',
  category: 'vacina',
  supplierId: '',
  batchNumber: '',
  quantity: 0,
  unit: 'un',
  minimumStock: 0,
  expirationDate: '',
  storageLocation: '',
  costPerUnit: 0,
  notes: '',
};

export const emptyMortalityDraft: Omit<MortalityRecord, 'id' | 'createdAt'> = {
  date: new Date().toISOString().slice(0, 10),
  galpaoId: '',
  animalId: '',
  responsibleProfessionalId: '',
  deadCount: 0,
  causeStatus: 'suspeita',
  cause: 'outros',
  notes: '',
  attachments: [],
};

export const emptyManejoDraft: Omit<ManejoRecord, 'id' | 'createdAt' | 'updatedAt'> = {
  date: new Date().toISOString().slice(0, 10),
  animalId: '',
  turno: 'manha',
  ovosColetados: 0,
  ovosDanificados: 0,
  racaoKg: 0,
  formulationId: '',
  portaAberta: false,
  pesoMedioOvos: 0,
  tamanhoOvos: 'medio',
};

export const emptyDisponibilidadeDraft: Omit<DisponibilidadeVenda, 'id' | 'createdAt' | 'updatedAt'> = {
  date: new Date().toISOString().slice(0, 10),
  galinhasVivas: 0,
  galinhasLimpas: 0,
  camaAviarioUnidades: 0,
};

export const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export const numberFormatter = new Intl.NumberFormat('pt-BR');

export function matchesDateRange(value: string, from: string, to: string) {
  const dateValue = value.slice(0, 10);
  if (from && dateValue < from) return false;
  if (to && dateValue > to) return false;
  return true;
}

function getLotesFromGalpao(galpao: GalpaoRecord) {
  // Usa o campo nativo lotes com fallback para o formato JSON antigo
  if (Array.isArray(galpao.lotes) && galpao.lotes.length > 0) {
    return galpao.lotes;
  }

  // Fallback para migração de dados antigos
  try {
    const parsed = JSON.parse(galpao.notes);
    if (Array.isArray(parsed.lotes) && parsed.lotes.length > 0) {
      return parsed.lotes.map((lote: any) => lote.id);
    }
  } catch {
    // ignore
  }
  return [];
}

export function findGalpaoForAnimal(animalId: string, galpoes: GalpaoRecord[]) {
  return galpoes.find((galpao) => {
    const lotes = getLotesFromGalpao(galpao);
    return lotes.includes(animalId);
  });
}

export function getCardTone(type: 'critical' | 'warning' | 'info' | 'success') {
  if (type === 'critical') return 'border-red-200 bg-red-50 text-red-700';
  if (type === 'warning') return 'border-amber-200 bg-amber-50 text-amber-700';
  if (type === 'success') return 'border-green-200 bg-green-50 text-green-700';
  return 'border-blue-200 bg-blue-50 text-blue-700';
}

export function normalizeHealthProcedureType(type: HealthRecord['procedureType']) {
  if (type === 'vacina' || type === 'medicamento') return 'tratamento';
  if (type === 'outro') return 'monitoramento';
  return type;
}
