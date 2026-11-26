import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  FileCheck2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SCHOOL_INFO, SCHOOL_LOGO_SRC } from './config/school';
import {
  Question,
  StudentAnswers,
  buildRandomizedAssessment,
  gradeObjectiveQuestion,
  isQuestionAnswered,
} from './data/questions';
import { SchoolHeader } from './components/SchoolHeader';
import { AnionDrawer } from './components/AnionDrawer';
import { QuestionRenderer } from './components/QuestionRenderer';
import { RichChemText } from './components/ChemFormula';
import { generateEvaluationPdf } from './utils/pdfGenerator';

type AppPhase = 'start' | 'quiz' | 'results';

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('start');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>(() =>
    buildRandomizedAssessment()
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswers>({});
  const [isAnionDrawerOpen, setIsAnionDrawerOpen] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [completedAt, setCompletedAt] = useState<Date | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const canStart = studentName.trim().length >= 3 && studentClass.trim().length >= 1;
  const currentQuestion = activeQuestions[currentIndex];

  const answeredCount = useMemo(
    () => activeQuestions.filter((q) => isQuestionAnswered(q, answers[q.id])).length,
    [activeQuestions, answers]
  );

  const objectiveQuestions = useMemo(
    () => activeQuestions.filter((q) => q.format !== 'discursiva'),
    [activeQuestions]
  );

  const discursiveQuestions = useMemo(
    () => activeQuestions.filter((q) => q.format === 'discursiva'),
    [activeQuestions]
  );

  const gradedResults = useMemo(() => {
    const items = objectiveQuestions.map((q) => gradeObjectiveQuestion(q, answers[q.id]));
    const score = items.reduce((acc, item) => acc + item.pointsEarned, 0);
    const correctCount = items.filter((item) => item.isCorrect).length;
    return { items, score, correctCount };
  }, [objectiveQuestions, answers]);

  const handleStartActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStart) return;
    setActiveQuestions(buildRandomizedAssessment());
    setAnswers({});
    setCurrentIndex(0);
    setPhase('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnswerChange = (questionId: number, value: unknown) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleRequestFinish = () => {
    if (answeredCount < activeQuestions.length) {
      setShowSubmitConfirm(true);
      return;
    }
    finalizeAssessment();
  };

  const finalizeAssessment = () => {
    setShowSubmitConfirm(false);
    setIsAnionDrawerOpen(false);
    setCompletedAt(new Date());
    setPhase('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await generateEvaluationPdf({
        logoSrc: SCHOOL_LOGO_SRC,
        studentName: studentName.trim(),
        studentClass: studentClass.trim(),
        completedAt: completedAt ?? new Date(),
        objectiveScore: gradedResults.score,
        objectiveResults: gradedResults.items,
        discursiveQuestions,
        answers,
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleReset = () => {
    setActiveQuestions(buildRandomizedAssessment());
    setAnswers({});
    setCurrentIndex(0);
    setCompletedAt(null);
    setShowSubmitConfirm(false);
    setIsAnionDrawerOpen(false);
    setPhase('start');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <SchoolHeader
        logoSrc={SCHOOL_LOGO_SRC}
        studentName={phase !== 'start' ? studentName.trim() : undefined}
        studentClass={phase !== 'start' ? studentClass.trim() : undefined}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {phase === 'start' && (
          <section className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-7">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-sky-700">
                Avaliação Interativa · 20 Questões (10,0 pontos)
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                {SCHOOL_INFO.activityTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Conteúdos avaliados: {SCHOOL_INFO.topicsSummary}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-100 text-sm">
              <div>
                <p className="font-semibold text-slate-900">Questões Objetivas (1 a 16)</p>
                <p className="text-slate-600 mt-0.5 tabular-nums">
                  8,0 pontos (0,5 pt cada) · Correção automática
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Questões Discursivas (17 a 20)</p>
                <p className="text-slate-600 mt-0.5 tabular-nums">
                  2,0 pontos (0,5 pt cada) · Correção do professor
                </p>
              </div>
            </div>

            <form onSubmit={handleStartActivity} className="space-y-5">
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Nome completo do estudante
                </label>
                <input
                  id="student-name"
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Digite seu nome completo"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="student-class"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Turma
                </label>
                <input
                  id="student-class"
                  type="text"
                  list="turmas-sugestoes"
                  required
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  placeholder="Ex: 1ª série A, 1ª série B..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 transition-colors"
                />
                <datalist id="turmas-sugestoes">
                  <option value="1ª série A" />
                  <option value="1ª série B" />
                  <option value="1ª série C" />
                  <option value="1ª série D" />
                </datalist>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!canStart}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-sky-600 text-white font-semibold text-sm sm:text-base hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <span>Iniciar Atividade</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </section>
        )}

        {phase === 'quiz' && (
          <section className="space-y-5">
            {/* Barra de Progresso e Botão da Tabela de Ânions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-slate-800 tabular-nums">
                  Questão {currentIndex + 1} de {activeQuestions.length}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs sm:text-sm text-slate-500 tabular-nums">
                  {answeredCount} de {activeQuestions.length} respondidas
                </span>
              </div>

              {currentQuestion.usesAnionTable && (
                <button
                  type="button"
                  onClick={() => setIsAnionDrawerOpen(true)}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100 text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Tabela de Ânions</span>
                </button>
              )}
            </div>

            {/* Mapa rápido das 20 questões */}
            <div
              className="grid grid-cols-5 sm:grid-cols-10 gap-1.5"
              role="navigation"
              aria-label="Navegação entre questões"
            >
              {activeQuestions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const answered = isQuestionAnswered(q, answers[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowSubmitConfirm(false);
                    }}
                    className={`min-h-[36px] rounded-lg text-xs font-semibold tabular-nums border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 ${
                      isCurrent
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : answered
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                    aria-label={`Ir para questão ${q.id}`}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    {String(q.id).padStart(2, '0')}
                  </button>
                );
              })}
            </div>

            {/* Cartão da Questão Atual */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-8">
              <QuestionRenderer
                question={currentQuestion}
                answer={answers[currentQuestion.id]}
                onChange={(val) => handleAnswerChange(currentQuestion.id, val)}
              />
            </div>

            {/* Alerta inline caso haja questões em branco ao tentar finalizar */}
            {showSubmitConfirm && (
              <div
                role="alert"
                className="p-4 sm:p-5 rounded-xl border border-amber-300 bg-amber-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-amber-950">
                    Você ainda possui {activeQuestions.length - answeredCount} questão(ões) sem resposta.
                  </p>
                  <p className="text-xs sm:text-sm text-amber-800">
                    Deseja finalizar a avaliação mesmo assim ou voltar para revisar?
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(false)}
                    className="min-h-[40px] px-4 py-2 rounded-lg border border-amber-300 bg-white text-amber-900 text-xs sm:text-sm font-semibold hover:bg-amber-100/50 transition-colors whitespace-nowrap"
                  >
                    Continuar respondendo
                  </button>
                  <button
                    type="button"
                    onClick={finalizeAssessment}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Finalizar assim mesmo
                  </button>
                </div>
              </div>
            )}

            {/* Navegação Inferior */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCurrentIndex((i) => Math.max(0, i - 1));
                  setShowSubmitConfirm(false);
                }}
                disabled={currentIndex === 0}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>

              {currentIndex < activeQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1));
                    setShowSubmitConfirm(false);
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Próxima</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRequestFinish}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Finalizar Avaliação</span>
                </button>
              )}
            </div>
          </section>
        )}

        {phase === 'results' && (
          <section className="space-y-6">
            {/* Cartão Resumo da Pontuação */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-sky-700">Avaliação Concluída</p>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Resumo de Desempenho
                  </h1>
                  <p className="text-sm text-slate-600">
                    Estudante: <span className="font-semibold text-slate-900">{studentName}</span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    Turma: <span className="font-semibold text-slate-900">{studentClass}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={isGeneratingPdf}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 disabled:opacity-60 transition-colors inline-flex items-center gap-2 whitespace-nowrap shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {isGeneratingPdf ? 'Gerando PDF...' : 'Baixar Registro em PDF'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Quadro de Notas */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                  <p className="text-xs font-semibold text-slate-500">
                    Nota Parcial (Objetivas 1 a 16)
                  </p>
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">
                    {gradedResults.score.toFixed(1).replace('.', ',')} / 8,0 pts
                  </p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    {gradedResults.correctCount} de {objectiveQuestions.length} acertos (0,5 pt cada)
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                  <p className="text-xs font-semibold text-slate-500">
                    Questões Discursivas (17 a 20)
                  </p>
                  <p className="text-xl font-bold text-slate-800 font-mono tabular-nums">
                    [ _____ / 2,0 ]
                  </p>
                  <p className="text-xs text-amber-700 font-medium">
                    Aguardando correção do professor (Valor: 2,0 pontos)
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                  <p className="text-xs font-semibold text-slate-500">Nota Final (Professor)</p>
                  <p className="text-xl font-bold text-slate-800 font-mono tabular-nums">
                    [ _____ / 10,0 ]
                  </p>
                  <p className="text-xs text-slate-500">
                    Soma das objetivas + discursivas
                  </p>
                </div>
              </div>
            </div>

            {/* Conferência das Questões Objetivas (1 a 16) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                Correção das Questões Objetivas (1 a 16)
              </h2>

              <div className="divide-y divide-slate-100">
                {gradedResults.items.map((item) => (
                  <div
                    key={item.question.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-800 tabular-nums">
                          Questão {String(item.question.id).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.question.formatLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.question.topic}</span>
                      </div>
                      <p className="text-sm text-slate-700">
                        <span className="font-medium text-slate-500">Sua resposta: </span>
                        <span className="text-slate-900 font-medium">{item.studentSummary}</span>
                      </p>
                      {!item.isCorrect && (
                        <p className="text-sm text-slate-700">
                          <span className="font-medium text-slate-500">Gabarito: </span>
                          <span className="text-emerald-700 font-semibold">
                            {item.correctSummary}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                      {item.isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Certo (0,5 pt)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-rose-700">
                          <XCircle className="w-4 h-4" />
                          <span>Errado (0,0 pt)</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Respostas Discursivas Enviadas (17 a 20) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Respostas Discursivas Enviadas (17 a 20)
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  Aguardando correção do professor (Valor: 2,0 pontos)
                </span>
              </div>

              <div className="space-y-4">
                {discursiveQuestions.map((q) => {
                  const text =
                    typeof answers[q.id] === 'string'
                      ? (answers[q.id] as string).trim()
                      : '';
                  return (
                    <div
                      key={q.id}
                      className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700 tabular-nums">
                          Questão {String(q.id).padStart(2, '0')} · {q.topic}
                        </span>
                        <span className="text-xs font-mono font-semibold text-slate-600">
                          [ _____ / 0,5 pt ]
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        <RichChemText text={q.prompt} />
                      </p>
                      <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 whitespace-pre-wrap leading-relaxed">
                        {text || <span className="text-slate-400 italic">(Resposta em branco)</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Nova Tentativa</span>
              </button>
            </div>
          </section>
        )}
      </main>

      <AnionDrawer
        isOpen={isAnionDrawerOpen}
        onClose={() => setIsAnionDrawerOpen(false)}
      />
    </div>
  );
}
