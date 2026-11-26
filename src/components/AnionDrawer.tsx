import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ANION_TABLE } from '../data/anions';
import { ChemFormula } from './ChemFormula';

interface AnionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AnionDrawer: React.FC<AnionDrawerProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="anion-drawer-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-sm bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="anion-drawer-title" className="text-base font-bold text-slate-900">
            Tabela de Ânions
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            aria-label="Fechar tabela de ânions"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Fórmula do Ânion</th>
                <th className="py-2.5 pl-4">Nome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {ANION_TABLE.map((item) => (
                <tr key={item.formula} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    <ChemFormula formula={item.formula} className="text-base" />
                  </td>
                  <td className="py-2.5 pl-4 text-slate-700 font-medium">{item.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </aside>
    </div>
  );
};
