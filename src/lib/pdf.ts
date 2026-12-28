import { jsPDF } from 'jspdf';
import type { GeneratedLesson } from '../types/lesson';

export function formatLessonAsText(lesson: GeneratedLesson): string {
  const lines: string[] = [];
  lines.push(`${lesson.topic}`);
  lines.push(`${lesson.subject} | ${lesson.level} | ${lesson.difficulty} | ${lesson.style}`);
  lines.push('');

  lines.push('1. Introduction');
  lines.push(lesson.introduction);
  lines.push('');

  lines.push('2. Definition');
  lines.push(lesson.definition);
  lines.push('');

  lines.push('3. Basic Concepts');
  lesson.basicConcepts.forEach((c) => lines.push(`- ${c.title}: ${c.explanation}`));
  lines.push('');

  lines.push('4. Detailed Explanation');
  lines.push(lesson.detailedExplanation);
  lines.push('');

  lines.push('5. How It Works');
  lesson.howItWorks.forEach((s) => lines.push(`${s.stepNumber}. ${s.title}: ${s.description}`));
  lines.push('');

  if (lesson.formulas?.length) {
    lines.push('Key Equations & Formulas');
    lesson.formulas.forEach((f) => lines.push(`- ${f.title}: ${f.latex} (${f.description})`));
    lines.push('');
  }

  lines.push('6. Types and Classifications');
  lesson.typesAndClassifications.forEach((t) =>
    lines.push(`- ${t.category}: ${t.description} (Example: ${t.example})`),
  );
  lines.push('');

  lines.push('7. Important Components');
  lesson.importantComponents.forEach((c) =>
    lines.push(`- ${c.name}: ${c.role}${c.analogy ? ` (Analogy: ${c.analogy})` : ''}`),
  );
  lines.push('');

  lines.push('8. Real-Life Applications');
  lesson.realLifeApplications.forEach((a) => lines.push(`- ${a}`));
  lines.push('');

  lines.push('9. Scientific Examples');
  lesson.scientificExamples.forEach((e) => lines.push(`- ${e}`));
  lines.push('');

  if (lesson.advantagesAndDisadvantages?.applicable) {
    lines.push('10. Advantages and Disadvantages');
    lines.push('Advantages:');
    lesson.advantagesAndDisadvantages.advantages.forEach((a) => lines.push(`  + ${a}`));
    lines.push('Disadvantages:');
    lesson.advantagesAndDisadvantages.disadvantages.forEach((d) => lines.push(`  - ${d}`));
    lines.push('');
  }

  lines.push('11. Important Facts');
  lesson.importantFacts.forEach((f) => lines.push(`- ${f}`));
  lines.push('');

  lines.push('12. Summary');
  lines.push(lesson.summary);
  lines.push('');

  lines.push('13. Key Terms');
  lesson.keyTerms.forEach((k) => lines.push(`- ${k.term}: ${k.definition}`));
  lines.push('');

  lines.push('14. Frequently Asked Questions');
  lesson.faqs.forEach((q) => {
    lines.push(`Q: ${q.question}`);
    lines.push(`A: ${q.answer}`);
  });
  lines.push('');

  lines.push('15. Practice Quiz');
  lesson.quiz.forEach((q, idx) => {
    lines.push(`Q${idx + 1}: ${q.question}`);
    q.options.forEach((opt, i) => {
      const letter = String.fromCharCode(65 + i);
      lines.push(`   ${letter}. ${opt}`);
    });
    lines.push(`   Answer: ${String.fromCharCode(65 + q.correctIndex)} — ${q.explanation}`);
  });

  return lines.join('\n');
}

export function downloadLessonPdf(lesson: GeneratedLesson): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (text: string) => {
    ensureSpace(34);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(37, 52, 130);
    doc.text(text, margin, y);
    y += 6;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addBody = (text: string, indent = 0) => {
    if (!text) return;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    const wrapped = doc.splitTextToSize(text, maxWidth - indent) as string[];
    wrapped.forEach((line) => {
      ensureSpace(15);
      doc.text(line, margin + indent, y);
      y += 14;
    });
    y += 4;
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(lesson.topic, maxWidth) as string[];
  titleLines.forEach((line) => {
    ensureSpace(26);
    doc.text(line, margin, y);
    y += 26;
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `SciLearn AI  |  ${lesson.subject}  |  ${lesson.level}  |  ${lesson.difficulty}  |  ${lesson.style}`,
    margin,
    y,
  );
  y += 20;

  addHeading('1. Introduction');
  addBody(lesson.introduction);

  addHeading('2. Definition');
  addBody(lesson.definition);

  addHeading('3. Basic Concepts');
  lesson.basicConcepts.forEach((c) => addBody(`• ${c.title}: ${c.explanation}`, 6));

  addHeading('4. Detailed Explanation');
  addBody(lesson.detailedExplanation);

  addHeading('5. How It Works');
  lesson.howItWorks.forEach((s) => addBody(`${s.stepNumber}. ${s.title} — ${s.description}`, 6));

  if (lesson.formulas?.length) {
    addHeading('Key Equations & Formulas');
    lesson.formulas.forEach((f) => addBody(`• ${f.title}: ${f.latex} — ${f.description}`, 6));
  }

  addHeading('6. Types and Classifications');
  lesson.typesAndClassifications.forEach((t) =>
    addBody(`• ${t.category}: ${t.description} (Example: ${t.example})`, 6),
  );

  addHeading('7. Important Components');
  lesson.importantComponents.forEach((c) =>
    addBody(`• ${c.name}: ${c.role}${c.analogy ? ` — Analogy: ${c.analogy}` : ''}`, 6),
  );

  addHeading('8. Real-Life Applications');
  lesson.realLifeApplications.forEach((a) => addBody(`• ${a}`, 6));

  addHeading('9. Scientific Examples');
  lesson.scientificExamples.forEach((e) => addBody(`• ${e}`, 6));

  if (lesson.advantagesAndDisadvantages?.applicable) {
    addHeading('10. Advantages and Disadvantages');
    lesson.advantagesAndDisadvantages.advantages.forEach((a) => addBody(`+ ${a}`, 6));
    lesson.advantagesAndDisadvantages.disadvantages.forEach((d) => addBody(`− ${d}`, 6));
  }

  addHeading('11. Important Facts');
  lesson.importantFacts.forEach((f) => addBody(`• ${f}`, 6));

  addHeading('12. Summary');
  addBody(lesson.summary);

  addHeading('13. Key Terms');
  lesson.keyTerms.forEach((k) => addBody(`• ${k.term}: ${k.definition}`, 6));

  addHeading('14. Frequently Asked Questions');
  lesson.faqs.forEach((q) => {
    addBody(`Q: ${q.question}`);
    addBody(`A: ${q.answer}`, 10);
  });

  addHeading('15. Test Your Knowledge');
  lesson.quiz.forEach((q, idx) => {
    addBody(`Q${idx + 1}. ${q.question}`);
    q.options.forEach((opt, i) => addBody(`${String.fromCharCode(65 + i)}) ${opt}`, 12));
    addBody(`Answer: ${String.fromCharCode(65 + q.correctIndex)} — ${q.explanation}`, 12);
  });

  const fileName = `${lesson.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60) || 'scilearn-lesson'}.pdf`;
  doc.save(fileName);
}
