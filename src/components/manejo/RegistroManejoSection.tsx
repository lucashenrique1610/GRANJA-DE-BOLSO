import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Plus, CheckCircle2, FileDown, Edit3, Trash2, ChevronRight, Egg, Wheat, Scale } from 'lucide-react';
import {
  AnimalRecord,
  ManejoRecord,
  DisponibilidadeVenda,
  FormulationRecord,
  FormulatedFeedStockRecord,
  PurchaseRecord,
  IntelligentRecommendationContext,
  RecommendationFlow,
  Question,
  PersonalizedTip,
} from '@/types';
import { getAnimalLabel, NUTRITIONAL_TARGETS, getBirdAgeInDays, getPhaseByAge } from '@/lib/manejo';
import {
  TURNO_LABELS,
  TAMANHO_OVOS_LABELS,
  emptyManejoDraft,
  emptyDisponibilidadeDraft,
  numberFormatter,
} from './ManejoSection.constants';

type RegistroSubSection = 'form' | 'disponibilidade' | 'historico';
type ManejoFilters = { animalId: string; turno: string; fromDate: string; toDate: string };
type ManejoSortBy = 'date' | 'ovosColetados';
type ManejoSortOrder = 'asc' | 'desc';

interface RegistroManejoSectionProps {
  animals: AnimalRecord[];
  manejoRecords: ManejoRecord[];
  disponibilidadeVenda: DisponibilidadeVenda[];
  formulations: FormulationRecord[];
  formulatedFeedStock: FormulatedFeedStockRecord[];
  purchases: PurchaseRecord[];
  onSaveManejoRecord: (record: ManejoRecord) => Promise<void> | void;
  onDeleteManejoRecord: (id: string) => Promise<void> | void;
  onSaveDisponibilidadeVenda: (record: DisponibilidadeVenda) => Promise<void> | void;
  onDeleteDisponibilidadeVenda: (id: string) => Promise<void> | void;
  isSyncing?: boolean;

  registroSubSection: RegistroSubSection;
  setRegistroSubSection: (value: RegistroSubSection) => void;

  editingManejoId: string | null;
  setEditingManejoId: (value: string | null) => void;
  manejoDraft: Omit<ManejoRecord, 'id' | 'createdAt' | 'updatedAt'>;
  setManejoDraft: React.Dispatch<React.SetStateAction<Omit<ManejoRecord, 'id' | 'createdAt' | 'updatedAt'>>>;
  resetManejoForm: () => void;

  editingDisponibilidadeId: string | null;
  setEditingDisponibilidadeId: (value: string | null) => void;
  disponibilidadeDraft: Omit<DisponibilidadeVenda, 'id' | 'createdAt' | 'updatedAt'>;
  setDisponibilidadeDraft: React.Dispatch<React.SetStateAction<Omit<DisponibilidadeVenda, 'id' | 'createdAt' | 'updatedAt'>>>;
  resetDisponibilidadeForm: () => void;

  manejoSearch: string;
  setManejoSearch: (value: string) => void;
  manejoFilters: ManejoFilters;
  setManejoFilters: React.Dispatch<React.SetStateAction<ManejoFilters>>;
  manejoSortBy: ManejoSortBy;
  setManejoSortBy: (value: ManejoSortBy) => void;
  manejoSortOrder: ManejoSortOrder;
  setManejoSortOrder: (value: ManejoSortOrder) => void;

  intelligentContext?: IntelligentRecommendationContext;
  activeFlow?: RecommendationFlow | null;
  currentQuestion?: Question | null;
  personalizedTips?: PersonalizedTip[];
  isQuestionnaireComplete?: boolean;
  answerQuestion?: (questionId: string, value: any) => void;
  resetQuestionnaire?: () => void;

  handleSaveManejo: (event: React.FormEvent<HTMLFormElement>) => Promise<boolean>;
  handleSaveDisponibilidade: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  notifyValidation: (message: string) => boolean;
}

export function RegistroManejoSection(props: RegistroManejoSectionProps) {
  const {
    animals,
    manejoRecords,
    disponibilidadeVenda,
    formulations,
    formulatedFeedStock,
    purchases,
    onSaveManejoRecord,
    onDeleteManejoRecord,
    onSaveDisponibilidadeVenda,
    onDeleteDisponibilidadeVenda,
    isSyncing,
    registroSubSection,
    setRegistroSubSection,
    editingManejoId,
    setEditingManejoId,
    manejoDraft,
    setManejoDraft,
    editingDisponibilidadeId,
    setEditingDisponibilidadeId,
    disponibilidadeDraft,
    setDisponibilidadeDraft,
    manejoSearch,
    setManejoSearch,
    manejoFilters,
    setManejoFilters,
    manejoSortBy,
    setManejoSortBy,
    manejoSortOrder,
    setManejoSortOrder,
    resetManejoForm,
    resetDisponibilidadeForm,
  } = props;

  const {
    intelligentContext,
    activeFlow,
    currentQuestion,
    personalizedTips = [],
    isQuestionnaireComplete = true,
    answerQuestion,
    resetQuestionnaire,
    handleSaveManejo,
    handleSaveDisponibilidade,
    notifyValidation,
  } = props;

  const [manejoFormStep, setManejoFormStep] = useState(editingManejoId ? 4 : 1);

  useEffect(() => {
    setManejoFormStep(editingManejoId ? 4 : 1);
  }, [editingManejoId]);

  const animalMap = useMemo(() => new Map(animals.map((animal) => [animal.id, animal])), [animals]);

  // Calculate feed stock and days remaining
  const feedSummary = useMemo(() => {
    const selectedPurchase = purchases.find((purchase) => purchase.id === manejoDraft.purchasedFeedPurchaseId);
    const totalStock = selectedPurchase
      ? Number(selectedPurchase.feedRemainingKg ?? selectedPurchase.feedQuantityKg ?? 0)
      : formulatedFeedStock
          .filter(stock => stock.formulationId === manejoDraft.formulationId)
          .reduce((sum, stock) => sum + stock.quantityKg, 0);

    const selectedAnimal = animals.find(a => a.id === manejoDraft.animalId);
    
    let daysRemaining = null;
    if (selectedAnimal && totalStock > 0) {
      const ageDays = getBirdAgeInDays(selectedAnimal.birthDate);
      const phase = getPhaseByAge(ageDays);
      const birdCount = Math.max(0, Number(selectedAnimal.currentQuantity ?? selectedAnimal.quantity ?? 0));
      const dailyConsumptionPerBirdG = NUTRITIONAL_TARGETS[phase].consumption;
      const totalDailyConsumptionKg = (dailyConsumptionPerBirdG * birdCount) / 1000;
      
      if (totalDailyConsumptionKg > 0) {
        daysRemaining = totalStock / totalDailyConsumptionKg;
      }
    }

    return {
      totalStock,
      daysRemaining,
    };
  }, [formulatedFeedStock, manejoDraft.formulationId, manejoDraft.purchasedFeedPurchaseId, manejoDraft.animalId, animals, purchases]);

  const selectedFeedValue = manejoDraft.purchasedFeedPurchaseId
    ? `purchased:${manejoDraft.purchasedFeedPurchaseId}`
    : manejoDraft.formulationId
      ? `formulated:${manejoDraft.formulationId}`
      : '';

  // Filtered and sorted Manejo Records
  const filteredManejoRecords = useMemo(() => {
    let results = [...manejoRecords];

    if (manejoSearch.trim()) {
      const searchLower = manejoSearch.toLowerCase();
      results = results.filter(record => {
        const animal = animalMap.get(record.animalId);
        const animalLabel = animal ? getAnimalLabel(animal).toLowerCase() : '';
        const dateStr = new Date(record.date).toLocaleDateString('pt-BR');
        return (
          animalLabel.includes(searchLower) ||
          dateStr.includes(searchLower) ||
          String(record.ovosColetados).includes(searchLower)
        );
      });
    }

    if (manejoFilters.animalId) {
      results = results.filter(record => record.animalId === manejoFilters.animalId);
    }

    if (manejoFilters.turno) {
      results = results.filter(record => record.turno === manejoFilters.turno);
    }

    if (manejoFilters.fromDate) {
      results = results.filter(record => record.date >= manejoFilters.fromDate);
    }
    if (manejoFilters.toDate) {
      results = results.filter(record => record.date <= manejoFilters.toDate);
    }

    results.sort((a, b) => {
      if (manejoSortBy === 'date') {
        return manejoSortOrder === 'desc'
          ? new Date(b.date).getTime() - new Date(a.date).getTime()
          : new Date(a.date).getTime() - new Date(b.date).getTime();
      } else {
        return manejoSortOrder === 'desc'
          ? b.ovosColetados - a.ovosColetados
          : a.ovosColetados - b.ovosColetados;
      }
    });

    return results;
  }, [manejoRecords, manejoSearch, manejoFilters, manejoSortBy, manejoSortOrder, animalMap]);

  const submitManejoForm = async (event: React.FormEvent<HTMLFormElement>) => {
    const saved = await handleSaveManejo(event);
    if (saved) setManejoFormStep(1);
  };

  const continueFromProduction = () => {
    if (manejoDraft.ovosDanificados > manejoDraft.ovosColetados) {
      notifyValidation('A quantidade de ovos danificados não pode ser maior que a coletada.');
      return;
    }
    setManejoFormStep(3);
  };

  return (
    <section className="app-section-card">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-brand-primary" />
              <h2 className="text-lg font-extrabold text-[#0f1c2b]">Registro de Manejo</h2>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Preencha os dados da coleta, registre disponibilidade para venda e visualize o histórico.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRegistroSubSection('form')}
              className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-primary/20 transition-all hover:bg-brand-hover hover:shadow-lg"
            >
              <Plus className="h-4 w-4" />
              Novo Registro
            </button>
            <button
              type="button"
              onClick={() => setRegistroSubSection('disponibilidade')}
              className="inline-flex items-center gap-2 rounded-full border border-brand-primary px-4 py-2.5 text-sm font-bold text-brand-primary transition-all hover:bg-brand-primary/5"
            >
              <CheckCircle2 className="h-4 w-4" />
              Atualizar Disponibilidade
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRegistroSubSection('form')}
            className={[
              'rounded-full px-4 py-2 text-sm font-bold transition-colors',
              registroSubSection === 'form'
                ? 'bg-brand-primary text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-slate-50',
            ].join(' ')}
          >
            Formulário
          </button>
          <button
            type="button"
            onClick={() => setRegistroSubSection('disponibilidade')}
            className={[
              'rounded-full px-4 py-2 text-sm font-bold transition-colors',
              registroSubSection === 'disponibilidade'
                ? 'bg-brand-primary text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-slate-50',
            ].join(' ')}
          >
            Disponibilidade para Venda
          </button>
          <button
            type="button"
            onClick={() => setRegistroSubSection('historico')}
            className={[
              'rounded-full px-4 py-2 text-sm font-bold transition-colors',
              registroSubSection === 'historico'
                ? 'bg-brand-primary text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-slate-50',
            ].join(' ')}
          >
            Histórico de Manejo
          </button>
        </div>
      </div>
      
      {registroSubSection === 'form' && (
        <div className="mt-6">
          <div className="mb-5 rounded-2xl border border-brand-primary/15 bg-brand-primary/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#0f1c2b]">Etapa {manejoFormStep} de 4</p>
                <p className="mt-1 text-xs text-gray-600">Preencha uma parte por vez. Você pode revisar as etapas anteriores.</p>
              </div>
              <span className="text-sm font-bold text-brand-primary">{Math.round((manejoFormStep / 4) * 100)}%</span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-white"
              role="progressbar"
              aria-label="Progresso do registro de manejo"
              aria-valuemin={1}
              aria-valuemax={4}
              aria-valuenow={manejoFormStep}
            >
              <div
                className="h-full rounded-full bg-brand-primary transition-all"
                style={{ width: `${(manejoFormStep / 4) * 100}%` }}
              />
            </div>
          </div>

          <form className="space-y-4" onSubmit={submitManejoForm}>
            <section className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary/10 text-sm font-extrabold text-brand-primary">1</span>
                <div>
                  <h3 className="font-extrabold text-[#0f1c2b]">Identificação</h3>
                  <p className="text-sm text-gray-500">Escolha a data, o lote e o turno do manejo.</p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Data</span>
                  <input
                    type="date"
                    value={manejoDraft.date}
                    onChange={(e) => setManejoDraft((prev) => ({ ...prev, date: e.target.value }))}
                    className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Lote</span>
                  <select
                    value={manejoDraft.animalId}
                    onChange={(e) => {
                      const selectedAnimalId = e.target.value;
                      const selectedAnimal = animals.find((a) => a.id === selectedAnimalId);
                      const matchingFormulation = formulations.find((f) => {
                        const fAnimalId = String(f.animalId || '').trim();
                        const sAnimalId = String(selectedAnimalId || '').trim();
                        return fAnimalId === sAnimalId && fAnimalId !== '';
                      });

                      let recommendedRacaoKg = 0;
                      if (selectedAnimal) {
                        const ageDays = getBirdAgeInDays(selectedAnimal.birthDate);
                        const phase = getPhaseByAge(ageDays);
                        const birdCount = Math.max(0, Number(selectedAnimal.currentQuantity ?? selectedAnimal.quantity ?? 0));
                        const consumptionPerBirdG = NUTRITIONAL_TARGETS[phase].consumption;
                        recommendedRacaoKg = (consumptionPerBirdG * birdCount) / 1000;
                      }
                      setManejoDraft((prev) => ({
                        ...prev,
                        animalId: selectedAnimalId,
                        formulationId: matchingFormulation?.id || '',
                        purchasedFeedPurchaseId: undefined,
                        racaoKg: recommendedRacaoKg,
                      }));
                      if (!selectedAnimalId) setManejoFormStep(1);
                    }}
                    className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                  >
                    <option value="">Selecione</option>
                    {animals.map((animal) => (
                      <option key={animal.id} value={animal.id}>
                        {getAnimalLabel(animal)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Turno</span>
                  <select
                    value={manejoDraft.turno}
                    onChange={(e) => setManejoDraft((prev) => ({ ...prev, turno: e.target.value as ManejoRecord['turno'] }))}
                    className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                  >
                    {Object.entries(TURNO_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {manejoFormStep === 1 && (
                <button
                  type="button"
                  onClick={() => setManejoFormStep(2)}
                  disabled={!manejoDraft.date || !manejoDraft.animalId}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Informar produção
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </section>

            {manejoFormStep >= 2 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary"><Egg className="h-4 w-4" /></span>
                  <div>
                    <h3 className="font-extrabold text-[#0f1c2b]">Produção de ovos</h3>
                    <p className="text-sm text-gray-500">Registre a coleta e os ovos danificados.</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Ovos coletados</span>
                    <input
                      type="number"
                      min="0"
                      value={manejoDraft.ovosColetados}
                      onChange={(e) => setManejoDraft((prev) => ({ ...prev, ovosColetados: Number(e.target.value) }))}
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Ovos danificados</span>
                    <input
                      type="number"
                      min="0"
                      value={manejoDraft.ovosDanificados}
                      onChange={(e) => setManejoDraft((prev) => ({ ...prev, ovosDanificados: Number(e.target.value) }))}
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                    />
                  </label>
                </div>
                {manejoFormStep === 2 && (
                  <button
                    type="button"
                    onClick={continueFromProduction}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                  >
                    Informar alimentação
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </section>
            )}

            {manejoFormStep >= 3 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary"><Wheat className="h-4 w-4" /></span>
                  <div>
                    <h3 className="font-extrabold text-[#0f1c2b]">Alimentação</h3>
                    <p className="text-sm text-gray-500">A ração sugerida acompanha o lote e pode ser ajustada.</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Ração utilizada</span>
                    <select
                      value={selectedFeedValue}
                      onChange={(e) => {
                        const [source, id] = e.target.value.split(':', 2);
                        setManejoDraft((prev) => ({
                          ...prev,
                          formulationId: source === 'formulated' ? id : '',
                          purchasedFeedPurchaseId: source === 'purchased' ? id : undefined,
                        }));
                      }}
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                    >
                      <option value="">Selecione uma ração</option>
                      <optgroup label="Produção própria">
                        {formulations.filter((f) => !f.animalId || f.animalId === manejoDraft.animalId).map((formulation) => (
                          <option key={formulation.id} value={`formulated:${formulation.id}`}>
                            {formulation.name}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Ração comprada">
                        {purchases.map((purchase) => (
                          <option key={purchase.id} value={`purchased:${purchase.id}`}>
                            {purchase.itemName} — {Number(purchase.feedRemainingKg ?? purchase.feedQuantityKg ?? 0).toFixed(1)} kg disponíveis
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Ração consumida (kg)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={manejoDraft.racaoKg}
                      onChange={(e) => setManejoDraft((prev) => ({ ...prev, racaoKg: Number(e.target.value) }))}
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                    />
                  </label>
                </div>
                {manejoFormStep === 3 && (
                  <button
                    type="button"
                    onClick={() => setManejoFormStep(4)}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                  >
                    Informar qualidade e ambiente
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </section>
            )}

            {manejoFormStep >= 4 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary"><Scale className="h-4 w-4" /></span>
                  <div>
                    <h3 className="font-extrabold text-[#0f1c2b]">Qualidade e ambiente</h3>
                    <p className="text-sm text-gray-500">Esses dados são opcionais e ajudam a acompanhar o lote.</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Peso médio dos ovos (g)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={manejoDraft.pesoMedioOvos}
                      onChange={(e) => setManejoDraft((prev) => ({ ...prev, pesoMedioOvos: Number(e.target.value) }))}
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Tamanho dos ovos</span>
                    <select
                      value={manejoDraft.tamanhoOvos}
                      onChange={(e) => setManejoDraft((prev) => ({ ...prev, tamanhoOvos: e.target.value }))}
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                    >
                      {Object.entries(TAMANHO_OVOS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Porta aberta</span>
                    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3">
                      <input
                        type="checkbox"
                        checked={manejoDraft.portaAberta}
                        onChange={(e) => setManejoDraft((prev) => ({ ...prev, portaAberta: e.target.checked }))}
                      />
                      <span className="text-sm text-[#0f1c2b]">{manejoDraft.portaAberta ? 'Sim' : 'Não'}</span>
                    </div>
                  </label>
                </div>

                <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                  <h4 className="text-sm font-extrabold text-[#0f1c2b]">Resumo do registro</h4>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-xs text-gray-500">Ovos bons</p>
                      <p className="text-xl font-extrabold text-[#0f1c2b]">{manejoDraft.ovosColetados - manejoDraft.ovosDanificados}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Taxa de danificação</p>
                      <p className="text-xl font-extrabold text-[#0f1c2b]">
                        {manejoDraft.ovosColetados > 0
                          ? `${((manejoDraft.ovosDanificados / manejoDraft.ovosColetados) * 100).toFixed(1)}%`
                          : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Ração do dia</p>
                      <p className="text-xl font-extrabold text-[#0f1c2b]">{manejoDraft.racaoKg.toFixed(1)} kg</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Ração disponível</p>
                      <p className="text-xl font-extrabold text-[#0f1c2b]">{feedSummary.totalStock.toFixed(1)} kg</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Dias de ração estimados</p>
                      <p className="text-xl font-extrabold text-[#0f1c2b]">
                        {feedSummary.daysRemaining !== null ? `${Math.floor(feedSummary.daysRemaining)} dias` : '-'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isSyncing}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {editingManejoId ? 'Atualizar registro' : 'Salvar registro'}
                  </button>
                  {editingManejoId && (
                    <button
                      type="button"
                      onClick={() => {
                        resetManejoForm();
                        setManejoFormStep(1);
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-slate-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Cancelar edição
                    </button>
                  )}
                </div>
              </section>
            )}
          </form>
        </div>
      )}
      
      {registroSubSection === 'disponibilidade' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-brand-primary" />
                <h3 className="text-lg font-extrabold text-[#0f1c2b]">Disponibilidade para Venda</h3>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Atualize a disponibilidade de galinhas vivas, limpas e cama de aviário.
              </p>
            </div>
          </div>

          <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSaveDisponibilidade}>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Data</span>
              <input
                type="date"
                value={disponibilidadeDraft.date}
                onChange={(e) => setDisponibilidadeDraft((prev) => ({ ...prev, date: e.target.value }))}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </label>
            <div></div>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Galinhas Vivas</span>
              <input
                type="number"
                min="0"
                value={disponibilidadeDraft.galinhasVivas}
                onChange={(e) => setDisponibilidadeDraft((prev) => ({ ...prev, galinhasVivas: Number(e.target.value) }))}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Galinhas Limpas</span>
              <input
                type="number"
                min="0"
                value={disponibilidadeDraft.galinhasLimpas}
                onChange={(e) => setDisponibilidadeDraft((prev) => ({ ...prev, galinhasLimpas: Number(e.target.value) }))}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5 md:col-span-2">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Cama de Aviário (unidades)</span>
              <input
                type="number"
                min="0"
                value={disponibilidadeDraft.camaAviarioUnidades}
                onChange={(e) => setDisponibilidadeDraft((prev) => ({ ...prev, camaAviarioUnidades: Number(e.target.value) }))}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </label>
            <div className="md:col-span-2 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSyncing}
                className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {editingDisponibilidadeId ? 'Atualizar Disponibilidade' : 'Salvar Disponibilidade'}
              </button>
              {editingDisponibilidadeId && (
                <button
                  type="button"
                  onClick={resetDisponibilidadeForm}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-slate-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="mt-8">
            <h3 className="text-sm font-extrabold text-[#0f1c2b]">Últimos Registros de Disponibilidade</h3>
            <div className="mt-4 space-y-3">
              {disponibilidadeVenda.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 px-4 py-8 text-sm text-gray-500">
                  Nenhum registro de disponibilidade ainda.
                </div>
              ) : (
                [...disponibilidadeVenda]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map((disp) => (
                    <div key={disp.id} className="rounded-2xl border border-gray-200 bg-slate-50 p-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="text-base font-extrabold text-[#0f1c2b]">
                            {new Date(disp.date).toLocaleDateString('pt-BR')}
                          </div>
                          <div className="mt-2 grid gap-2 text-xs text-gray-500 md:grid-cols-3">
                            <span className="rounded-full bg-white px-3 py-1">
                              Galinhas Vivas: {numberFormatter.format(disp.galinhasVivas)}
                            </span>
                            <span className="rounded-full bg-white px-3 py-1">
                              Galinhas Limpas: {numberFormatter.format(disp.galinhasLimpas)}
                            </span>
                            <span className="rounded-full bg-white px-3 py-1">
                              Cama: {numberFormatter.format(disp.camaAviarioUnidades)} un.
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const { id, createdAt, updatedAt, ...rest } = disp;
                              setEditingDisponibilidadeId(id);
                              setDisponibilidadeDraft(rest);
                            }}
                            className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-xs font-bold text-gray-700 transition-colors hover:bg-white"
                          >
                            <Edit3 className="h-4 w-4" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteDisponibilidadeVenda(disp.id)}
                            disabled={isSyncing}
                            className="inline-flex items-center gap-2 rounded-full border border-red-300 px-4 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                          >
                            <Trash2 className="h-4 w-4" />
                            Excluir
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}
      
      {registroSubSection === 'historico' && (
        <div className="mt-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <FileDown className="h-5 w-5 text-brand-primary" />
                  <h3 className="text-lg font-extrabold text-[#0f1c2b]">Histórico de Manejo</h3>
                </div>
                <p className="mt-2 text-sm text-gray-500">Visualize e edite registros anteriores de manejo.</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Buscar</span>
                <input
                  type="text"
                  value={manejoSearch}
                  onChange={(e) => setManejoSearch(e.target.value)}
                  placeholder="Buscar por lote ou data..."
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Lote</span>
                <select
                  value={manejoFilters.animalId}
                  onChange={(e) => setManejoFilters({ ...manejoFilters, animalId: e.target.value })}
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                >
                  <option value="">Todos</option>
                  {animals.map((animal) => (
                    <option key={animal.id} value={animal.id}>
                      {getAnimalLabel(animal)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Turno</span>
                <select
                  value={manejoFilters.turno}
                  onChange={(e) => setManejoFilters({ ...manejoFilters, turno: e.target.value })}
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                >
                  <option value="">Todos</option>
                  {Object.entries(TURNO_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setManejoSortBy('date');
                    setManejoSortOrder(manejoSortOrder === 'desc' ? 'asc' : 'desc');
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2.5 text-sm font-bold text-gray-700 transition-all hover:bg-slate-50"
                >
                  Ordenar por Data
                  {manejoSortBy === 'date' && (manejoSortOrder === 'desc' ? '↓' : '↑')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManejoSortBy('ovosColetados');
                    setManejoSortOrder(manejoSortOrder === 'desc' ? 'asc' : 'desc');
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2.5 text-sm font-bold text-gray-700 transition-all hover:bg-slate-50"
                >
                  Ordenar por Ovos
                  {manejoSortBy === 'ovosColetados' && (manejoSortOrder === 'desc' ? '↓' : '↑')}
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Data Início</span>
                <input
                  type="date"
                  value={manejoFilters.fromDate}
                  onChange={(e) => setManejoFilters({ ...manejoFilters, fromDate: e.target.value })}
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-gray-500">Data Fim</span>
                <input
                  type="date"
                  value={manejoFilters.toDate}
                  onChange={(e) => setManejoFilters({ ...manejoFilters, toDate: e.target.value })}
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-[#0f1c2b] outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                />
              </label>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            {filteredManejoRecords.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 px-4 py-8 text-sm text-gray-500">
                Nenhum registro de manejo encontrado.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Data
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Lote
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Turno
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Ovos Coletados
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Ovos Danificados
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Ovos Bons
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Ração (kg)
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Ração
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredManejoRecords.map((record) => {
                    const animal = animalMap.get(record.animalId);
                    const formulation = formulations.find((f) => f.id === record.formulationId);
                    const purchasedFeed = purchases.find((purchase) => purchase.id === record.purchasedFeedPurchaseId);
                    const ovosBons = record.ovosColetados - record.ovosDanificados;
                    return (
                      <tr key={record.id}>
                        <td className="px-4 py-3 text-sm text-[#0f1c2b]">
                          {new Date(record.date).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {animal ? getAnimalLabel(animal) : 'Lote removido'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">{TURNO_LABELS[record.turno]}</td>
                        <td className="px-4 py-3 text-sm text-[#0f1c2b]">
                          {numberFormatter.format(record.ovosColetados)}
                        </td>
                        <td className="px-4 py-3 text-sm text-red-600">
                          {numberFormatter.format(record.ovosDanificados)}
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-green-600">{numberFormatter.format(ovosBons)}</td>
                        <td className="px-4 py-3 text-sm text-[#0f1c2b]">{record.racaoKg}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {purchasedFeed?.itemName || formulation?.name || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const { id, createdAt, updatedAt, ...rest } = record;
                                setEditingManejoId(id);
                                setManejoDraft(rest);
                                setRegistroSubSection('form');
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-gray-300 px-3 py-1 text-xs font-bold text-gray-700 transition-colors hover:bg-slate-50"
                            >
                              <Edit3 className="h-3 w-3" />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => void onDeleteManejoRecord(record.id)}
                              disabled={isSyncing}
                              className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                            >
                              <Trash2 className="h-3 w-3" />
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default RegistroManejoSection;
