import React, { useCallback } from 'react';
import CadastroSection, { CadastroColumn, CadastroField } from '@/components/CadastroSection';
import { GalpaoRecord, AnimalRecord } from '@/types';

interface GalpoesPageProps {
  records: GalpaoRecord[];
  animals: AnimalRecord[];
  onSave: (record: GalpaoRecord) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
  isLoading?: boolean;
  isSyncing?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
}

const emptyValues: Omit<GalpaoRecord, 'id' | 'createdAt'> = {
  name: '',
  code: '',
  capacity: 0,
  currentBirdCount: 0,
  lotes: [],
  mortalityThresholdPercent: 5,
  location: '',
  notes: '',
};

const columns: Array<CadastroColumn<GalpaoRecord> & { key: string }> = [
  { key: 'name', label: 'Nome' },
  { key: 'code', label: 'Código' },
  { key: 'location', label: 'Localização' },
  { key: 'capacity', label: 'Capacidade' },
  { key: 'currentBirdCount', label: 'Aves atuais' },
  {
    key: 'lotes',
    label: 'Lotes',
    render: (record) => {
      if (Array.isArray(record.lotes) && record.lotes.length > 0) {
        return record.lotes.join(', ');
      }
      return '-';
    },
  },
];

function calculateCurrentBirdCount(loteIds: string[], animals: AnimalRecord[]) {
  return loteIds.reduce((total, loteId) => {
    const animal = animals.find((a) => a.id === loteId);
    if (animal) {
      const quantity = animal.currentQuantity ?? animal.quantity;
      return total + quantity;
    }
    return total;
  }, 0);
}

function getSearchableText(record: GalpaoRecord, animals: AnimalRecord[]) {
  const lotesText = record.lotes
    .map((loteId) => {
      const animal = animals.find((a) => a.id === loteId);
      return animal ? animal.tag : '';
    })
    .join(' ');
  return [record.name, record.code, record.location, lotesText].join(' ');
}

// Função de migração para converter dados do formato JSON para o novo formato
function migrateGalpaoRecord(record: GalpaoRecord): GalpaoRecord {
  // Se já tiver o campo lotes e não estiver vazio, retorna como está
  if (Array.isArray(record.lotes) && record.lotes.length > 0) {
    return record;
  }

  // Tenta migrar do formato JSON no notes
  try {
    const parsed = JSON.parse(record.notes);
    if (Array.isArray(parsed.lotes) && parsed.lotes.length > 0) {
      return {
        ...record,
        lotes: parsed.lotes.map((lote: any) => lote.id),
        notes: '', // Limpa o notes após migração
      };
    }
  } catch {
    // Ignora erros de parsing
  }

  // Se não conseguir migrar, retorna com lotes vazio
  return {
    ...record,
    lotes: [],
    notes: '',
  };
}

function getSummary(items: GalpaoRecord[]) {
  const totalCapacity = items.reduce((total, item) => total + item.capacity, 0);
  const totalBirds = items.reduce((total, item) => total + item.currentBirdCount, 0);

  return [
    { label: 'Galpões', value: String(items.length) },
    { label: 'Capacidade Total', value: String(totalCapacity) },
    { label: 'Aves Alocadas', value: String(totalBirds) },
    {
      label: 'Ocupação Média',
      value: items.length > 0 && totalCapacity > 0 ? `${Math.round((totalBirds / totalCapacity) * 100)}%` : '0%',
    },
  ];
}

const galpaoFields: CadastroField<GalpaoRecord>[] = [
  { key: 'name', label: 'Nome do Galpão', type: 'text', placeholder: 'Ex: Galpão A', required: true },
  { key: 'code', label: 'Código', type: 'text', placeholder: 'Ex: GALP-001', required: true },
  { key: 'location', label: 'Localização', type: 'text', placeholder: 'Ex: Setor Norte' },
  { key: 'capacity', label: 'Capacidade (aves)', type: 'number', required: true, min: 0 },
  { key: 'mortalityThresholdPercent', label: 'Limite de Mortalidade (%)', type: 'number', min: 0 },
];

export default function GalpoesPage({
  records,
  animals,
  onSave,
  onDelete,
  isLoading,
  isSyncing,
  errorMessage,
  onRetry,
}: GalpoesPageProps) {
  // Migrar registros para o novo formato
  const migratedRecords = records.map(migrateGalpaoRecord);

  const renderFormInsights = useCallback(
    (
      draft: Omit<GalpaoRecord, 'id' | 'createdAt'>,
      setDraft: React.Dispatch<React.SetStateAction<Omit<GalpaoRecord, 'id' | 'createdAt'>>>,
    ) => {
      const lotesDisponiveis = animals.filter(
        (animal) => !draft.lotes.includes(animal.id),
      );

      const handleAddLote = (animalId: string) => {
        const novosLotes = [...draft.lotes, animalId];
        const novoTotal = calculateCurrentBirdCount(novosLotes, animals);
        setDraft({
          ...draft,
          lotes: novosLotes,
          currentBirdCount: novoTotal,
        });
      };

      const handleRemoveLote = (animalId: string) => {
        const novosLotes = draft.lotes.filter((l) => l !== animalId);
        const novoTotal = calculateCurrentBirdCount(novosLotes, animals);
        setDraft({
          ...draft,
          lotes: novosLotes,
          currentBirdCount: novoTotal,
        });
      };

      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.08em] text-gray-500 mb-2">
              Lotes no Galpão
            </label>

            <div className="mb-3">
              <label className="block text-xs font-bold uppercase tracking-[0.08em] text-gray-500 mb-1">
                Adicionar Lote
              </label>
              <select
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b]"
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddLote(e.target.value);
                    e.target.value = '';
                  }
                }}
                defaultValue=""
              >
                <option value="">Selecione um lote</option>
                {lotesDisponiveis.map((animal) => (
                  <option key={animal.id} value={animal.id}>
                    {animal.tag} - {animal.quantity} aves
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              {draft.lotes.map((loteId) => {
                const animal = animals.find((a) => a.id === loteId);
                if (!animal) return null;
                return (
                  <div
                    key={loteId}
                    className="flex items-center justify-between rounded-2xl border border-gray-200 bg-slate-50 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0f1c2b]">{animal.tag}</p>
                      <p className="text-xs text-gray-500">{animal.currentQuantity ?? animal.quantity} aves</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveLote(loteId)}
                      className="px-3 py-1 rounded-full border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                    >
                      Remover
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
            <p className="text-sm font-medium text-blue-900">
              Total de aves no galpão: {draft.currentBirdCount}
            </p>
            {draft.capacity > 0 && (
              <p className="text-sm text-blue-800">
                Ocupação: {Math.round((draft.currentBirdCount / draft.capacity) * 100)}%
              </p>
            )}
          </div>
        </div>
      );
    },
    [animals],
  );

  return (
    <CadastroSection
      title="Cadastro • Galpões"
      description="Controle os galpões da sua granja, sua capacidade e os lotes que estão em cada um."
      searchPlaceholder="Buscar por nome, código, localização ou lotes"
      formTitle="Novo cadastro de galpão"
      itemLabel="galpão"
      records={migratedRecords}
      emptyValues={emptyValues}
      fields={galpaoFields}
      columns={columns}
      getSearchableText={(record) => getSearchableText(record, animals)}
      getSummary={getSummary}
      renderFormInsights={renderFormInsights}
      onSave={onSave}
      onDelete={onDelete}
      isLoading={isLoading}
      isSyncing={isSyncing}
      errorMessage={errorMessage}
      onRetry={onRetry}
    />
  );
}
