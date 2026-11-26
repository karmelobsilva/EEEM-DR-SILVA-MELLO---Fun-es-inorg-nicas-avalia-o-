import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, RotateCcw } from 'lucide-react';
import { Question } from '../data/questions';
import { ChemFormula, RichChemText } from './ChemFormula';

interface QuestionRendererProps {
  question: Question;
  answer: unknown;
  onChange: (value: unknown) => void;
}

const FORMULA_TOKEN_SET = new Set([
  'HNO3',
  'KNO3',
  'H2O',
  'KNO2',
  'H2SO4',
  'HF',
  'NaF',
  'NaCl',
  'HCl',
  'H+',
  'OH-',
  'Na+',
  'CaO',
  'CO2',
]);

export const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  answer,
  onChange,
}) => {
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);

  const renderInteractiveArea = () => {
    switch (question.format) {
      case 'triagem': {
        const selected = Array.isArray(answer) ? (answer as string[]) : [];
        const toggleId = (id: string) => {
          if (selected.includes(id)) {
            onChange(selected.filter((item) => item !== id));
          } else {
            onChange([...selected, id]);
          }
        };

        return (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Clique para selecionar todas as alternativas corretas.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {question.options.map((opt) => {
                const isSelected = selected.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleId(opt.id)}
                    aria-pressed={isSelected}
                    className={`min-h-[56px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50/70 text-slate-900 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <ChemFormula formula={opt.formula} className="text-base sm:text-lg font-semibold" />
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-sky-600 border-sky-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'associacao': {
        const currentMap = (
          answer && typeof answer === 'object' ? answer : {}
        ) as Record<string, string>;

        const handleSelect = (pairId: string, targetValue: string) => {
          onChange({
            ...currentMap,
            [pairId]: targetValue,
          });
        };

        return (
          <div className="space-y-3">
            {question.pairs.map((pair) => {
              const selectedVal = currentMap[pair.id] || '';
              return (
                <div
                  key={pair.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/60"
                >
                  <div className="flex items-center gap-3 min-w-[120px]">
                    <ChemFormula
                      formula={pair.formula}
                      className="text-base sm:text-lg font-semibold text-slate-900"
                    />
                  </div>
                  <div className="sm:w-72 w-full">
                    <label htmlFor={`assoc-${question.id}-${pair.id}`} className="sr-only">
                      Correspondência para {pair.formula}
                    </label>
                    <select
                      id={`assoc-${question.id}-${pair.id}`}
                      value={selectedVal}
                      onChange={(e) => handleSelect(pair.id, e.target.value)}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-lg border text-sm font-medium bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 ${
                        selectedVal
                          ? 'border-sky-600 text-slate-900'
                          : 'border-slate-300 text-slate-500'
                      }`}
                    >
                      <option value="">Selecione a correspondência...</option>
                      {question.shuffledTargets.map((target) => (
                        <option key={target} value={target}>
                          {target}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      case 'vf': {
        const currentMap = (
          answer && typeof answer === 'object' ? answer : {}
        ) as Record<string, 'V' | 'F'>;

        const handlePick = (statementId: string, val: 'V' | 'F') => {
          onChange({
            ...currentMap,
            [statementId]: val,
          });
        };

        return (
          <div className="space-y-3">
            {question.statements.map((stmt, idx) => {
              const selected = currentMap[stmt.id];
              return (
                <div
                  key={stmt.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                    <span className="font-semibold text-slate-500 mr-2 tabular-nums">
                      {idx + 1}.
                    </span>
                    <RichChemText text={stmt.text} />
                  </p>
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {(['V', 'F'] as const).map((choice) => {
                      const active = selected === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => handlePick(stmt.id, choice)}
                          aria-pressed={active}
                          className={`min-h-[44px] min-w-[52px] px-4 py-2 rounded-lg border text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                            active
                              ? 'border-sky-600 bg-sky-600 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      case 'lacuna': {
        const value = typeof answer === 'string' ? answer : '';
        return (
          <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70">
            <div className="flex flex-wrap items-center gap-2.5 text-base sm:text-lg text-slate-900 font-medium leading-relaxed">
              <RichChemText text={question.prefixText} />
              <label htmlFor={`lacuna-${question.id}`} className="sr-only">
                Resposta da lacuna
              </label>
              <input
                id={`lacuna-${question.id}`}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={question.placeholder}
                autoComplete="off"
                spellCheck={false}
                className={`min-h-[44px] w-48 sm:w-56 px-3.5 py-2 rounded-lg border-2 bg-white text-slate-900 placeholder:text-slate-400 text-base focus:outline-none focus:border-sky-600 transition-colors ${
                  question.isFormulaAnswer ? 'font-mono font-semibold' : 'font-medium'
                } ${value.trim() ? 'border-sky-500' : 'border-slate-300'}`}
              />
              <RichChemText text={question.suffixText} />
            </div>
          </div>
        );
      }

      case 'multipla_escolha': {
        const selectedId = typeof answer === 'string' ? answer : '';
        return (
          <div className="space-y-3">
            {question.options.map((opt) => {
              const active = selectedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange(opt.id)}
                  aria-pressed={active}
                  className={`w-full min-h-[52px] p-4 rounded-xl border text-left flex items-start gap-3.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                    active
                      ? 'border-sky-600 bg-sky-50/70 text-slate-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      active
                        ? 'bg-sky-600 border-sky-600 text-white'
                        : 'bg-slate-50 border-slate-300 text-slate-600'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed">
                    <RichChemText text={opt.text} />
                  </span>
                </button>
              );
            })}
          </div>
        );
      }

      case 'escala_ph': {
        const currentMap = (
          answer && typeof answer === 'object' ? answer : {}
        ) as Record<string, 'Ácido' | 'Neutro' | 'Básico'>;

        const handleClassify = (sampleId: string, category: 'Ácido' | 'Neutro' | 'Básico') => {
          onChange({
            ...currentMap,
            [sampleId]: category,
          });
        };

        return (
          <div className="space-y-4">
            {/* Barra visual de referência da Escala de pH (0 a 14) */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 tabular-nums">
                <span>0 · Muito Ácido</span>
                <span>7 · Neutro</span>
                <span>14 · Muito Básico</span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden flex">
                <div className="w-[46%] bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300" />
                <div className="w-[8%] bg-emerald-500" />
                <div className="w-[46%] bg-gradient-to-r from-teal-400 via-sky-500 to-indigo-600" />
              </div>
            </div>

            <div className="space-y-2.5">
              {question.samples.map((sample) => {
                const chosen = currentMap[sample.id];
                return (
                  <div
                    key={sample.id}
                    className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center justify-between sm:justify-start gap-3">
                      <span className="text-sm sm:text-base font-medium text-slate-900">
                        <RichChemText text={sample.label} />
                      </span>
                      <span className="font-mono text-xs sm:text-sm font-semibold text-slate-600 tabular-nums">
                        pH = {sample.ph.toFixed(1).replace('.', ',')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 sm:w-auto w-full shrink-0">
                      {(['Ácido', 'Neutro', 'Básico'] as const).map((cat) => {
                        const active = chosen === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => handleClassify(sample.id, cat)}
                            aria-pressed={active}
                            className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 ${
                              active
                                ? 'border-sky-600 bg-sky-600 text-white'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 'ordenacao': {
        const hasSavedOrder =
          Array.isArray(answer) && answer.length === question.items.length;
        const currentOrderIds = hasSavedOrder
          ? (answer as string[])
          : question.items.map((it) => it.id);

        const moveItem = (index: number, delta: -1 | 1) => {
          const targetIndex = index + delta;
          if (targetIndex < 0 || targetIndex >= currentOrderIds.length) return;
          const next = [...currentOrderIds];
          [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
          onChange(next);
        };

        return (
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500">{question.directionHint}</p>

            <div className="space-y-2.5">
              {currentOrderIds.map((id, index) => {
                const item = question.items.find((it) => it.id === id);
                if (!item) return null;
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-xl border bg-white flex items-center justify-between gap-3 transition-colors ${
                      hasSavedOrder ? 'border-sky-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {index + 1}º
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-medium text-slate-900 truncate">
                          {item.label}
                        </p>
                        <p className="text-xs font-mono text-slate-500 tabular-nums">
                          {item.phLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveItem(index, -1)}
                        disabled={index === 0}
                        aria-label={`Mover ${item.label} para cima`}
                        className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(index, 1)}
                        disabled={index === currentOrderIds.length - 1}
                        aria-label={`Mover ${item.label} para baixo`}
                        className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {!hasSavedOrder && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onChange(currentOrderIds)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 text-xs font-semibold transition-colors"
                >
                  Confirmar esta ordem
                </button>
              </div>
            )}
          </div>
        );
      }

      case 'banco_palavras': {
        const currentMap = (
          answer && typeof answer === 'object' ? answer : {}
        ) as Record<string, string>;
        const usedTokens = new Set(Object.values(currentMap));

        const pickToken = (token: string) => {
          // Usa o slot focado ou o primeiro slot vazio
          const targetSlot =
            (activeSlotId && question.slots.find((s) => s.id === activeSlotId)) ||
            question.slots.find((s) => !currentMap[s.id]) ||
            question.slots[0];

          if (!targetSlot) return;
          const nextMap = { ...currentMap, [targetSlot.id]: token };
          onChange(nextMap);

          const nextEmpty = question.slots.find((s) => !nextMap[s.id]);
          setActiveSlotId(nextEmpty ? nextEmpty.id : null);
        };

        const handleSlotClick = (slotId: string) => {
          if (currentMap[slotId]) {
            const nextMap = { ...currentMap };
            delete nextMap[slotId];
            onChange(nextMap);
            setActiveSlotId(slotId);
          } else {
            setActiveSlotId(slotId);
          }
        };

        const renderTokenLabel = (token: string) => {
          if (question.isFormulaTokens || FORMULA_TOKEN_SET.has(token)) {
            return <ChemFormula formula={token} />;
          }
          return <span>{token}</span>;
        };

        return (
          <div className="space-y-4">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 text-base sm:text-lg leading-loose text-slate-900">
              {question.templateParts.map((part, idx) => {
                if (part.type === 'text') {
                  return <span key={idx}>{part.value}</span>;
                }
                const filled = currentMap[part.slotId];
                const isFocused = activeSlotId === part.slotId;
                return (
                  <button
                    key={part.slotId}
                    type="button"
                    onClick={() => handleSlotClick(part.slotId)}
                    className={`inline-flex items-center justify-center min-w-[84px] min-h-[38px] px-3 py-1 mx-1 rounded-lg border-2 text-sm sm:text-base font-semibold align-middle transition-colors ${
                      filled
                        ? 'border-sky-600 bg-sky-50 text-sky-900 hover:bg-sky-100'
                        : isFocused
                        ? 'border-sky-600 bg-white text-sky-700 border-dashed'
                        : 'border-slate-300 bg-white text-slate-400 border-dashed hover:border-slate-400'
                    }`}
                  >
                    {filled ? renderTokenLabel(filled) : '[ ? ]'}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Clique em uma opção abaixo para preencher as lacunas (clique em uma lacuna preenchida para limpar):
                </p>
                {Object.keys(currentMap).length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange({});
                      setActiveSlotId(question.slots[0]?.id ?? null);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Limpar</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {question.wordBank.map((token) => {
                  const isUsed = usedTokens.has(token);
                  return (
                    <button
                      key={token}
                      type="button"
                      disabled={isUsed}
                      onClick={() => pickToken(token)}
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 font-semibold text-sm sm:text-base hover:border-sky-500 hover:bg-sky-50/50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                    >
                      {renderTokenLabel(token)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      case 'discursiva': {
        const value = typeof answer === 'string' ? answer : '';
        return (
          <div className="space-y-2">
            <label htmlFor={`discursiva-${question.id}`} className="sr-only">
              Sua resposta discursiva
            </label>
            <textarea
              id={`discursiva-${question.id}`}
              rows={5}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={question.placeholder}
              className="w-full p-4 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base leading-relaxed focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 transition-colors resize-y"
            />
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Questão avaliada pelo professor (Valor: 0,5 ponto)</span>
              <span className="tabular-nums">{value.length} caracteres</span>
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-700 tabular-nums">
            Questão {String(question.id).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{question.formatLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{question.topic}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Valor: {question.points.toFixed(1).replace('.', ',')} ponto
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug text-pretty">
          <RichChemText text={question.prompt} />
        </h2>
      </div>

      {renderInteractiveArea()}
    </div>
  );
};
