import { LegalDocument, EvidenceItem } from '../types.ts';

/**
 * Triggers a reliable client-side Markdown file download by appending a temporary
 * anchor element to the DOM and deferring object URL revocation.
 *
 * @param filename - Target filename for the downloaded file (e.g., "Brief.md")
 * @param content - UTF-8 text content to serialize into the downloaded file
 * @returns void
 */
export function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  window.document.body.appendChild(link);
  link.click();
  window.document.body.removeChild(link);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Formats a document's Lawyer Consultation Preparation Dossier into a structured
 * Markdown consultation brief suitable for saving or sharing with legal counsel.
 *
 * @param doc - The analyzed legal document containing the lawyer dossier
 * @param evidenceOverride - Optional updated evidence checklist state from UI interactions
 * @returns Formatted Markdown string representing the consultation brief
 */
export function formatDossierAsMarkdown(
  doc: LegalDocument,
  evidenceOverride?: EvidenceItem[]
): string {
  const dossier = doc.analysis?.lawyerDossier;
  if (!dossier) {
    return `# Consultation Brief: ${doc.title}\n\nNo lawyer consultation dossier is available for this document.\n`;
  }

  const questions = dossier.questionsForCounsel || [];
  const missing = dossier.missingProtections || [];
  const evidence = evidenceOverride ?? dossier.evidenceChecklist ?? [];
  const safeJurisdiction = doc.analysis?.jurisdiction || 'General';

  const lines: string[] = [
    `# Lawyer Consultation Preparation Dossier: ${doc.title}`,
    '',
    `* **Source File:** ${doc.filename} (${doc.totalPages} Pages, ${doc.clauses.length} Clauses)`,
    `* **Jurisdiction:** ${safeJurisdiction}`,
    `* **Generated:** ${new Date().toLocaleString()}`,
    '',
    '---',
    '',
    '## 1. Document Overview for Legal Intake',
    dossier.executiveBrief || 'No overview available.',
    '',
    `## 2. Questions to Ask a Legal Professional (${questions.length})`,
    '',
  ];

  if (questions.length === 0) {
    lines.push('No specific counsel questions were generated for this draft.', '');
  } else {
    questions.forEach((q, idx) => {
      lines.push(
        `### ${idx + 1}. "${q.question}"`,
        `- **Clause Reference:** ${q.clauseRef}`,
        `- **Statutory Reference:** ${q.statutoryCitation}`,
        `- **Context:** ${q.rationale}`,
        ''
      );
    });
  }

  lines.push(`## 3. Clauses Not Addressed in this Draft (${missing.length})`, '');
  if (missing.length === 0) {
    lines.push('No missing standard protections were flagged.', '');
  } else {
    missing.forEach((mp, idx) => {
      lines.push(
        `### ${idx + 1}. ${mp.title} (${mp.category})`,
        mp.statuteRef ? `- **Reference:** ${mp.statuteRef}` : '',
        `- **Why It Matters:** ${mp.whyItMatters}`,
        `- **Standard Example:** ${mp.recommendedClauseToAdd}`,
        ''
      );
    });
  }

  lines.push('## 4. Documents & Evidence to Gather', '');
  if (evidence.length === 0) {
    lines.push('No specific supporting records listed.', '');
  } else {
    evidence.forEach((item) => {
      const box = item.collected ? 'x' : ' ';
      lines.push(`- [${box}] **${item.label}** — ${item.description}`);
    });
    lines.push('');
  }

  lines.push(
    '---',
    '*Legal Information Notice: ClarityLegal is an educational legal-information accessibility tool and does not provide licensed legal advice or create an attorney-client relationship.*'
  );

  return lines.filter((line) => line !== undefined).join('\n');
}
