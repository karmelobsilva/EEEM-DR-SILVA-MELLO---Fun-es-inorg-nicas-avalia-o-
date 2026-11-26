import React from 'react';
import { SCHOOL_INFO } from '../config/school';

interface SchoolHeaderProps {
  logoSrc: string;
  studentName?: string;
  studentClass?: string;
}

export const SchoolHeader: React.FC<SchoolHeaderProps> = ({
  logoSrc,
  studentName,
  studentClass,
}) => {
  return (
    <header className="w-full bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center p-1.5">
            <img
              src={logoSrc}
              alt="Logotipo EEEM Dr. Silva Mello"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
              {SCHOOL_INFO.name}
            </p>
            <p className="text-sm text-slate-600 mt-0.5">
              <span className="font-semibold text-slate-800">TURMA:</span> {SCHOOL_INFO.grade}
              <span className="mx-2 text-slate-300" aria-hidden="true">|</span>
              <span className="font-semibold text-slate-800">DISCIPLINA:</span> {SCHOOL_INFO.subject}
            </p>
          </div>
        </div>

        {studentName && studentClass && (
          <div className="text-left sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 text-xs sm:text-sm text-slate-600 shrink-0">
            <p className="font-medium text-slate-900 truncate max-w-[260px]">{studentName}</p>
            <p className="text-slate-500">{studentClass}</p>
          </div>
        )}
      </div>
    </header>
  );
};
