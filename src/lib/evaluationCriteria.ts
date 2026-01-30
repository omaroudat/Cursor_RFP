/**
 * RFP Evaluation Criteria - Comprehensive Evaluator Framework
 * Based on industry best practices for Technical Proposal evaluation
 * Includes Saudi Arabia-specific requirements
 */

export interface EvaluationCriterion {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  weight: number; // 0-1, higher = more important
  category: EvaluationCategory;
  saudiSpecific: boolean;
  checklistItems: ChecklistItem[];
  redFlags: string[];
}

export interface ChecklistItem {
  id: string;
  name: string;
  description: string;
  type: 'must_have' | 'should_have' | 'red_flag';
  keywords: string[];
}

export type EvaluationCategory = 
  | 'sow_compliance'
  | 'evaluation_criteria'
  | 'special_conditions'
  | 'technical_approach'
  | 'staffing'
  | 'risk_management'
  | 'past_performance'
  | 'responsiveness'
  | 'value_add'
  | 'saudi_regulatory';

export type ComplianceLevel = 'fully_addressed' | 'partially_addressed' | 'not_addressed';

export interface CriterionScore {
  criterionId: string;
  level: ComplianceLevel;
  score: number; // 0-100
  evidence: string[];
  gaps: string[];
  recommendations: string[];
}

export interface CategoryScore {
  category: EvaluationCategory;
  categoryName: string;
  score: number;
  weight: number;
  weightedScore: number;
  criteria: CriterionScore[];
}

export interface EvaluationResult {
  overallScore: number;
  maturityLevel: MaturityLevel;
  categoryScores: CategoryScore[];
  complianceGaps: ComplianceGap[];
  riskFlags: RiskFlag[];
  recommendations: Recommendation[];
  disqualificationRisks: DisqualificationRisk[];
  executiveSummary: string;
  evaluatedAt: string;
}

export interface DisqualificationRisk {
  id: string;
  title: string;
  description: string;
  severity: 'disqualifying' | 'high_risk' | 'medium_risk';
  rfpReference: string | null;
}

export interface ComplianceGap {
  category: string;
  criterion: string;
  severity: 'critical' | 'major' | 'minor';
  description: string;
  regulatoryImpact: string | null;
}

export interface RiskFlag {
  id: string;
  title: string;
  severity: 'high' | 'medium' | 'low';
  category: string;
  description: string;
  mitigation: string;
  regulatoryReference: string | null;
}

export interface Recommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  area: string;
  title: string;
  description: string;
  expectedImpact: string;
}

export type MaturityLevel = 
  | 'non_compliant'    // 0-39%
  | 'initial'          // 40-54%
  | 'developing'       // 55-69%
  | 'established'      // 70-84%
  | 'optimized';       // 85-100%

export function getMaturityLevel(score: number): MaturityLevel {
  if (score < 40) return 'non_compliant';
  if (score < 55) return 'initial';
  if (score < 70) return 'developing';
  if (score < 85) return 'established';
  return 'optimized';
}

export function getMaturityDescription(level: MaturityLevel): string {
  const descriptions: Record<MaturityLevel, string> = {
    non_compliant: 'The proposal does not meet minimum requirements and may be disqualified.',
    initial: 'The proposal addresses basic requirements but has significant compliance gaps.',
    developing: 'The proposal covers most requirements but needs improvements in critical areas.',
    established: 'The proposal comprehensively addresses requirements with minor gaps.',
    optimized: 'The proposal exceeds expectations with full compliance and strong value-add.',
  };
  return descriptions[level];
}

/**
 * Complete evaluation criteria framework
 * Based on standard RFP evaluation best practices
 */
export const EVALUATION_CRITERIA: EvaluationCriterion[] = [
  // 1. SCOPE OF WORK (SOW) COMPLIANCE - Primary compliance check
  {
    id: 'sow-compliance',
    name: 'Scope of Work (SOW) Compliance',
    nameAr: 'الامتثال لنطاق العمل',
    description: 'Primary compliance check - verifies all RFP requirements are addressed',
    weight: 0.18,
    category: 'sow_compliance',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'sow-tasks',
        name: 'All Tasks Addressed',
        description: 'No requirement skipped - all SOW tasks covered',
        type: 'must_have',
        keywords: ['scope', 'requirements', 'tasks', 'deliverables', 'objectives', 'نطاق العمل'],
      },
      {
        id: 'sow-interpretation',
        name: 'Correct Interpretation',
        description: 'No scope drift - correct understanding of each task',
        type: 'must_have',
        keywords: ['understanding', 'interpretation', 'approach', 'methodology'],
      },
      {
        id: 'sow-methodology',
        name: 'Methodology Alignment',
        description: 'Tools, processes, and standards match the SOW',
        type: 'must_have',
        keywords: ['methodology', 'approach', 'process', 'tools', 'standards', 'framework'],
      },
      {
        id: 'sow-deliverables',
        name: 'Deliverables Match',
        description: 'Deliverables listed and described exactly as requested',
        type: 'must_have',
        keywords: ['deliverable', 'output', 'artifact', 'document', 'report', 'مخرجات'],
      },
      {
        id: 'sow-timeline',
        name: 'Timeline Alignment',
        description: 'Milestones and timelines align with RFP schedule',
        type: 'must_have',
        keywords: ['timeline', 'schedule', 'milestone', 'deadline', 'phase', 'duration', 'الجدول الزمني'],
      },
      {
        id: 'sow-assumptions',
        name: 'Valid Assumptions',
        description: 'Assumptions stated and do not contradict the SOW',
        type: 'should_have',
        keywords: ['assumption', 'constraint', 'dependency', 'prerequisite', 'افتراضات'],
      },
      {
        id: 'sow-scope-creep',
        name: 'No Unauthorized Scope',
        description: 'No added scope unless explicitly allowed',
        type: 'red_flag',
        keywords: ['additional', 'extra', 'optional', 'enhancement', 'beyond scope'],
      },
    ],
    redFlags: [
      'Requirements not addressed or skipped',
      'Scope interpretation differs from RFP intent',
      'Unauthorized scope additions',
      'Timeline conflicts with RFP schedule',
    ],
  },

  // 2. EVALUATION CRITERIA ALIGNMENT - Most critical for scoring
  {
    id: 'eval-criteria',
    name: 'Evaluation Criteria Alignment',
    nameAr: 'التوافق مع معايير التقييم',
    description: 'Proposals must be evaluated exactly against published criteria',
    weight: 0.15,
    category: 'evaluation_criteria',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'eval-structure',
        name: 'Structure Mirrors Criteria',
        description: 'Proposal structure mirrors evaluation headings',
        type: 'must_have',
        keywords: ['section', 'structure', 'format', 'organization', 'heading'],
      },
      {
        id: 'eval-depth',
        name: 'Response Depth Matches Weighting',
        description: 'Depth of response matches criteria weighting',
        type: 'must_have',
        keywords: ['detail', 'comprehensive', 'thorough', 'complete', 'depth'],
      },
      {
        id: 'eval-evidence',
        name: 'Clear Evidence Provided',
        description: 'Clear evidence for each scored item',
        type: 'must_have',
        keywords: ['evidence', 'proof', 'demonstration', 'example', 'case study', 'reference'],
      },
      {
        id: 'eval-technical',
        name: 'Technical Detail Over Marketing',
        description: 'No marketing fluff where technical detail is required',
        type: 'should_have',
        keywords: ['technical', 'specification', 'architecture', 'design', 'implementation'],
      },
    ],
    redFlags: [
      'Proposal structure does not match evaluation criteria',
      'Marketing content instead of technical detail',
      'No evidence to support claims',
      'Response depth does not match criteria importance',
    ],
  },

  // 3. SPECIAL CONDITIONS / CONTRACTUAL REQUIREMENTS
  {
    id: 'special-conditions',
    name: 'Special Conditions & Contractual Requirements',
    nameAr: 'الشروط الخاصة والمتطلبات التعاقدية',
    description: 'Compliance with special terms - where many proposals quietly fail',
    weight: 0.12,
    category: 'special_conditions',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'sc-terms',
        name: 'Special Terms Accepted',
        description: 'Acceptance of special terms (SLA, penalties, IP ownership)',
        type: 'must_have',
        keywords: ['SLA', 'penalty', 'IP', 'intellectual property', 'terms', 'conditions', 'الشروط'],
      },
      {
        id: 'sc-security',
        name: 'Security & Confidentiality',
        description: 'Compliance with security, confidentiality, and data handling clauses',
        type: 'must_have',
        keywords: ['security', 'confidentiality', 'NDA', 'data protection', 'privacy', 'السرية'],
      },
      {
        id: 'sc-exceptions',
        name: 'No Unacceptable Exceptions',
        description: 'No unacceptable exceptions or deviations',
        type: 'must_have',
        keywords: ['exception', 'deviation', 'clarification', 'alternative', 'استثناء'],
      },
      {
        id: 'sc-certifications',
        name: 'Certifications Acknowledged',
        description: 'Required certifications or licenses acknowledged',
        type: 'must_have',
        keywords: ['certification', 'license', 'accreditation', 'ISO', 'شهادة'],
      },
      {
        id: 'sc-insurance',
        name: 'Insurance & Liability',
        description: 'Insurance and liability requirements accepted',
        type: 'must_have',
        keywords: ['insurance', 'liability', 'indemnity', 'warranty', 'guarantee', 'تأمين'],
      },
    ],
    redFlags: [
      'Non-acceptance of contract terms',
      'Unacceptable exceptions to requirements',
      'Missing required certifications',
      'Deviations from security requirements',
    ],
  },

  // 4. TECHNICAL APPROACH & METHODOLOGY
  {
    id: 'technical-approach',
    name: 'Technical Approach & Methodology',
    nameAr: 'النهج التقني والمنهجية',
    description: 'Determines feasibility and maturity of the proposed solution',
    weight: 0.14,
    category: 'technical_approach',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'tech-logical',
        name: 'Logical Step-by-Step Approach',
        description: 'Clear, logical, step-by-step approach',
        type: 'must_have',
        keywords: ['approach', 'methodology', 'process', 'steps', 'phases', 'workflow'],
      },
      {
        id: 'tech-standards',
        name: 'Industry Standards Alignment',
        description: 'Alignment with industry standards or best practices',
        type: 'must_have',
        keywords: ['standard', 'best practice', 'framework', 'ISO', 'ITIL', 'Agile', 'PMI'],
      },
      {
        id: 'tech-tools',
        name: 'Appropriate Technology',
        description: 'Appropriate tools, technologies, and frameworks',
        type: 'must_have',
        keywords: ['technology', 'tool', 'platform', 'framework', 'software', 'infrastructure'],
      },
      {
        id: 'tech-understanding',
        name: 'Environment Understanding',
        description: 'Evidence of understanding client environment',
        type: 'should_have',
        keywords: ['environment', 'context', 'integration', 'landscape', 'existing', 'current state'],
      },
      {
        id: 'tech-architecture',
        name: 'Solution Architecture',
        description: 'Clear solution architecture and design',
        type: 'must_have',
        keywords: ['architecture', 'design', 'diagram', 'component', 'integration', 'هيكل'],
      },
    ],
    redFlags: [
      'Generic boilerplate reused from other proposals',
      'No evidence of understanding client environment',
      'Outdated or inappropriate technology choices',
      'Vague or unclear methodology',
    ],
  },

  // 5. STAFFING PLAN & KEY PERSONNEL
  {
    id: 'staffing',
    name: 'Staffing Plan & Key Personnel',
    nameAr: 'خطة التوظيف والموظفين الرئيسيين',
    description: 'Evaluate capability, not just resumes',
    weight: 0.10,
    category: 'staffing',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'staff-roles',
        name: 'Roles Align with SOW',
        description: 'Proposed roles align with SOW tasks',
        type: 'must_have',
        keywords: ['role', 'responsibility', 'team', 'resource', 'assignment', 'الفريق'],
      },
      {
        id: 'staff-qualifications',
        name: 'Required Qualifications Met',
        description: 'All required qualifications met',
        type: 'must_have',
        keywords: ['qualification', 'certification', 'experience', 'skill', 'expertise', 'مؤهلات'],
      },
      {
        id: 'staff-named',
        name: 'Named Key Personnel',
        description: 'Named key personnel (if required)',
        type: 'must_have',
        keywords: ['key personnel', 'project manager', 'lead', 'CV', 'resume', 'biography'],
      },
      {
        id: 'staff-availability',
        name: 'Clear Availability',
        description: 'Clear availability and commitment',
        type: 'must_have',
        keywords: ['availability', 'commitment', 'dedication', 'allocation', 'full-time', 'part-time'],
      },
      {
        id: 'staff-subcontractors',
        name: 'Subcontractor Roles Defined',
        description: 'Subcontractor roles clearly defined',
        type: 'should_have',
        keywords: ['subcontractor', 'partner', 'vendor', 'third party', 'outsource', 'مقاول'],
      },
    ],
    redFlags: [
      'Strong resumes but no explanation of who does what',
      'Key personnel not named when required',
      'Unclear resource availability',
      'Qualifications do not match requirements',
    ],
  },

  // 6. RISK MANAGEMENT
  {
    id: 'risk-management',
    name: 'Risk Management',
    nameAr: 'إدارة المخاطر',
    description: 'Often underweighted but critical for project success',
    weight: 0.08,
    category: 'risk_management',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'risk-identification',
        name: 'Risks Identified',
        description: 'Technical, schedule, and resource risks identified',
        type: 'must_have',
        keywords: ['risk', 'threat', 'issue', 'challenge', 'concern', 'المخاطر'],
      },
      {
        id: 'risk-mitigation',
        name: 'Realistic Mitigation Strategies',
        description: 'Clear and realistic mitigation strategies',
        type: 'must_have',
        keywords: ['mitigation', 'contingency', 'response', 'action', 'plan', 'treatment'],
      },
      {
        id: 'risk-dependencies',
        name: 'Dependencies Acknowledged',
        description: 'Dependencies and constraints acknowledged',
        type: 'should_have',
        keywords: ['dependency', 'constraint', 'prerequisite', 'assumption', 'الاعتماديات'],
      },
    ],
    redFlags: [
      '"No risks identified" - usually indicates poor understanding',
      'Generic risk statements without specifics',
      'No mitigation strategies provided',
      'Dependencies not acknowledged',
    ],
  },

  // 7. PAST PERFORMANCE / EXPERIENCE
  {
    id: 'past-performance',
    name: 'Past Performance & Experience',
    nameAr: 'الأداء السابق والخبرة',
    description: 'Validate relevance, not volume of experience',
    weight: 0.08,
    category: 'past_performance',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'exp-similar',
        name: 'Similar Scope & Complexity',
        description: 'Experience with similar scope, size, and complexity',
        type: 'must_have',
        keywords: ['experience', 'project', 'similar', 'relevant', 'comparable', 'خبرة'],
      },
      {
        id: 'exp-references',
        name: 'Client References',
        description: 'Client references included (if required)',
        type: 'must_have',
        keywords: ['reference', 'client', 'testimonial', 'contact', 'مرجع'],
      },
      {
        id: 'exp-outcomes',
        name: 'Success Outcomes',
        description: 'Demonstrated success outcomes',
        type: 'should_have',
        keywords: ['success', 'outcome', 'result', 'achievement', 'benefit', 'نتائج'],
      },
    ],
    redFlags: [
      'Experience unrelated to the SOW',
      'No client references when required',
      'Volume of projects but no relevant experience',
      'No demonstrated success outcomes',
    ],
  },

  // 8. COMPLIANCE & RESPONSIVENESS
  {
    id: 'responsiveness',
    name: 'Compliance & Responsiveness',
    nameAr: 'الامتثال والاستجابة',
    description: 'A proposal can be technically strong but non-responsive',
    weight: 0.05,
    category: 'responsiveness',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'resp-forms',
        name: 'Mandatory Forms Included',
        description: 'All mandatory forms included',
        type: 'must_have',
        keywords: ['form', 'template', 'format', 'submission', 'نموذج'],
      },
      {
        id: 'resp-format',
        name: 'Format Requirements Met',
        description: 'Page limits and format followed',
        type: 'must_have',
        keywords: ['format', 'page limit', 'font', 'structure', 'layout'],
      },
      {
        id: 'resp-certifications',
        name: 'Certifications Attached',
        description: 'Required certifications attached',
        type: 'must_have',
        keywords: ['certificate', 'attachment', 'appendix', 'annex', 'مرفق'],
      },
      {
        id: 'resp-declarations',
        name: 'Signed Declarations',
        description: 'Signed declarations submitted',
        type: 'must_have',
        keywords: ['declaration', 'signature', 'signed', 'authorized', 'إقرار'],
      },
    ],
    redFlags: [
      'Missing mandatory attachments',
      'Format requirements not followed',
      'Unsigned declarations',
      'Incomplete submission',
    ],
  },

  // 9. VALUE-ADD VS MANDATORY SCOPE
  {
    id: 'value-add',
    name: 'Value-Add vs Mandatory Scope',
    nameAr: 'القيمة المضافة مقابل النطاق الإلزامي',
    description: 'Only evaluate value-add after compliance is confirmed',
    weight: 0.05,
    category: 'value_add',
    saudiSpecific: false,
    checklistItems: [
      {
        id: 'va-labeled',
        name: 'Optional Items Clearly Labeled',
        description: 'Optional enhancements clearly labeled',
        type: 'should_have',
        keywords: ['optional', 'value-add', 'enhancement', 'additional', 'bonus', 'اختياري'],
      },
      {
        id: 'va-independence',
        name: 'Base Solution Independent',
        description: 'No dependency of base solution on optional items',
        type: 'must_have',
        keywords: ['base', 'core', 'mandatory', 'required', 'essential'],
      },
      {
        id: 'va-aligned',
        name: 'Innovation Aligned',
        description: 'Innovation aligned with objectives (not cost inflation)',
        type: 'should_have',
        keywords: ['innovation', 'improvement', 'optimization', 'efficiency', 'ابتكار'],
      },
    ],
    redFlags: [
      'Base solution depends on optional items',
      'Value-add items inflating cost without clear benefit',
      'Optional items not clearly labeled',
    ],
  },

  // 10. SAUDI ARABIA REGULATORY COMPLIANCE
  {
    id: 'saudi-regulatory',
    name: 'Saudi Arabia Regulatory Compliance',
    nameAr: 'الامتثال التنظيمي السعودي',
    description: 'Saudi Arabia-specific regulatory and compliance requirements',
    weight: 0.05,
    category: 'saudi_regulatory',
    saudiSpecific: true,
    checklistItems: [
      {
        id: 'sa-nca',
        name: 'NCA Compliance',
        description: 'National Cybersecurity Authority requirements',
        type: 'must_have',
        keywords: ['NCA', 'National Cybersecurity Authority', 'ECC', 'CSCC', 'هيئة الأمن السيبراني'],
      },
      {
        id: 'sa-pdpl',
        name: 'PDPL/SDAIA Compliance',
        description: 'Personal Data Protection Law compliance',
        type: 'must_have',
        keywords: ['PDPL', 'SDAIA', 'data protection', 'privacy', 'نظام حماية البيانات'],
      },
      {
        id: 'sa-data-residency',
        name: 'Data Residency in KSA',
        description: 'Data hosted within Saudi Arabia',
        type: 'must_have',
        keywords: ['data center', 'KSA', 'Saudi Arabia', 'local hosting', 'in-kingdom', 'المملكة'],
      },
      {
        id: 'sa-vision2030',
        name: 'Vision 2030 Alignment',
        description: 'Alignment with Saudi Vision 2030',
        type: 'should_have',
        keywords: ['Vision 2030', 'رؤية 2030', 'digital transformation', 'التحول الرقمي'],
      },
      {
        id: 'sa-arabic',
        name: 'Arabic Language Support',
        description: 'Arabic UI, documentation, and support',
        type: 'should_have',
        keywords: ['Arabic', 'عربي', 'RTL', 'localization', 'توطين'],
      },
      {
        id: 'sa-saudization',
        name: 'Saudization / Local Presence',
        description: 'Local presence and Saudization requirements',
        type: 'should_have',
        keywords: ['Saudization', 'Nitaqat', 'سعودة', 'local office', 'نطاقات'],
      },
    ],
    redFlags: [
      'No mention of NCA compliance',
      'Data hosted outside Saudi Arabia',
      'No Arabic language support',
      'No local presence or Saudization plan',
    ],
  },
];

/**
 * Common disqualification triggers to check
 */
export const DISQUALIFICATION_TRIGGERS = [
  'Unaccepted contract terms',
  'Failure to meet mandatory requirements',
  'Missing critical deliverables',
  'Non-responsive format or structure',
  'Missing mandatory forms or declarations',
  'Exceeded page limits (if strict)',
  'Late submission',
  'Conflict of interest',
  'Non-compliance with data residency requirements',
  'Missing required certifications',
];

/**
 * Get category display name
 */
export function getCategoryName(category: EvaluationCategory): string {
  const names: Record<EvaluationCategory, string> = {
    sow_compliance: 'Scope of Work Compliance',
    evaluation_criteria: 'Evaluation Criteria Alignment',
    special_conditions: 'Special Conditions & Contracts',
    technical_approach: 'Technical Approach & Methodology',
    staffing: 'Staffing & Key Personnel',
    risk_management: 'Risk Management',
    past_performance: 'Past Performance & Experience',
    responsiveness: 'Compliance & Responsiveness',
    value_add: 'Value-Add Assessment',
    saudi_regulatory: 'Saudi Regulatory Compliance',
  };
  return names[category];
}

/**
 * Get criteria by category
 */
export function getCriteriaByCategory(category: EvaluationCategory): EvaluationCriterion[] {
  return EVALUATION_CRITERIA.filter(c => c.category === category);
}

/**
 * Get Saudi-specific criteria
 */
export function getSaudiSpecificCriteria(): EvaluationCriterion[] {
  return EVALUATION_CRITERIA.filter(c => c.saudiSpecific);
}

/**
 * Calculate compliance level based on score
 */
export function getComplianceLevel(score: number): ComplianceLevel {
  if (score >= 80) return 'fully_addressed';
  if (score >= 40) return 'partially_addressed';
  return 'not_addressed';
}

/**
 * Evaluation Workflow Steps
 */
export const EVALUATION_WORKFLOW = [
  { step: 1, name: 'Compliance Review', description: 'Pass/Fail check on mandatory requirements', type: 'pass_fail' },
  { step: 2, name: 'Technical Scoring', description: 'Score per published evaluation criteria', type: 'scoring' },
  { step: 3, name: 'Risk & Exceptions Review', description: 'Review risks, exceptions, and deviations', type: 'review' },
  { step: 4, name: 'Consensus Scoring', description: 'Aggregate scores and reach consensus', type: 'consensus' },
  { step: 5, name: 'Clarifications', description: 'Request clarifications if allowed', type: 'optional' },
];
