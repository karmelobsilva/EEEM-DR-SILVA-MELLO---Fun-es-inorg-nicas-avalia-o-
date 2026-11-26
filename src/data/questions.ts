import { formatFormulaForPdf } from '../components/ChemFormula';

export type QuestionFormat =
  | 'triagem'
  | 'associacao'
  | 'vf'
  | 'lacuna'
  | 'multipla_escolha'
  | 'escala_ph'
  | 'ordenacao'
  | 'banco_palavras'
  | 'discursiva';

export interface TriagemOption {
  id: string;
  formula: string;
}

export interface AssociacaoPair {
  id: string;
  formula: string;
  target: string;
}

export interface VfStatement {
  id: string;
  text: string;
  correct: 'V' | 'F';
}

export interface MultiplaEscolhaOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface PhSampleItem {
  id: string;
  label: string;
  ph: number;
  correct: 'Ácido' | 'Neutro' | 'Básico';
}

export interface OrdenacaoItem {
  id: string;
  label: string;
  phLabel: string;
}

export interface BancoPalavrasSlot {
  id: string;
  correctToken: string;
}

export interface BaseQuestion {
  id: number;
  variantKey: string;
  format: QuestionFormat;
  formatLabel: string;
  topic: string;
  points: number;
  usesAnionTable: boolean;
  prompt: string;
  shortPromptForPdf: string;
}

export interface TriagemQuestion extends BaseQuestion {
  format: 'triagem';
  options: TriagemOption[];
  correctIds: string[];
}

export interface AssociacaoQuestion extends BaseQuestion {
  format: 'associacao';
  pairs: AssociacaoPair[];
  shuffledTargets: string[];
}

export interface VfQuestion extends BaseQuestion {
  format: 'vf';
  statements: VfStatement[];
}

export interface LacunaQuestion extends BaseQuestion {
  format: 'lacuna';
  prefixText: string;
  suffixText: string;
  placeholder: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  isFormulaAnswer?: boolean;
}

export interface MultiplaEscolhaQuestion extends BaseQuestion {
  format: 'multipla_escolha';
  options: MultiplaEscolhaOption[];
  correctOptionId: 'A' | 'B' | 'C' | 'D';
}

export interface EscalaPhQuestion extends BaseQuestion {
  format: 'escala_ph';
  samples: PhSampleItem[];
}

export interface OrdenacaoQuestion extends BaseQuestion {
  format: 'ordenacao';
  directionHint: string;
  items: OrdenacaoItem[];
  correctOrderIds: string[];
}

export interface BancoPalavrasQuestion extends BaseQuestion {
  format: 'banco_palavras';
  /** Segmentos alternados: texto comum e lacunas {{slotId}} */
  templateParts: Array<{ type: 'text'; value: string } | { type: 'slot'; slotId: string }>;
  slots: BancoPalavrasSlot[];
  wordBank: string[];
  isFormulaTokens?: boolean;
}

export interface DiscursivaQuestion extends BaseQuestion {
  format: 'discursiva';
  placeholder: string;
}

export type Question =
  | TriagemQuestion
  | AssociacaoQuestion
  | VfQuestion
  | LacunaQuestion
  | MultiplaEscolhaQuestion
  | EscalaPhQuestion
  | OrdenacaoQuestion
  | BancoPalavrasQuestion
  | DiscursivaQuestion;

export type StudentAnswers = Record<number, unknown>;

/**
 * Banco de variações para 20 questões (0,5 ponto cada = 10,0 pontos no total):
 * - Slots 1 a 16: Questões Objetivas Auto-corrigíveis (8,0 pontos = 80%)
 * - Slots 17 a 20: Questões Discursivas (2,0 pontos = 20%)
 * Cada slot possui 2 variações equivalentes com respostas pré-definidas.
 */
export const QUESTION_BANK: Question[][] = [
  // 01 — Classificação por Clique (Ácidos ou Bases)
  [
    {
      id: 1,
      variantKey: 'Q01-A',
      format: 'triagem',
      formatLabel: 'Classificação por Clique',
      topic: 'Identificação de Ácidos',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Segundo Arrhenius, ácidos são compostos que em solução aquosa liberam cátions [[H+]]. Selecione todas as substâncias abaixo que pertencem à função Ácido:',
      shortPromptForPdf: 'Selecione todas as substâncias classificadas como Ácido.',
      options: [
        { id: 'HCl', formula: 'HCl' },
        { id: 'NaOH', formula: 'NaOH' },
        { id: 'H2SO4', formula: 'H2SO4' },
        { id: 'CaO', formula: 'CaO' },
        { id: 'HNO3', formula: 'HNO3' },
        { id: 'NaCl', formula: 'NaCl' },
      ],
      correctIds: ['HCl', 'H2SO4', 'HNO3'],
    },
    {
      id: 1,
      variantKey: 'Q01-B',
      format: 'triagem',
      formatLabel: 'Classificação por Clique',
      topic: 'Identificação de Bases',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Segundo Arrhenius, bases (hidróxidos) são compostos que em solução aquosa liberam ânions [[OH-]]. Selecione todas as substâncias abaixo que pertencem à função Base:',
      shortPromptForPdf: 'Selecione todas as substâncias classificadas como Base.',
      options: [
        { id: 'NaOH', formula: 'NaOH' },
        { id: 'HBr', formula: 'HBr' },
        { id: 'Ca(OH)2', formula: 'Ca(OH)2' },
        { id: 'CO2', formula: 'CO2' },
        { id: 'Mg(OH)2', formula: 'Mg(OH)2' },
        { id: 'KCl', formula: 'KCl' },
      ],
      correctIds: ['NaOH', 'Ca(OH)2', 'Mg(OH)2'],
    },
  ],

  // 02 — Associação (Funções e Nomenclatura Geral)
  [
    {
      id: 2,
      variantKey: 'Q02-A',
      format: 'associacao',
      formatLabel: 'Associação',
      topic: 'Funções e Nomenclatura',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Correlacione cada fórmula química à sua respectiva nomenclatura oficial. Caso precise confirmar o nome dos ânions, consulte a Tabela de Ânions.',
      shortPromptForPdf: 'Correlacione as fórmulas químicas às suas nomenclaturas oficiais.',
      pairs: [
        { id: 'p1', formula: 'H2SO4', target: 'Ácido sulfúrico' },
        { id: 'p2', formula: 'Ca(OH)2', target: 'Hidróxido de cálcio' },
        { id: 'p3', formula: 'KNO3', target: 'Nitrato de potássio' },
        { id: 'p4', formula: 'Fe2O3', target: 'Óxido de ferro III' },
      ],
      shuffledTargets: [
        'Nitrato de potássio',
        'Ácido sulfúrico',
        'Óxido de ferro III',
        'Hidróxido de cálcio',
      ],
    },
    {
      id: 2,
      variantKey: 'Q02-B',
      format: 'associacao',
      formatLabel: 'Associação',
      topic: 'Funções e Nomenclatura',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Relacione cada fórmula química à sua nomenclatura oficial correta (consulte a Tabela de Ânions se necessário):',
      shortPromptForPdf: 'Correlacione as fórmulas químicas às suas nomenclaturas oficiais.',
      pairs: [
        { id: 'p1', formula: 'HNO3', target: 'Ácido nítrico' },
        { id: 'p2', formula: 'NaOH', target: 'Hidróxido de sódio' },
        { id: 'p3', formula: 'CaSO4', target: 'Sulfato de cálcio' },
        { id: 'p4', formula: 'CuO', target: 'Óxido de cobre II' },
      ],
      shuffledTargets: [
        'Sulfato de cálcio',
        'Ácido nítrico',
        'Óxido de cobre II',
        'Hidróxido de sódio',
      ],
    },
  ],

  // 03 — Classificador na Escala de pH (NOVO FORMATO)
  [
    {
      id: 3,
      variantKey: 'Q03-A',
      format: 'escala_ph',
      formatLabel: 'Classificador de pH',
      topic: 'Escala de pH (Amostras)',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Com base na escala de pH (0 a 14), classifique cada amostra aquosa abaixo como Ácido, Neutro ou Básico:',
      shortPromptForPdf: 'Classifique as amostras em Ácido, Neutro ou Básico pelo pH.',
      samples: [
        { id: 'ph1', label: 'Suco de limão', ph: 2.2, correct: 'Ácido' },
        { id: 'ph2', label: 'Água pura (25 °C)', ph: 7.0, correct: 'Neutro' },
        { id: 'ph3', label: 'Leite de magnésia', ph: 10.5, correct: 'Básico' },
        { id: 'ph4', label: 'Café preto', ph: 5.0, correct: 'Ácido' },
      ],
    },
    {
      id: 3,
      variantKey: 'Q03-B',
      format: 'escala_ph',
      formatLabel: 'Classificador de pH',
      topic: 'Escala de pH (Amostras)',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Observe o valor de pH medido para cada solução cotidiana e classifique o meio como Ácido, Neutro ou Básico:',
      shortPromptForPdf: 'Classifique as amostras em Ácido, Neutro ou Básico pelo pH.',
      samples: [
        { id: 'ph1', label: 'Vinagre de maçã', ph: 3.1, correct: 'Ácido' },
        { id: 'ph2', label: 'Solução de sabão', ph: 9.8, correct: 'Básico' },
        { id: 'ph3', label: 'Água destilada', ph: 7.0, correct: 'Neutro' },
        { id: 'ph4', label: 'Soda cáustica diluída', ph: 12.6, correct: 'Básico' },
      ],
    },
  ],

  // 04 — Complete a Lacuna (Nomenclatura de Sais)
  [
    {
      id: 4,
      variantKey: 'Q04-A',
      format: 'lacuna',
      formatLabel: 'Complete a Lacuna',
      topic: 'Nomenclatura de Sais',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'O composto iônico [[Na2CO3]] é um sal muito utilizado na fabricação de vidros e produtos de limpeza. Preencha a lacuna com o nome do ânion correspondente:',
      shortPromptForPdf: 'Complete o nome oficial do sal Na2CO3.',
      prefixText: 'O sal [[Na2CO3]] recebe o nome oficial de:',
      suffixText: 'de sódio.',
      placeholder: 'Nome do ânion',
      acceptedAnswers: ['carbonato', 'carbonato de sodio'],
      displayAnswer: 'Carbonato (Carbonato de sódio)',
    },
    {
      id: 4,
      variantKey: 'Q04-B',
      format: 'lacuna',
      formatLabel: 'Complete a Lacuna',
      topic: 'Nomenclatura de Sais',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'O composto [[K2SO4]] é um sal amplamente empregado na agricultura. Consulte a Tabela de Ânions se precisar e complete o nome do sal:',
      shortPromptForPdf: 'Complete o nome oficial do sal K2SO4.',
      prefixText: 'O sal [[K2SO4]] recebe o nome oficial de:',
      suffixText: 'de potássio.',
      placeholder: 'Nome do ânion',
      acceptedAnswers: ['sulfato', 'sulfato de potassio'],
      displayAnswer: 'Sulfato (Sulfato de potássio)',
    },
  ],

  // 05 — Múltipla Escolha Contextualizada (Cotidiano e Neutralização)
  [
    {
      id: 5,
      variantKey: 'Q05-A',
      format: 'multipla_escolha',
      formatLabel: 'Múltipla Escolha',
      topic: 'Neutralização no Cotidiano',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'O suco gástrico contém ácido clorídrico ([[HCl]]), mantendo o pH em torno de 2,0. Para aliviar a azia, utiliza-se o "leite de magnésia", que contém hidróxido de magnésio ([[Mg(OH)2]]). Qual é a função desse composto e o que ocorre com o pH estomacal?',
      shortPromptForPdf: 'Função do Mg(OH)2 no leite de magnésia e efeito no pH gástrico.',
      options: [
        {
          id: 'A',
          text: 'É um ácido; o pH diminui ainda mais, aumentando a acidez estomacal.',
        },
        {
          id: 'B',
          text: 'É uma base; ocorre reação de neutralização, elevando o pH em direção à neutralidade.',
        },
        {
          id: 'C',
          text: 'É um óxido ácido; transforma o [[HCl]] em gás oxigênio sem alterar o pH.',
        },
        {
          id: 'D',
          text: 'É um sal neutro; não reage com o ácido clorídrico presente no estômago.',
        },
      ],
      correctOptionId: 'B',
    },
    {
      id: 5,
      variantKey: 'Q05-B',
      format: 'multipla_escolha',
      formatLabel: 'Múltipla Escolha',
      topic: 'Neutralização no Cotidiano',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Antiácidos estomacais contêm hidróxido de alumínio ([[Al(OH)3]]) para combater o excesso de ácido clorídrico ([[HCl]]) no estômago (pH próximo de 2,0). Qual alternativa explica corretamente a atuação desse composto?',
      shortPromptForPdf: 'Atuação do Al(OH)3 frente ao excesso de HCl no estômago.',
      options: [
        {
          id: 'A',
          text: '[[Al(OH)3]] é um ácido forte que substitui o [[HCl]] no suco gástrico.',
        },
        {
          id: 'B',
          text: '[[Al(OH)3]] é uma base que neutraliza o excesso de [[HCl]], formando sal e água e elevando o pH.',
        },
        {
          id: 'C',
          text: '[[Al(OH)3]] é um óxido neutro que evapora o ácido estomacal.',
        },
        {
          id: 'D',
          text: '[[Al(OH)3]] reduz o pH do estômago para valores próximos de 0,5.',
        },
      ],
      correctOptionId: 'B',
    },
  ],

  // 06 — Montagem com Banco de Fórmulas (NOVO FORMATO)
  [
    {
      id: 6,
      variantKey: 'Q06-A',
      format: 'banco_palavras',
      formatLabel: 'Banco de Fórmulas',
      topic: 'Equação de Neutralização',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Complete a equação de neutralização total entre o ácido nítrico e o hidróxido de potássio selecionando os termos corretos do banco de fórmulas:',
      shortPromptForPdf: 'Complete a equação: HNO3 + KOH -> KNO3 + H2O.',
      templateParts: [
        { type: 'slot', slotId: 'acid' },
        { type: 'text', value: ' + KOH  →  ' },
        { type: 'slot', slotId: 'salt' },
        { type: 'text', value: ' + ' },
        { type: 'slot', slotId: 'water' },
      ],
      slots: [
        { id: 'acid', correctToken: 'HNO3' },
        { id: 'salt', correctToken: 'KNO3' },
        { id: 'water', correctToken: 'H2O' },
      ],
      wordBank: ['HNO3', 'KNO3', 'H2O', 'KNO2', 'H2SO4'],
      isFormulaTokens: true,
    },
    {
      id: 6,
      variantKey: 'Q06-B',
      format: 'banco_palavras',
      formatLabel: 'Banco de Fórmulas',
      topic: 'Equação de Neutralização',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Complete a reação de neutralização total entre o ácido fluorídrico e o hidróxido de sódio utilizando o banco de fórmulas:',
      shortPromptForPdf: 'Complete a equação: HF + NaOH -> NaF + H2O.',
      templateParts: [
        { type: 'slot', slotId: 'acid' },
        { type: 'text', value: ' + NaOH  →  ' },
        { type: 'slot', slotId: 'salt' },
        { type: 'text', value: ' + ' },
        { type: 'slot', slotId: 'water' },
      ],
      slots: [
        { id: 'acid', correctToken: 'HF' },
        { id: 'salt', correctToken: 'NaF' },
        { id: 'water', correctToken: 'H2O' },
      ],
      wordBank: ['HF', 'NaF', 'H2O', 'NaCl', 'HCl'],
      isFormulaTokens: true,
    },
  ],

  // 07 — Verdadeiro ou Falso Agrupado (Escala de pH e Propriedades)
  [
    {
      id: 7,
      variantKey: 'Q07-A',
      format: 'vf',
      formatLabel: 'Verdadeiro ou Falso',
      topic: 'Escala de pH e Propriedades',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Analise as afirmações sobre a escala de pH e as propriedades de ácidos e bases, marcando V (Verdadeiro) ou F (Falso):',
      shortPromptForPdf: 'Julgue (V/F) afirmações sobre escala de pH, ácidos e bases.',
      statements: [
        {
          id: 's1',
          text: 'Uma solução aquosa com pH igual a 3,0 apresenta caráter ácido.',
          correct: 'V',
        },
        {
          id: 's2',
          text: 'A água pura, a 25 °C, possui pH igual a 7,0, sendo classificada como um meio neutro.',
          correct: 'V',
        },
        {
          id: 's3',
          text: 'Substâncias com pH igual a 11,5 são classificadas como fortemente ácidas.',
          correct: 'F',
        },
        {
          id: 's4',
          text: 'As bases, em meio aquoso, liberam íons hidroxila ([[OH-]]) e tornam o meio básico (pH > 7).',
          correct: 'V',
        },
      ],
    },
    {
      id: 7,
      variantKey: 'Q07-B',
      format: 'vf',
      formatLabel: 'Verdadeiro ou Falso',
      topic: 'Escala de pH e Propriedades',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Sobre a escala de pH e o comportamento de soluções ácidas, neutras e básicas, marque V (Verdadeiro) ou F (Falso):',
      shortPromptForPdf: 'Julgue (V/F) afirmações sobre escala de pH, ácidos e bases.',
      statements: [
        {
          id: 's1',
          text: 'Na escala de pH, valores maiores que 7,0 indicam soluções básicas ou alcalinas.',
          correct: 'V',
        },
        {
          id: 's2',
          text: 'Uma solução com pH igual a 7,0 apresenta caráter fortemente básico.',
          correct: 'F',
        },
        {
          id: 's3',
          text: 'O vinagre possui pH próximo de 3,0 e, portanto, apresenta caráter ácido.',
          correct: 'V',
        },
        {
          id: 's4',
          text: 'Ácidos e bases reagem entre si em reações de neutralização formando sal e água.',
          correct: 'V',
        },
      ],
    },
  ],

  // 08 — Ordenação Lógica por pH (NOVO FORMATO)
  [
    {
      id: 8,
      variantKey: 'Q08-A',
      format: 'ordenacao',
      formatLabel: 'Ordenação por pH',
      topic: 'Ordenação na Escala de pH',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Use as setas para ordenar as soluções abaixo da MAIS ÁCIDA (menor pH) para a MAIS BÁSICA (maior pH):',
      shortPromptForPdf: 'Ordene do menor pH (mais ácido) para o maior pH (mais básico).',
      directionHint: 'Ordem: Mais ácida (menor pH) → Mais básica (maior pH)',
      items: [
        { id: 'o1', label: 'Suco gástrico', phLabel: 'pH = 2,0' },
        { id: 'o2', label: 'Chuva ácida', phLabel: 'pH = 4,5' },
        { id: 'o3', label: 'Água pura', phLabel: 'pH = 7,0' },
        { id: 'o4', label: 'Água de cal', phLabel: 'pH = 11,0' },
      ],
      correctOrderIds: ['o1', 'o2', 'o3', 'o4'],
    },
    {
      id: 8,
      variantKey: 'Q08-B',
      format: 'ordenacao',
      formatLabel: 'Ordenação por pH',
      topic: 'Ordenação na Escala de pH',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Use as setas para organizar as amostras abaixo em ordem crescente de pH (da mais ácida até a mais básica):',
      shortPromptForPdf: 'Ordene em ordem crescente de pH (mais ácida -> mais básica).',
      directionHint: 'Ordem: Menor pH → Maior pH',
      items: [
        { id: 'o1', label: 'Refrigerante de limão', phLabel: 'pH = 2,5' },
        { id: 'o2', label: 'Leite fresco', phLabel: 'pH = 6,5' },
        { id: 'o3', label: 'Sangue humano', phLabel: 'pH = 7,4' },
        { id: 'o4', label: 'Solução de hidróxido de sódio', phLabel: 'pH = 13,0' },
      ],
      correctOrderIds: ['o1', 'o2', 'o3', 'o4'],
    },
  ],

  // 09 — Classificação por Clique (Óxidos Comuns)
  [
    {
      id: 9,
      variantKey: 'Q09-A',
      format: 'triagem',
      formatLabel: 'Classificação por Clique',
      topic: 'Identificação de Óxidos',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Óxidos são compostos binários nos quais o oxigênio é o elemento mais eletronegativo. Selecione todas as substâncias abaixo que pertencem à função Óxido:',
      shortPromptForPdf: 'Selecione todas as substâncias classificadas como Óxido.',
      options: [
        { id: 'CaO', formula: 'CaO' },
        { id: 'KOH', formula: 'KOH' },
        { id: 'CO2', formula: 'CO2' },
        { id: 'H3PO4', formula: 'H3PO4' },
        { id: 'SO3', formula: 'SO3' },
        { id: 'KCl', formula: 'KCl' },
      ],
      correctIds: ['CaO', 'CO2', 'SO3'],
    },
    {
      id: 9,
      variantKey: 'Q09-B',
      format: 'triagem',
      formatLabel: 'Classificação por Clique',
      topic: 'Identificação de Óxidos',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Analise as fórmulas químicas a seguir e selecione todas as substâncias que pertencem à função Óxido:',
      shortPromptForPdf: 'Selecione todas as substâncias classificadas como Óxido.',
      options: [
        { id: 'Fe2O3', formula: 'Fe2O3' },
        { id: 'NaOH', formula: 'NaOH' },
        { id: 'NO2', formula: 'NO2' },
        { id: 'HCl', formula: 'HCl' },
        { id: 'MgO', formula: 'MgO' },
        { id: 'CaCl2', formula: 'CaCl2' },
      ],
      correctIds: ['Fe2O3', 'NO2', 'MgO'],
    },
  ],

  // 10 — Associação (Nomenclatura de Sais com Tabela de Ânions)
  [
    {
      id: 10,
      variantKey: 'Q10-A',
      format: 'associacao',
      formatLabel: 'Associação',
      topic: 'Nomenclatura de Sais',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Consulte a Tabela de Ânions se necessário e correlacione cada fórmula de sal ao seu respectivo nome oficial:',
      shortPromptForPdf: 'Correlacione as fórmulas dos sais aos seus nomes oficiais.',
      pairs: [
        { id: 's1', formula: 'NaClO', target: 'Hipoclorito de sódio' },
        { id: 's2', formula: 'CaCO3', target: 'Carbonato de cálcio' },
        { id: 's3', formula: 'KNO2', target: 'Nitrito de potássio' },
        { id: 's4', formula: 'Na2S', target: 'Sulfeto de sódio' },
      ],
      shuffledTargets: [
        'Carbonato de cálcio',
        'Sulfeto de sódio',
        'Hipoclorito de sódio',
        'Nitrito de potássio',
      ],
    },
    {
      id: 10,
      variantKey: 'Q10-B',
      format: 'associacao',
      formatLabel: 'Associação',
      topic: 'Nomenclatura de Sais',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Utilize a Tabela de Ânions se precisar e associe cada fórmula de sal ao seu respectivo nome oficial:',
      shortPromptForPdf: 'Correlacione as fórmulas dos sais aos seus nomes oficiais.',
      pairs: [
        { id: 's1', formula: 'NaF', target: 'Fluoreto de sódio' },
        { id: 's2', formula: 'KClO3', target: 'Clorato de potássio' },
        { id: 's3', formula: 'CaSO3', target: 'Sulfito de cálcio' },
        { id: 's4', formula: 'Na3PO4', target: 'Fosfato de sódio' },
      ],
      shuffledTargets: [
        'Sulfito de cálcio',
        'Fosfato de sódio',
        'Fluoreto de sódio',
        'Clorato de potássio',
      ],
    },
  ],

  // 11 — Banco de Termos Conceitual (Funções e Neutralização)
  [
    {
      id: 11,
      variantKey: 'Q11-A',
      format: 'banco_palavras',
      formatLabel: 'Banco de Termos',
      topic: 'Mecanismo de Neutralização',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Preencha as lacunas da explicação sobre neutralização clicando nos termos corretos:',
      shortPromptForPdf: 'Complete a definição de neutralização (H+, OH- e água).',
      templateParts: [
        { type: 'text', value: 'Em uma reação de neutralização total, os cátions ' },
        { type: 'slot', slotId: 'cation' },
        { type: 'text', value: ' liberados pelo ácido combinam-se com os ânions ' },
        { type: 'slot', slotId: 'anion' },
        { type: 'text', value: ' da base, formando um sal e moléculas de ' },
        { type: 'slot', slotId: 'product' },
        { type: 'text', value: '.' },
      ],
      slots: [
        { id: 'cation', correctToken: 'H+' },
        { id: 'anion', correctToken: 'OH-' },
        { id: 'product', correctToken: 'água' },
      ],
      wordBank: ['H+', 'OH-', 'água', 'oxigênio', 'Na+'],
    },
    {
      id: 11,
      variantKey: 'Q11-B',
      format: 'banco_palavras',
      formatLabel: 'Banco de Termos',
      topic: 'Óxidos Básicos e Ácidos',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Complete as lacunas sobre o comportamento dos óxidos em água clicando nos termos adequados:',
      shortPromptForPdf: 'Complete a relação de óxidos básicos e ácidos com água.',
      templateParts: [
        { type: 'text', value: 'Óxidos metálicos como o ' },
        { type: 'slot', slotId: 'basic_ox' },
        { type: 'text', value: ' são classificados como óxidos básicos porque reagem com água formando uma ' },
        { type: 'slot', slotId: 'base_word' },
        { type: 'text', value: '; já óxidos de ametais como o ' },
        { type: 'slot', slotId: 'acid_ox' },
        { type: 'text', value: ' formam ácidos em contato com a água.' },
      ],
      slots: [
        { id: 'basic_ox', correctToken: 'CaO' },
        { id: 'base_word', correctToken: 'base' },
        { id: 'acid_ox', correctToken: 'CO2' },
      ],
      wordBank: ['CaO', 'base', 'CO2', 'sal', 'NaCl'],
    },
  ],

  // 12 — Complete a Lacuna (Produto da Neutralização)
  [
    {
      id: 12,
      variantKey: 'Q12-A',
      format: 'lacuna',
      formatLabel: 'Complete a Lacuna',
      topic: 'Produto da Neutralização',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Na reação de neutralização total abaixo, digite a fórmula química do sal formado:',
      shortPromptForPdf: 'Complete a equação: HCl + NaOH -> [ ? ] + H2O.',
      prefixText: '[[HCl]] + [[NaOH]]  → ',
      suffixText: '+ [[H2O]]',
      placeholder: 'Ex: KBr',
      acceptedAnswers: ['nacl'],
      displayAnswer: 'NaCl',
      isFormulaAnswer: true,
    },
    {
      id: 12,
      variantKey: 'Q12-B',
      format: 'lacuna',
      formatLabel: 'Complete a Lacuna',
      topic: 'Produto da Neutralização',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Digite a fórmula química do sal que completa corretamente a reação de neutralização total entre ácido bromídrico e hidróxido de potássio:',
      shortPromptForPdf: 'Complete a equação: HBr + KOH -> [ ? ] + H2O.',
      prefixText: '[[HBr]] + [[KOH]]  → ',
      suffixText: '+ [[H2O]]',
      placeholder: 'Ex: NaCl',
      acceptedAnswers: ['kbr'],
      displayAnswer: 'KBr',
      isFormulaAnswer: true,
    },
  ],

  // 13 — Classificador de pH (Soluções Inorgânicas e Meio)
  [
    {
      id: 13,
      variantKey: 'Q13-A',
      format: 'escala_ph',
      formatLabel: 'Classificador de pH',
      topic: 'Caráter de Soluções pelo pH',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Um laboratório analisou 4 frascos rotulados com seus respectivos valores de pH. Classifique cada frasco como Ácido, Neutro ou Básico:',
      shortPromptForPdf: 'Classifique os 4 frascos em Ácido, Neutro ou Básico pelo pH.',
      samples: [
        { id: 'f1', label: 'Frasco 1 ([[HCl]] diluído)', ph: 1.5, correct: 'Ácido' },
        { id: 'f2', label: 'Frasco 2 ([[NaCl]] aquoso)', ph: 7.0, correct: 'Neutro' },
        { id: 'f3', label: 'Frasco 3 ([[KOH]] diluído)', ph: 12.2, correct: 'Básico' },
        { id: 'f4', label: 'Frasco 4 ([[H2CO3]] aquoso)', ph: 4.8, correct: 'Ácido' },
      ],
    },
    {
      id: 13,
      variantKey: 'Q13-B',
      format: 'escala_ph',
      formatLabel: 'Classificador de pH',
      topic: 'Caráter de Soluções pelo pH',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Classifique o caráter das amostras de solo e água abaixo de acordo com o pH medido em campo:',
      shortPromptForPdf: 'Classifique as amostras de solo e água pelo valor de pH.',
      samples: [
        { id: 'f1', label: 'Solo arenoso', ph: 5.4, correct: 'Ácido' },
        { id: 'f2', label: 'Água mineral neutra', ph: 7.0, correct: 'Neutro' },
        { id: 'f3', label: 'Solo tratado com calcário', ph: 8.3, correct: 'Básico' },
        { id: 'f4', label: 'Água de piscina alcalinizada', ph: 8.9, correct: 'Básico' },
      ],
    },
  ],

  // 14 — Múltipla Escolha Contextualizada (Óxidos e Funções)
  [
    {
      id: 14,
      variantKey: 'Q14-A',
      format: 'multipla_escolha',
      formatLabel: 'Múltipla Escolha',
      topic: 'Óxidos Ácidos e Chuva Ácida',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'A queima de combustíveis fósseis libera gases como o dióxido de enxofre ([[SO2]]) e o trióxido de enxofre ([[SO3]]). Na atmosfera, esses gases reagem com a água das chuvas formando ácidos, originando a chuva ácida. Como são classificados [[SO2]] e [[SO3]]?',
      shortPromptForPdf: 'Classificação de SO2 e SO3 envolvidos na formação da chuva ácida.',
      options: [
        { id: 'A', text: 'Sais neutros solúveis.' },
        { id: 'B', text: 'Bases fracas de Arrhenius.' },
        { id: 'C', text: 'Óxidos ácidos (ou anidridos).' },
        { id: 'D', text: 'Óxidos básicos metálicos.' },
      ],
      correctOptionId: 'C',
    },
    {
      id: 14,
      variantKey: 'Q14-B',
      format: 'multipla_escolha',
      formatLabel: 'Múltipla Escolha',
      topic: 'Óxidos Básicos na Construção Civil',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'A cal virgem, cuja fórmula é [[CaO]], é muito utilizada na construção civil e na agricultura. Ao entrar em contato com a água, forma hidróxido de cálcio ([[Ca(OH)2]]). A qual função inorgânica pertence o [[CaO]] e qual o seu comportamento?',
      shortPromptForPdf: 'Classificação do CaO (cal virgem) e comportamento em água.',
      options: [
        { id: 'A', text: 'É um sal ácido que reduz o pH da água.' },
        { id: 'B', text: 'É um óxido básico que forma uma base ao reagir com água.' },
        { id: 'C', text: 'É um ácido forte de Arrhenius.' },
        { id: 'D', text: 'É um óxido ácido que libera gás carbônico.' },
      ],
      correctOptionId: 'B',
    },
  ],

  // 15 — Ordenação por pH (Decrescente — Mais Básico para Mais Ácido)
  [
    {
      id: 15,
      variantKey: 'Q15-A',
      format: 'ordenacao',
      formatLabel: 'Ordenação por pH',
      topic: 'Escala de pH Decrescente',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Ordene as soluções abaixo da MAIS BÁSICA (maior pH) para a MAIS ÁCIDA (menor pH):',
      shortPromptForPdf: 'Ordene do maior pH (mais básico) para o menor pH (mais ácido).',
      directionHint: 'Ordem: Mais básica (maior pH) → Mais ácida (menor pH)',
      items: [
        { id: 'd1', label: 'Desentupidor alcalino', phLabel: 'pH = 13,5' },
        { id: 'd2', label: 'Bicarbonato em água', phLabel: 'pH = 8,4' },
        { id: 'd3', label: 'Água pura', phLabel: 'pH = 7,0' },
        { id: 'd4', label: 'Suco de laranja', phLabel: 'pH = 3,5' },
      ],
      correctOrderIds: ['d1', 'd2', 'd3', 'd4'],
    },
    {
      id: 15,
      variantKey: 'Q15-B',
      format: 'ordenacao',
      formatLabel: 'Ordenação por pH',
      topic: 'Escala de pH Decrescente',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Organize os líquidos abaixo em ordem decrescente de pH (do maior valor de pH para o menor):',
      shortPromptForPdf: 'Ordene em ordem decrescente de pH (maior -> menor pH).',
      directionHint: 'Ordem: Maior pH → Menor pH',
      items: [
        { id: 'd1', label: 'Água sanitária', phLabel: 'pH = 12,0' },
        { id: 'd2', label: 'Água do mar', phLabel: 'pH = 8,1' },
        { id: 'd3', label: 'Saliva humana', phLabel: 'pH = 6,8' },
        { id: 'd4', label: 'Ácido de bateria', phLabel: 'pH = 1,0' },
      ],
      correctOrderIds: ['d1', 'd2', 'd3', 'd4'],
    },
  ],

  // 16 — Verdadeiro ou Falso Agrupado (Sais, Óxidos e Nomenclatura)
  [
    {
      id: 16,
      variantKey: 'Q16-A',
      format: 'vf',
      formatLabel: 'Verdadeiro ou Falso',
      topic: 'Sais, Óxidos e Neutralização',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Avalie as proposições sobre sais, óxidos e reações de neutralização, marcando V (Verdadeiro) ou F (Falso):',
      shortPromptForPdf: 'Julgue (V/F) afirmações sobre sais, óxidos e neutralização.',
      statements: [
        {
          id: 's1',
          text: 'Sais são compostos iônicos formados por pelo menos um cátion diferente de [[H+]] e um ânion diferente de [[OH-]].',
          correct: 'V',
        },
        {
          id: 's2',
          text: 'Todo óxido contém obrigatoriamente exatamente três elementos químicos diferentes.',
          correct: 'F',
        },
        {
          id: 's3',
          text: 'O cloreto de sódio ([[NaCl]]) pode ser obtido pela reação entre [[HCl]] e [[NaOH]].',
          correct: 'V',
        },
        {
          id: 's4',
          text: 'Óxidos básicos, como o [[CaO]], reagem com ácidos formando sal e água.',
          correct: 'V',
        },
      ],
    },
    {
      id: 16,
      variantKey: 'Q16-B',
      format: 'vf',
      formatLabel: 'Verdadeiro ou Falso',
      topic: 'Sais, Óxidos e Neutralização',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Marque V (Verdadeiro) ou F (Falso) para cada afirmação referente às funções inorgânicas:',
      shortPromptForPdf: 'Julgue (V/F) afirmações sobre funções inorgânicas.',
      statements: [
        {
          id: 's1',
          text: 'Óxidos são compostos binários em que o oxigênio é o elemento mais eletronegativo.',
          correct: 'V',
        },
        {
          id: 's2',
          text: 'O composto [[KNO3]] pertence à função Ácido porque possui oxigênio na fórmula.',
          correct: 'F',
        },
        {
          id: 's3',
          text: 'O hidróxido de sódio ([[NaOH]]) é uma base forte amplamente utilizada na fabricação de sabões.',
          correct: 'V',
        },
        {
          id: 's4',
          text: 'Em uma neutralização completa entre um ácido e uma base, um dos produtos formados é sempre a água ([[H2O]]).',
          correct: 'V',
        },
      ],
    },
  ],

  // 17 — Discursiva (Formação e Nomenclatura de Sais na Neutralização)
  [
    {
      id: 17,
      variantKey: 'Q17-A',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'Formação e Nomenclatura de Sais',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Considere a reação de neutralização total entre o ácido nítrico ([[HNO3]]) e o hidróxido de cálcio ([[Ca(OH)2]]). Explique o que acontece com os íons [[H+]] e [[OH-]] durante a reação e indique os dois produtos formados (fórmula e nome oficial do sal).',
      shortPromptForPdf:
        'Neutralização total entre HNO3 e Ca(OH)2: ação de H+ e OH- e produtos (fórmula e nome).',
      placeholder:
        'Explique a reação entre os íons e escreva os produtos formados, incluindo o nome oficial do sal...',
    },
    {
      id: 17,
      variantKey: 'Q17-B',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'Formação e Nomenclatura de Sais',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Considere a reação de neutralização total entre o ácido sulfúrico ([[H2SO4]]) e o hidróxido de sódio ([[NaOH]]). Descreva o papel dos íons [[H+]] e [[OH-]] nessa transformação e informe os dois produtos obtidos (fórmula e nome oficial do sal).',
      shortPromptForPdf:
        'Neutralização total entre H2SO4 e NaOH: papel de H+ e OH- e produtos (fórmula e nome).',
      placeholder:
        'Descreva o papel dos íons e indique a fórmula e o nome oficial do sal formado...',
    },
  ],

  // 18 — Discursiva (Escala de pH e Correção do Meio)
  [
    {
      id: 18,
      variantKey: 'Q18-A',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'Escala de pH e Óxidos Básicos',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Uma amostra de solo agrícola apresentou pH = 4,5. Para corrigir o problema, recomendou-se aplicar óxido de cálcio ([[CaO]]), que em contato com a umidade forma hidróxido de cálcio ([[Ca(OH)2]]). Justifique: (a) qual o caráter atual do solo e (b) por que essa aplicação corrige o pH.',
      shortPromptForPdf:
        'Solo com pH = 4,5 tratado com CaO (forma Ca(OH)2): caráter atual e justificativa.',
      placeholder:
        'Responda aos itens (a) e (b) relacionando o valor de pH e a função química envolvida...',
    },
    {
      id: 18,
      variantKey: 'Q18-B',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'Escala de pH e Neutralização',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Um efluente industrial líquido apresentou pH = 2,5 antes do descarte. Para adequá-lo às normas ambientais, adicionou-se hidróxido de cálcio ([[Ca(OH)2]]). Justifique: (a) como esse efluente é classificado na escala de pH e (b) como a adição da base corrige o efluente.',
      shortPromptForPdf:
        'Efluente com pH = 2,5 tratado com Ca(OH)2: classificação e correção do pH.',
      placeholder:
        'Responda aos itens (a) e (b) explicando a escala de pH e o processo de neutralização...',
    },
  ],

  // 19 — Discursiva (Nomenclatura e Identificação a partir de Rótulos)
  [
    {
      id: 19,
      variantKey: 'Q19-A',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'Nomenclatura e Identificação',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Em um laboratório foram encontrados dois frascos sem nome, apenas com as fórmulas [[NaClO]] e [[H3PO4]]. Identifique a função inorgânica de cada substância, escreva o nome oficial de ambas (use a Tabela de Ânions se necessário) e explique como diferenciá-las pela fórmula.',
      shortPromptForPdf:
        'Identifique função, nome oficial e critério de diferenciação entre NaClO e H3PO4.',
      placeholder:
        'Informe a função e o nome oficial de cada composto e explique como identificá-los pela fórmula...',
    },
    {
      id: 19,
      variantKey: 'Q19-B',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'Nomenclatura e Identificação',
      points: 0.5,
      usesAnionTable: true,
      prompt:
        'Um estudante encontrou os compostos [[CaCO3]] e [[HNO2]] em uma tabela de reagentes. Classifique a função inorgânica de cada um, forneça seus nomes oficiais (consulte a Tabela de Ânions se precisar) e indique qual deles libera cátions [[H+]] em água.',
      shortPromptForPdf:
        'Classifique CaCO3 e HNO2, escreva os nomes oficiais e indique qual libera H+ em água.',
      placeholder:
        'Classifique as funções, escreva os nomes oficiais e indique qual substância libera H+ em água...',
    },
  ],

  // 20 — Discursiva (Análise Comparativa de pH e Cotidiano)
  [
    {
      id: 20,
      variantKey: 'Q20-A',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'pH e Neutralização no Cotidiano',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'A água de uma piscina apresentou pH = 9,5 após excesso de produto alcalino, causando desconforto aos banhistas. Para restabelecer o pH próximo a 7,0, utilizou-se uma solução diluída de ácido clorídrico ([[HCl]]). Explique qual é o caráter inicial da água e por que a adição do ácido resolve o problema.',
      shortPromptForPdf:
        'Piscina com pH = 9,5 corrigida com HCl: caráter inicial e justificativa da redução do pH.',
      placeholder:
        'Explique o significado de pH = 9,5 e como a reação com HCl aproxima o pH da neutralidade...',
    },
    {
      id: 20,
      variantKey: 'Q20-B',
      format: 'discursiva',
      formatLabel: 'Questão Discursiva',
      topic: 'pH e Neutralização no Cotidiano',
      points: 0.5,
      usesAnionTable: false,
      prompt:
        'Duas soluções aquosas, A (pH = 3,0) e B (pH = 11,0), foram misturadas em um experimento escolar e, ao final, o indicador apontou pH = 7,0. Classifique o caráter inicial das soluções A e B e explique por que o pH final atingiu a neutralidade.',
      shortPromptForPdf:
        'Mistura de soluções A (pH = 3,0) e B (pH = 11,0) resultando em pH = 7,0: classificação e explicação.',
      placeholder:
        'Classifique inicialmente as soluções A e B e justifique por que a mistura atingiu pH = 7,0...',
    },
  ],
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Seleciona uma variação aleatória para cada um dos 20 slots e embaralha
 * a ordem de apresentação nos itens de triagem, associação, ordenação e banco de palavras.
 */
export function buildRandomizedAssessment(): Question[] {
  return QUESTION_BANK.map((variants) => {
    const picked = variants[Math.floor(Math.random() * variants.length)];

    if (picked.format === 'triagem') {
      return {
        ...picked,
        options: shuffleArray(picked.options),
      };
    }

    if (picked.format === 'associacao') {
      return {
        ...picked,
        pairs: shuffleArray(picked.pairs),
        shuffledTargets: shuffleArray(picked.shuffledTargets),
      };
    }

    if (picked.format === 'ordenacao') {
      return {
        ...picked,
        items: shuffleArray(picked.items),
      };
    }

    if (picked.format === 'banco_palavras') {
      return {
        ...picked,
        wordBank: shuffleArray(picked.wordBank),
      };
    }

    return picked;
  });
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export interface GradedObjectiveItem {
  question: Question;
  isCorrect: boolean;
  pointsEarned: number;
  studentSummary: string;
  correctSummary: string;
}

export function isQuestionAnswered(question: Question, answer: unknown): boolean {
  if (answer === undefined || answer === null) return false;
  switch (question.format) {
    case 'triagem':
      return Array.isArray(answer) && answer.length > 0;
    case 'associacao': {
      const map = answer as Record<string, string>;
      return question.pairs.every((p) => Boolean(map[p.id]));
    }
    case 'vf': {
      const map = answer as Record<string, 'V' | 'F'>;
      return question.statements.every((s) => map[s.id] === 'V' || map[s.id] === 'F');
    }
    case 'lacuna':
      return typeof answer === 'string' && answer.trim().length > 0;
    case 'multipla_escolha':
      return typeof answer === 'string' && answer.length > 0;
    case 'escala_ph': {
      const map = answer as Record<string, string>;
      return question.samples.every(
        (s) => map[s.id] === 'Ácido' || map[s.id] === 'Neutro' || map[s.id] === 'Básico'
      );
    }
    case 'ordenacao':
      return Array.isArray(answer) && answer.length === question.items.length;
    case 'banco_palavras': {
      const map = answer as Record<string, string>;
      return question.slots.every((s) => Boolean(map[s.id]));
    }
    case 'discursiva':
      return typeof answer === 'string' && answer.trim().length > 0;
  }
}

export function gradeObjectiveQuestion(
  question: Question,
  answer: unknown
): GradedObjectiveItem {
  switch (question.format) {
    case 'triagem': {
      const selected = Array.isArray(answer) ? (answer as string[]) : [];
      const sortedSelected = [...selected].sort();
      const sortedCorrect = [...question.correctIds].sort();
      const isCorrect =
        sortedSelected.length === sortedCorrect.length &&
        sortedSelected.every((val, idx) => val === sortedCorrect[idx]);
      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary:
          selected.length > 0
            ? selected.map(formatFormulaForPdf).join(', ')
            : 'Não respondida',
        correctSummary: question.correctIds.map(formatFormulaForPdf).join(', '),
      };
    }

    case 'associacao': {
      const map = (answer && typeof answer === 'object' ? answer : {}) as Record<string, string>;
      const isCorrect = question.pairs.every((p) => map[p.id] === p.target);
      const studentPairs = question.pairs.map(
        (p) => `${formatFormulaForPdf(p.formula)}: ${map[p.id] || '—'}`
      );
      const correctPairs = question.pairs.map(
        (p) => `${formatFormulaForPdf(p.formula)}: ${p.target}`
      );
      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary: studentPairs.join(' | '),
        correctSummary: correctPairs.join(' | '),
      };
    }

    case 'vf': {
      const map = (answer && typeof answer === 'object' ? answer : {}) as Record<string, string>;
      const isCorrect = question.statements.every((s) => map[s.id] === s.correct);
      const studentStr = question.statements
        .map((s, idx) => `${idx + 1}:${map[s.id] || '—'}`)
        .join('  ');
      const correctStr = question.statements
        .map((s, idx) => `${idx + 1}:${s.correct}`)
        .join('  ');
      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary: studentStr,
        correctSummary: correctStr,
      };
    }

    case 'lacuna': {
      const raw = typeof answer === 'string' ? answer.trim() : '';
      const norm = normalizeText(raw).replace(/\s/g, question.isFormulaAnswer ? '' : ' ');
      const isCorrect = question.acceptedAnswers.some((acc) => {
        const normAcc = normalizeText(acc).replace(/\s/g, question.isFormulaAnswer ? '' : ' ');
        return norm === normAcc;
      });
      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary: raw || 'Não respondida',
        correctSummary: question.displayAnswer,
      };
    }

    case 'multipla_escolha': {
      const selectedId = typeof answer === 'string' ? answer : '';
      const isCorrect = selectedId === question.correctOptionId;
      const chosenOpt = question.options.find((o) => o.id === selectedId);
      const correctOpt = question.options.find((o) => o.id === question.correctOptionId);
      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary: chosenOpt ? `Alternativa ${chosenOpt.id}` : 'Não respondida',
        correctSummary: correctOpt ? `Alternativa ${correctOpt.id}` : '',
      };
    }

    case 'escala_ph': {
      const map = (answer && typeof answer === 'object' ? answer : {}) as Record<string, string>;
      const isCorrect = question.samples.every((s) => map[s.id] === s.correct);
      const studentStr = question.samples
        .map((s) => `pH ${s.ph.toFixed(1).replace('.', ',')}: ${map[s.id] || '—'}`)
        .join(' | ');
      const correctStr = question.samples
        .map((s) => `pH ${s.ph.toFixed(1).replace('.', ',')}: ${s.correct}`)
        .join(' | ');
      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary: studentStr,
        correctSummary: correctStr,
      };
    }

    case 'ordenacao': {
      const currentIds = Array.isArray(answer)
        ? (answer as string[])
        : question.items.map((it) => it.id);
      const hasInteracted = Array.isArray(answer) && answer.length === question.items.length;
      const isCorrect =
        hasInteracted &&
        currentIds.every((id, idx) => id === question.correctOrderIds[idx]);

      const formatList = (ids: string[]) =>
        ids
          .map((id) => {
            const found = question.items.find((it) => it.id === id);
            return found ? found.phLabel : id;
          })
          .join(' -> ');

      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary: hasInteracted ? formatList(currentIds) : 'Não ordenada',
        correctSummary: formatList(question.correctOrderIds),
      };
    }

    case 'banco_palavras': {
      const map = (answer && typeof answer === 'object' ? answer : {}) as Record<string, string>;
      const isCorrect = question.slots.every((s) => map[s.id] === s.correctToken);
      const studentStr = question.slots
        .map((s, idx) => `${idx + 1}: ${map[s.id] ? formatFormulaForPdf(map[s.id]) : '—'}`)
        .join(' | ');
      const correctStr = question.slots
        .map((s, idx) => `${idx + 1}: ${formatFormulaForPdf(s.correctToken)}`)
        .join(' | ');
      return {
        question,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        studentSummary: studentStr,
        correctSummary: correctStr,
      };
    }

    case 'discursiva':
      return {
        question,
        isCorrect: false,
        pointsEarned: 0,
        studentSummary: typeof answer === 'string' ? answer.trim() : '',
        correctSummary: 'Correção docente',
      };
  }
}
