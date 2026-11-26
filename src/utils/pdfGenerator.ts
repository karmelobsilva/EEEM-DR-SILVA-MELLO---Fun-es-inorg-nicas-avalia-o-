import { jsPDF } from 'jspdf';
import { SCHOOL_INFO } from '../config/school';
import { GradedObjectiveItem, Question } from '../data/questions';
import { formatRichTextForPdf } from '../components/ChemFormula';

export interface PdfGenerationPayload {
  logoSrc: string;
  studentName: string;
  studentClass: string;
  completedAt: Date;
  objectiveScore: number;
  objectiveResults: GradedObjectiveItem[];
  discursiveQuestions: Question[];
  answers: Record<number, unknown>;
}

async function imageSrcToPngDataUrl(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);

        const scale = Math.min(size / img.width, size / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const offsetX = (size - drawW) / 2;
        const offsetY = (size - drawH) / 2;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function formatDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} às ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function sanitizeFileName(name: string): string {
  return name
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export async function generateEvaluationPdf(payload: PdfGenerationPayload): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 13;
  const contentWidth = pageWidth - marginX * 2; // 184mm
  let y = 10;

  const pngLogo = await imageSrcToPngDataUrl(payload.logoSrc);

  // 1. Cabeçalho Oficial
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(marginX, y, contentWidth, 20, 2, 2, 'FD');

  if (pngLogo) {
    doc.addImage(pngLogo, 'PNG', marginX + 2.5, y + 2, 16, 16);
  }

  const textStartX = pngLogo ? marginX + 21 : marginX + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text(SCHOOL_INFO.name, textStartX, y + 7.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `TURMA: ${SCHOOL_INFO.grade}   |   DISCIPLINA: ${SCHOOL_INFO.subject}`,
    textStartX,
    y + 12.2
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(2, 132, 199);
  doc.text('Avaliação de Funções Inorgânicas (20 Questões)', textStartX, y + 17);

  y += 22.5;

  // Identificação do Estudante
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(marginX, y, contentWidth, 11.5, 1.5, 1.5, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Estudante:', marginX + 3, y + 4.6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(payload.studentName, marginX + 19, y + 4.6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Turma:', marginX + 3, y + 9.2);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(payload.studentClass, marginX + 15, y + 9.2);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Data/Hora:', marginX + 108, y + 9.2);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(formatDateTime(payload.completedAt), marginX + 125, y + 9.2);

  y += 14;

  // 2. Quadro Resumo de Notas
  const colW = contentWidth / 3;
  doc.setDrawColor(148, 163, 184);
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(marginX, y, contentWidth, 13.5, 1.5, 1.5, 'FD');
  doc.line(marginX + colW, y, marginX + colW, y + 13.5);
  doc.line(marginX + colW * 2, y, marginX + colW * 2, y + 13.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(71, 85, 105);
  doc.text('OBJETIVAS (1 a 16 · AUTO-CORRIGIDAS)', marginX + colW / 2, y + 4.5, { align: 'center' });
  doc.text('DISCURSIVAS (17 a 20 · PROFESSOR)', marginX + colW + colW / 2, y + 4.5, {
    align: 'center',
  });
  doc.text('NOTA FINAL', marginX + colW * 2 + colW / 2, y + 4.5, { align: 'center' });

  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  const formattedObjScore = payload.objectiveScore.toFixed(1).replace('.', ',');
  doc.text(`${formattedObjScore} / 8,0 pts`, marginX + colW / 2, y + 10.5, { align: 'center' });
  doc.text('_____ / 2,0 pts', marginX + colW + colW / 2, y + 10.5, { align: 'center' });
  doc.text('_____ / 10,0 pts', marginX + colW * 2 + colW / 2, y + 10.5, { align: 'center' });

  y += 17;

  // 3. Registro Condensado das Respostas Objetivas (Questões 1 a 16)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Registro das Questões Objetivas (1 a 16 · Valor: 0,5 pt cada)', marginX, y);
  y += 2.6;

  const colWidths = {
    q: 9,
    topic: 36,
    student: 62,
    key: 59,
    status: 18,
  };

  // Header da tabela
  doc.setFillColor(15, 23, 42);
  doc.rect(marginX, y, contentWidth, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(255, 255, 255);

  let cx = marginX;
  doc.text('Q.', cx + 1.5, y + 4.1);
  cx += colWidths.q;
  doc.text('Assunto', cx + 1.5, y + 4.1);
  cx += colWidths.topic;
  doc.text('Resposta do Estudante', cx + 1.5, y + 4.1);
  cx += colWidths.student;
  doc.text('Gabarito', cx + 1.5, y + 4.1);
  cx += colWidths.key;
  doc.text('Status', cx + 1.5, y + 4.1);

  y += 6;

  doc.setFontSize(7);
  const lineH = 2.9;

  for (let i = 0; i < payload.objectiveResults.length; i++) {
    const item = payload.objectiveResults[i];
    const topicLines = doc.splitTextToSize(item.question.topic, colWidths.topic - 2.5);
    const studentLines = doc.splitTextToSize(item.studentSummary, colWidths.student - 2.5);
    const keyLines = doc.splitTextToSize(item.correctSummary, colWidths.key - 2.5);

    const maxLines = Math.max(topicLines.length, studentLines.length, keyLines.length, 1);
    const rowH = Math.max(5.6, maxLines * lineH + 2.2);

    if (y + rowH > pageHeight - 14) {
      doc.addPage();
      y = 12;
    }

    if (i % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(marginX, y, contentWidth, rowH, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.rect(marginX, y, contentWidth, rowH, 'S');

    let rx = marginX;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(String(item.question.id).padStart(2, '0'), rx + 1.5, y + 3.7);

    rx += colWidths.q;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(topicLines, rx + 1.5, y + 3.7);

    rx += colWidths.topic;
    doc.setTextColor(15, 23, 42);
    doc.text(studentLines, rx + 1.5, y + 3.7);

    rx += colWidths.student;
    doc.setTextColor(51, 65, 85);
    doc.text(keyLines, rx + 1.5, y + 3.7);

    rx += colWidths.key;
    doc.setFont('helvetica', 'bold');
    if (item.isCorrect) {
      doc.setTextColor(5, 150, 105);
      doc.text('Certo', rx + 1.5, y + 3.7);
    } else {
      doc.setTextColor(220, 38, 38);
      doc.text('Errado', rx + 1.5, y + 3.7);
    }

    y += rowH;
  }

  y += 6;

  // 4. Respostas Discursivas (Questões 17 a 20)
  if (y + 32 > pageHeight - 14) {
    doc.addPage();
    y = 12;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Questões Discursivas (17 a 20 · Avaliação Docente — Valor: 0,5 pt cada)', marginX, y);
  y += 3.2;

  for (const q of payload.discursiveQuestions) {
    const rawAns =
      typeof payload.answers[q.id] === 'string' ? (payload.answers[q.id] as string).trim() : '';
    const answerText = rawAns || '(Resposta em branco)';
    const promptLines = doc.splitTextToSize(
      formatRichTextForPdf(q.shortPromptForPdf),
      contentWidth - 36
    );
    const answerLines = doc.splitTextToSize(answerText, contentWidth - 6);

    const headerH = Math.max(7, promptLines.length * 3.3 + 4.2);
    const bodyH = Math.max(11, answerLines.length * 3.6 + 4.5);
    const totalBoxH = headerH + bodyH;

    if (y + totalBoxH > pageHeight - 14) {
      doc.addPage();
      y = 12;
    }

    // Cabeçalho da discursiva
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.rect(marginX, y, contentWidth, headerH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(`Questão ${String(q.id).padStart(2, '0')} — ${q.topic}`, marginX + 3, y + 4);

    // Espaço para o professor anotar a nota
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(51, 65, 85);
    doc.text('[ ____ / 0,5 pt ]', marginX + contentWidth - 3, y + 4, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(71, 85, 105);
    doc.text(promptLines, marginX + 3, y + 7.6);

    // Resposta do aluno
    doc.setFillColor(255, 255, 255);
    doc.rect(marginX, y + headerH, contentWidth, bodyH, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(answerLines, marginX + 3, y + headerH + 4.4);

    y += totalBoxH + 3.5;
  }

  // Rodapé com numeração de páginas
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `${SCHOOL_INFO.name} · Avaliação de Química (${SCHOOL_INFO.grade})`,
      marginX,
      pageHeight - 7
    );
    doc.text(`Página ${p} de ${totalPages}`, pageWidth - marginX, pageHeight - 7, {
      align: 'right',
    });
  }

  const safeStudent = sanitizeFileName(payload.studentName) || 'Estudante';
  doc.save(`Avaliacao_Quimica_${safeStudent}.pdf`);
}
