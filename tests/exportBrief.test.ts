import { describe, it, expect } from 'vitest';
import { formatDossierAsMarkdown } from '../src/utils/exportBrief.ts';
import { LegalDocument } from '../src/types.ts';

describe('exportBrief utility', () => {
  it('formats a full LawyerDossier into structured Markdown', () => {
    const mockDoc = {
      id: 'doc-1',
      title: 'Residential Lease Agreement',
      filename: 'lease.pdf',
      totalPages: 4,
      clauses: [{ id: 'c1' }, { id: 'c2' }],
      analysis: {
        jurisdiction: 'California',
        lawyerDossier: {
          executiveBrief: 'Standard 12-month lease with a high security deposit.',
          questionsForCounsel: [
            {
              id: 'q1',
              question: 'Is a 3-month security deposit enforceable?',
              rationale: 'California caps deposits for unfurnished units.',
              statutoryCitation: 'Cal. Civ. Code § 1950.5',
              clauseRef: 'Clause 4',
              riskSeverity: 'HIGH',
            },
          ],
          missingProtections: [
            {
              id: 'm1',
              title: 'Habitability & Repair Timeline',
              category: 'Tenant Rights',
              whyItMatters: 'Defines landlord response window for urgent repairs.',
              recommendedClauseToAdd: 'Landlord shall remedy urgent habitability issues within 24 hours.',
              statuteRef: 'Cal. Civ. Code § 1941.1',
            },
          ],
          evidenceChecklist: [
            {
              id: 'e1',
              label: 'Move-in Inspection Photos',
              description: 'Timestamped photos of all rooms.',
              collected: true,
              priority: 'HIGH',
            },
          ],
          unansweredAmbiguities: [],
        },
      },
    } as unknown as LegalDocument;

    const md = formatDossierAsMarkdown(mockDoc);
    expect(md).toContain('# Lawyer Consultation Preparation Dossier: Residential Lease Agreement');
    expect(md).toContain('**Jurisdiction:** California');
    expect(md).toContain('Is a 3-month security deposit enforceable?');
    expect(md).toContain('Cal. Civ. Code § 1950.5');
    expect(md).toContain('Habitability & Repair Timeline');
    expect(md).toContain('- [x] **Move-in Inspection Photos**');
  });

  it('handles missing lawyerDossier gracefully', () => {
    const mockDoc = {
      id: 'doc-2',
      title: 'Receipt',
      filename: 'receipt.pdf',
      totalPages: 1,
      clauses: [],
    } as unknown as LegalDocument;

    const md = formatDossierAsMarkdown(mockDoc);
    expect(md).toContain('No lawyer consultation dossier is available');
  });
});
