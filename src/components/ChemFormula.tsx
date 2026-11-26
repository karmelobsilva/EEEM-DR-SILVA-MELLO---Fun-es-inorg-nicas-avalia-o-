import React from 'react';

interface ChemFormulaProps {
  formula: string;
  className?: string;
}

/**
 * Renderiza fórmulas químicas com subscritos e sobrescritos reais.
 * Suporta notação explícita como:
 * - "SO4^2-" -> SO₄²⁻
 * - "Ca(OH)2" -> Ca(OH)₂
 * - "H+" -> H⁺
 * - "OH-" -> OH⁻
 * - "Fe2O3" -> Fe₂O₃
 */
export const ChemFormula: React.FC<ChemFormulaProps> = ({ formula, className = '' }) => {
  // Divide em parte base e carga sobrescrita opcional após "^" ou no final (+/-)
  const renderFormulaTokens = (input: string) => {
    const parts = input.split('^');
    const basePart = parts[0];
    const explicitCharge = parts[1];

    // Se não há "^", verifica carga simples no final como "H+" ou "OH-"
    let body = basePart;
    let trailingCharge = explicitCharge ?? '';

    if (!explicitCharge && (body.endsWith('+') || body.endsWith('-'))) {
      trailingCharge = body.slice(-1);
      body = body.slice(0, -1);
    }

    // Tokeniza números que devem ficar em subscrito (após letras ou ")")
    const tokens: React.ReactNode[] = [];
    let buffer = '';

    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      const prev = i > 0 ? body[i - 1] : '';
      const isDigit = /\d/.test(ch);
      const followsChemSymbol = /[A-Za-z)]/.test(prev) || (/\d/.test(prev) && tokens.length > 0 && buffer === '');

      if (isDigit && followsChemSymbol) {
        if (buffer) {
          tokens.push(<span key={`t-${i}`}>{buffer}</span>);
          buffer = '';
        }
        // Agrupa dígitos consecutivos
        let numStr = ch;
        while (i + 1 < body.length && /\d/.test(body[i + 1])) {
          i++;
          numStr += body[i];
        }
        tokens.push(
          <sub key={`sub-${i}`} className="text-[0.72em] leading-none align-baseline relative top-[0.2em]">
            {numStr}
          </sub>
        );
      } else {
        buffer += ch;
      }
    }

    if (buffer) {
      tokens.push(<span key="t-end">{buffer}</span>);
    }

    if (trailingCharge) {
      tokens.push(
        <sup key="sup-charge" className="text-[0.72em] leading-none align-baseline relative -top-[0.38em] ml-[0.5px]">
          {trailingCharge}
        </sup>
      );
    }

    return tokens;
  };

  return (
    <span className={`font-mono tracking-tight whitespace-nowrap ${className}`}>
      {renderFormulaTokens(formula)}
    </span>
  );
};

/**
 * Converte a notação interna de fórmula (ex: "SO4^2-") para texto limpo ASCII/Latin-1
 * compatível com a fonte padrão do PDF (Helvetica), evitando caracteres "□".
 */
export function formatFormulaForPdf(formula: string): string {
  if (!formula.includes('^')) {
    return formula;
  }
  const [base, charge] = formula.split('^');
  return `${base}(${charge})`;
}

/**
 * Renderiza textos contendo marcadores [[FORMULA]] usando <ChemFormula /> inline.
 */
export const RichChemText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const segments = text.split(/(\[\[[^\]]+\]\])/g);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.startsWith('[[') && seg.endsWith(']]')) {
          const formula = seg.slice(2, -2);
          return <ChemFormula key={idx} formula={formula} className="font-semibold text-slate-900" />;
        }
        return <React.Fragment key={idx}>{seg}</React.Fragment>;
      })}
    </span>
  );
};

/**
 * Remove marcadores [[...]] para exibição limpa no PDF.
 */
export function formatRichTextForPdf(text: string): string {
  return text.replace(/\[\[([^\]]+)\]\]/g, (_, formula: string) => formatFormulaForPdf(formula));
}
