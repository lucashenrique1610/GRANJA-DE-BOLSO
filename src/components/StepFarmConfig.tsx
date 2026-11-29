/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bird,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Megaphone,
  XCircle,
} from 'lucide-react';
import type { FarmConfigData } from '@/types';
import { validarCodigoDivulgador } from '@/lib/divulgador';
import type { ValidarCodigoDivulgadorResult } from '@/types';

interface StepFarmConfigProps {
  initialData: FarmConfigData & { referralCode?: string };
  onNext: (data: FarmConfigData & { referralCode?: string }) => void;
  onBack: () => void;
}

type ValidationState =
  | { kind: 'idle' }
  | { kind: 'validating' }
  | { kind: 'ok'; data: ValidarCodigoDivulgadorResult }
  | { kind: 'error'; data: ValidarCodigoDivulgadorResult };

export default function StepFarmConfig({
  initialData,
  onNext,
  onBack,
}: StepFarmConfigProps) {
  const [farmName, setFarmName] = useState(initialData.farmName);
  const [state, setState] = useState(initialData.state);
  const [city, setCity] = useState(initialData.city);
  const [birdCount, setBirdCount] = useState<number>(initialData.birdCount || 0);
  const [referralCode, setReferralCode] = useState<string>(initialData.referralCode ?? '');
  const [validation, setValidation] = useState<ValidationState>({ kind: 'idle' });
  const debounceRef = useRef<number | null>(null);

  const sanitizedReferral = useMemo(() => {
    const v = referralCode.trim().toUpperCase().replace(/[^A-Z0-9\-]/g, '');
    return v;
  }, [referralCode]);

  useEffect(() => {
    if (!sanitizedReferral) {
      setValidation({ kind: 'idle' });
      return;
    }

    if (validation.kind === 'validating') {
      return;
    }

    setValidation({ kind: 'validating' });

    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }

    debounceRef.current = window.setTimeout(() => {
      void (async () => {
        try {
          const result = await validarCodigoDivulgador(sanitizedReferral);
          if (!result.valido) {
            setValidation({ kind: 'error', data: result });
            return;
          }
          setValidation({ kind: 'ok', data: result });
        } catch {
          setValidation({
            kind: 'error',
            data: {
              valido: false,
              codigoFormatado: sanitizedReferral,
              divulgadorUserId: null,
              divulgadorNome: null,
              mensagem: 'Nao foi possivel validar o codigo agora. Verifique sua conexao e tente novamente.',
            },
          });
        }
      })();
    }, 450);

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [sanitizedReferral]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmName.trim()) {
      alert('Por favor, informe o nome da sua granja.');
      return;
    }
    if (!state) {
      alert('Por favor, selecione seu estado.');
      return;
    }
    if (!city.trim()) {
      alert('Por favor, informe sua cidade.');
      return;
    }
    if (birdCount < 0) {
      alert('A quantidade de aves não pode ser negativa.');
      return;
    }
    onNext({ farmName, state, city, birdCount, referralCode: sanitizedReferral });
  };

  return (
    <div className="bg-brand-main min-h-screen flex flex-col font-sans antialiased text-[#0f1c2b]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 flex items-center px-4 h-14 w-full top-0 sticky z-50">
        <button
          onClick={onBack}
          className="text-[#414752] hover:bg-slate-100 p-2 rounded-full transition-colors active:scale-95 flex items-center justify-center cursor-pointer"
          type="button"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-brand-primary justify-center flex-grow -ml-6">
          <Megaphone className="w-5 h-5" />
          <span className="font-bold text-lg text-brand-primary">Granja de Bolso</span>
        </div>
      </header>

      {/* Progress segment */}
      <div className="px-4 py-4 bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between items-center mb-2 text-xs">
            <span className="font-semibold text-gray-500 uppercase tracking-wider">Passo 2 de 4</span>
            <span className="font-semibold text-brand-primary">Dados da Granja</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full flex overflow-hidden gap-1.5">
            <div className="bg-brand-primary h-full w-1/4 rounded-full"></div>
            <div className="bg-brand-primary h-full w-1/4 rounded-full transition-all"></div>
            <div className="bg-slate-300/30 h-full w-1/4 rounded-full"></div>
            <div className="bg-slate-300/30 h-full w-1/4 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Main card */}
      <main className="flex-grow flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm">
          {/* Headline */}
          <div className="mb-6 text-center">
            <h1 className="text-xl md:text-2xl font-bold text-[#0f1c2b] mb-2 leading-snug">Configure sua operação</h1>
            <p className="text-xs md:text-sm text-[#414752]">
              Precisamos de alguns detalhes sobre a sua granja para personalizar sua experiência.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Farm Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#0f1c2b]" htmlFor="farm-name">
                Nome da Granja
              </label>
              <input
                id="farm-name"
                name="farm-name"
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="Ex: Granja São João"
                required
                className="w-full bg-slate-50 border border-gray-300 px-4 py-3 text-sm text-[#0f1c2b] focus:border-brand-primary focus:ring-1 focus:ring-brand-primary focus:bg-white outline-none transition-colors rounded-full"
              />
            </div>

            {/* State and City row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#0f1c2b]" htmlFor="state">
                  Estado
                </label>
                <div className="relative">
                  <select
                    id="state"
                    name="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-gray-300 px-4 py-3 text-sm text-[#0f1c2b] appearance-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary focus:bg-white outline-none transition-colors rounded-full"
                  >
                    <option value="" disabled>Selecione</option>
                    <option value="SP">São Paulo</option>
                    <option value="MG">Minas Gerais</option>
                    <option value="PR">Paraná</option>
                    <option value="RS">Rio Grande do Sul</option>
                    <option value="SC">Santa Catarina</option>
                    <option value="GO">Goiás</option>
                    <option value="BA">Bahia</option>
                    <option value="PE">Pernambuco</option>
                  </select>
                  <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#0f1c2b]" htmlFor="city">
                  Cidade
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex: Campinas"
                  required
                  className="w-full bg-slate-50 border border-gray-300 px-4 py-3 text-sm text-[#0f1c2b] focus:border-brand-primary focus:ring-1 focus:ring-brand-primary focus:bg-white outline-none transition-colors rounded-full"
                />
              </div>
            </div>

            {/* Bird count */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#0f1c2b]" htmlFor="bird-count">
                Quantidade de aves (Lote Inicial)
              </label>
              <div className="relative">
                <Bird className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                <input
                  id="bird-count"
                  type="number"
                  min="0"
                  value={birdCount || ''}
                  onChange={(e) => setBirdCount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full bg-slate-50 border border-gray-300 pl-12 pr-4 py-3 text-sm text-[#0f1c2b] focus:border-brand-primary focus:ring-1 focus:ring-brand-primary focus:bg-white outline-none transition-colors rounded-full"
                />
              </div>
              <p className="text-[11px] text-gray-400 font-medium">Estimativa para o seu primeiro lote acompanhado.</p>
            </div>

            {/* Referral code */}
            <div className="mt-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                  <Megaphone className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-black uppercase tracking-[0.1em] text-[#0f1c2b]" htmlFor="referral-code">
                      Codigo de indicacao
                    </label>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-500 ring-1 ring-slate-200">
                      Opcional
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Se voce recebeu um codigo de um divulgador, informe aqui.
                  </p>

                  <div className="mt-3">
                    <input
                      id="referral-code"
                      name="referral-code"
                      type="text"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      placeholder="Ex: GB-LUCA77"
                      className={[
                        'w-full bg-white border px-4 py-3 text-sm text-[#0f1c2b] outline-none transition-colors rounded-full',
                        validation.kind === 'ok'
                          ? 'border-emerald-300 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-200'
                          : validation.kind === 'error'
                            ? 'border-rose-300 focus:border-rose-500 focus:ring-1 focus:ring-rose-200'
                            : 'border-gray-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary',
                      ].join(' ')}
                    />
                  </div>

                  <div className="mt-3 min-h-[3.5rem]">
                    {validation.kind === 'validating' ? (
                      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-500 ring-1 ring-slate-200">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Validando codigo...
                      </span>
                    ) : null}
                    {validation.kind === 'ok' ? (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                        <div className="flex items-start gap-2 text-xs text-emerald-800">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <div>
                            <div className="font-black uppercase tracking-wide">Codigo valido!</div>
                            <p className="mt-1 leading-relaxed">
                              {validation.data.mensagem}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : null}
                    {validation.kind === 'error' ? (
                      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <div className="flex items-start gap-2 text-xs text-rose-800">
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                          <div>
                            <div className="font-black uppercase tracking-wide">Codigo invalido</div>
                            <p className="mt-1 leading-relaxed">
                              {validation.data.mensagem ||
                                'Nao encontramos este codigo. Verifique se digitou corretamente.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer action buttons */}
            <div className="pt-6 flex flex-col sm:flex-row gap-3 justify-between border-t border-gray-200">
              <button
                type="button"
                onClick={onBack}
                className="w-full sm:w-auto px-6 py-3 text-xs font-bold text-brand-primary bg-slate-100 hover:bg-slate-200 active:scale-95 border border-gray-200 transition-colors flex items-center justify-center gap-2 rounded-full cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 text-xs font-bold text-white bg-brand-primary hover:bg-brand-hover active:scale-95 transition-colors flex items-center justify-center gap-2 rounded-full cursor-pointer"
              >
                Próximo
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
