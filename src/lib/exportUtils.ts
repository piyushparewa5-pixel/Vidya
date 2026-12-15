export interface ExportFlashcard {
  front: string;
  back: string;
  difficulty: string;
}

export interface ExportMcq {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExportableStudyPack {
  title: string;
  subject: string;
  topic?: string;
  language: string;
  examFocus: string;
  summary: string;
  keyPoints: string[];
  examTips: string[];
  flashcards: ExportFlashcard[];
  mcqs: ExportMcq[];
}

export function buildStudyPackMarkdown(pack: ExportableStudyPack): string {
  const lines: string[] = [
    `# ${pack.title}`,
    '',
    `**Subject:** ${pack.subject} · **Language:** ${pack.language} · **Exam Focus:** ${pack.examFocus}`,
    '',
    '## Executive Summary',
    '',
    pack.summary,
    '',
  ];

  if (pack.keyPoints.length > 0) {
    lines.push('## Key Concepts & Facts', '');
    for (const pt of pack.keyPoints) {
      lines.push(`- ${pt}`);
    }
    lines.push('');
  }

  if (pack.examTips.length > 0) {
    lines.push('## Exam Revision Pointers', '');
    for (const tip of pack.examTips) {
      lines.push(`- ${tip}`);
    }
    lines.push('');
  }

  if (pack.flashcards.length > 0) {
    lines.push('## Active Recall Flashcards', '');
    pack.flashcards.forEach((fc, idx) => {
      lines.push(`### Card ${idx + 1} (${fc.difficulty})`);
      lines.push(`**Q:** ${fc.front}`);
      lines.push(`**A:** ${fc.back}`);
      lines.push('');
    });
  }

  if (pack.mcqs.length > 0) {
    lines.push('## Practice MCQs', '');
    pack.mcqs.forEach((q, idx) => {
      lines.push(`**${idx + 1}. ${q.question}**`);
      q.options.forEach((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        lines.push(`- ${letter}) ${opt}`);
      });
      const ansLetter = String.fromCharCode(65 + q.correctIndex);
      lines.push(`> **Answer:** ${ansLetter} — ${q.explanation}`);
      lines.push('');
    });
  }

  return lines.join('\n');
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8',
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(val: string): string {
  const clean = val.replace(/"/g, '""');
  return `"${clean}"`;
}

export function exportFlashcardsCsv(
  title: string,
  subject: string,
  flashcards: ExportFlashcard[],
): void {
  const header = 'Front,Back,Tag';
  const rows = flashcards.map((fc) =>
    [
      escapeCsvCell(fc.front),
      escapeCsvCell(fc.back),
      escapeCsvCell(`${subject} - ${fc.difficulty}`),
    ].join(','),
  );
  const csv = '\uFEFF' + [header, ...rows].join('\n');
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'flashcards';
  downloadTextFile(`${slug}-anki-flashcards.csv`, csv, 'text/csv;charset=utf-8');
}
