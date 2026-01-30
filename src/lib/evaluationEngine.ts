/**
 * RFP Evaluation Engine
 * Core logic for analyzing Technical Proposals against RFPs
 * Implements comprehensive evaluator checklist methodology
 */

import {
  EVALUATION_CRITERIA,
  DISQUALIFICATION_TRIGGERS,
  EvaluationCriterion,
  EvaluationResult,
  CategoryScore,
  CriterionScore,
  ComplianceGap,
  RiskFlag,
  Recommendation,
  DisqualificationRisk,
  EvaluationCategory,
  getMaturityLevel,
  getCategoryName,
  getComplianceLevel,
} from './evaluationCriteria';

export interface DocumentPair {
  rfp: {
    text: string;
    fileName: string;
  };
  proposal: {
    text: string;
    fileName: string;
  };
}

export interface LLMAnalysisResult {
  criterionId: string;
  score: number;
  evidence: string[];
  gaps: string[];
  recommendations: string[];
  reasoning: string;
  redFlagsTriggered: string[];
}

export interface LLMComparisonResponse {
  criteriaAnalysis: LLMAnalysisResult[];
  overallAnalysis: {
    strengths: string[];
    weaknesses: string[];
    criticalGaps: string[];
    riskAreas: string[];
  };
  complianceCheck: {
    passFailStatus: 'pass' | 'fail' | 'conditional';
    mandatoryRequirementsMet: boolean;
    disqualificationRisks: string[];
  };
  saudiSpecificFindings: {
    ncaCompliance: string;
    pdplCompliance: string;
    dataResidency: string;
    visionAlignment: string;
    arabicSupport: string;
    localPresence: string;
  };
  executiveSummary: string;
}

/**
 * Main evaluation function
 */
export async function evaluateProposal(
  documents: DocumentPair,
  llmAnalysis: LLMComparisonResponse
): Promise<EvaluationResult> {
  // Build criterion scores from LLM analysis
  const criterionScores: Map<string, CriterionScore> = new Map();
  
  for (const analysis of llmAnalysis.criteriaAnalysis) {
    criterionScores.set(analysis.criterionId, {
      criterionId: analysis.criterionId,
      level: getComplianceLevel(analysis.score),
      score: analysis.score,
      evidence: analysis.evidence,
      gaps: analysis.gaps,
      recommendations: analysis.recommendations,
    });
  }

  // Calculate category scores
  const categoryScores = calculateCategoryScores(criterionScores);

  // Calculate overall score
  const overallScore = calculateOverallScore(categoryScores);

  // Identify compliance gaps
  const complianceGaps = identifyComplianceGaps(criterionScores, llmAnalysis);

  // Generate risk flags
  const riskFlags = generateRiskFlags(criterionScores, llmAnalysis);

  // Check for disqualification risks
  const disqualificationRisks = checkDisqualificationRisks(llmAnalysis);

  // Generate recommendations
  const recommendations = generateRecommendations(criterionScores, llmAnalysis);

  return {
    overallScore,
    maturityLevel: getMaturityLevel(overallScore),
    categoryScores,
    complianceGaps,
    riskFlags,
    disqualificationRisks,
    recommendations,
    executiveSummary: llmAnalysis.executiveSummary,
    evaluatedAt: new Date().toISOString(),
  };
}

/**
 * Calculate scores for each category
 */
function calculateCategoryScores(
  criterionScores: Map<string, CriterionScore>
): CategoryScore[] {
  const categories: EvaluationCategory[] = [
    'sow_compliance',
    'evaluation_criteria',
    'special_conditions',
    'technical_approach',
    'staffing',
    'risk_management',
    'past_performance',
    'responsiveness',
    'value_add',
    'saudi_regulatory',
  ];

  const categoryScores: CategoryScore[] = [];

  for (const category of categories) {
    const criteria = EVALUATION_CRITERIA.filter(c => c.category === category);
    const categoryWeight = criteria.reduce((sum, c) => sum + c.weight, 0);

    let weightedSum = 0;
    let totalWeight = 0;
    const criteriaResults: CriterionScore[] = [];

    for (const criterion of criteria) {
      const score = criterionScores.get(criterion.id);
      if (score) {
        weightedSum += score.score * criterion.weight;
        totalWeight += criterion.weight;
        criteriaResults.push(score);
      }
    }

    const categoryScore = totalWeight > 0 ? weightedSum / totalWeight : 0;

    categoryScores.push({
      category,
      categoryName: getCategoryName(category),
      score: Math.round(categoryScore),
      weight: categoryWeight,
      weightedScore: Math.round(categoryScore * categoryWeight * 100) / 100,
      criteria: criteriaResults,
    });
  }

  return categoryScores;
}

/**
 * Calculate overall weighted score
 */
function calculateOverallScore(categoryScores: CategoryScore[]): number {
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const cat of categoryScores) {
    totalWeightedScore += cat.score * cat.weight;
    totalWeight += cat.weight;
  }

  return totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 0;
}

/**
 * Check for disqualification risks
 */
function checkDisqualificationRisks(
  llmAnalysis: LLMComparisonResponse
): DisqualificationRisk[] {
  const risks: DisqualificationRisk[] = [];

  // Check compliance status
  if (llmAnalysis.complianceCheck.passFailStatus === 'fail') {
    risks.push({
      id: 'disq-compliance-fail',
      title: 'Compliance Check Failed',
      description: 'The proposal failed the mandatory compliance review.',
      severity: 'disqualifying',
      rfpReference: null,
    });
  }

  // Add disqualification risks from LLM analysis
  for (const risk of llmAnalysis.complianceCheck.disqualificationRisks) {
    risks.push({
      id: `disq-${risks.length}`,
      title: 'Potential Disqualification Risk',
      description: risk,
      severity: 'high_risk',
      rfpReference: null,
    });
  }

  // Check for missing mandatory requirements
  if (!llmAnalysis.complianceCheck.mandatoryRequirementsMet) {
    risks.push({
      id: 'disq-mandatory',
      title: 'Mandatory Requirements Not Met',
      description: 'One or more mandatory requirements are not addressed in the proposal.',
      severity: 'disqualifying',
      rfpReference: null,
    });
  }

  return risks;
}

/**
 * Identify compliance gaps
 */
function identifyComplianceGaps(
  criterionScores: Map<string, CriterionScore>,
  llmAnalysis: LLMComparisonResponse
): ComplianceGap[] {
  const gaps: ComplianceGap[] = [];

  criterionScores.forEach((score, criterionId) => {
    const criterion = EVALUATION_CRITERIA.find(c => c.id === criterionId);
    if (!criterion) return;

    if (score.level === 'not_addressed' || score.level === 'partially_addressed') {
      for (const gap of score.gaps) {
        const severity = determineSeverity(criterion, score.score);
        
        gaps.push({
          category: getCategoryName(criterion.category),
          criterion: criterion.name,
          severity,
          description: gap,
          regulatoryImpact: criterion.saudiSpecific 
            ? getRegulatoryImpact(criterion.id) 
            : null,
        });
      }
    }
  });

  // Add critical gaps from LLM analysis
  for (const criticalGap of llmAnalysis.overallAnalysis.criticalGaps) {
    gaps.push({
      category: 'Critical',
      criterion: 'Cross-cutting',
      severity: 'critical',
      description: criticalGap,
      regulatoryImpact: null,
    });
  }

  // Sort by severity
  const severityOrder = { critical: 0, major: 1, minor: 2 };
  gaps.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return gaps;
}

/**
 * Determine gap severity based on criterion type and score
 */
function determineSeverity(
  criterion: EvaluationCriterion, 
  score: number
): 'critical' | 'major' | 'minor' {
  // SOW compliance and special conditions are more critical
  const criticalCategories = ['sow_compliance', 'special_conditions', 'responsiveness', 'saudi_regulatory'];
  
  if (criticalCategories.includes(criterion.category)) {
    if (score < 30) return 'critical';
    if (score < 60) return 'major';
    return 'minor';
  }

  // Other criteria
  if (score < 20) return 'critical';
  if (score < 50) return 'major';
  return 'minor';
}

/**
 * Get regulatory impact description for Saudi-specific criteria
 */
function getRegulatoryImpact(criterionId: string): string | null {
  const impacts: Record<string, string> = {
    'saudi-regulatory': 'Non-compliance with Saudi regulations may result in disqualification or contract termination.',
    'sa-nca': 'NCA compliance is mandatory for government and critical infrastructure projects.',
    'sa-pdpl': 'PDPL violations can result in fines up to SAR 5 million.',
    'sa-data-residency': 'Data residency violations may result in regulatory action and contract termination.',
  };
  return impacts[criterionId] || null;
}

/**
 * Generate risk flags
 */
function generateRiskFlags(
  criterionScores: Map<string, CriterionScore>,
  llmAnalysis: LLMComparisonResponse
): RiskFlag[] {
  const flags: RiskFlag[] = [];

  // Check SOW compliance
  const sowScore = criterionScores.get('sow-compliance');
  if (sowScore && sowScore.score < 70) {
    flags.push({
      id: 'risk-sow',
      title: 'Scope of Work Compliance Risk',
      severity: sowScore.score < 50 ? 'high' : 'medium',
      category: 'Compliance',
      description: 'The proposal may not fully address all SOW requirements.',
      mitigation: 'Review and ensure all RFP requirements are explicitly addressed.',
      regulatoryReference: null,
    });
  }

  // Check special conditions
  const scScore = criterionScores.get('special-conditions');
  if (scScore && scScore.score < 70) {
    flags.push({
      id: 'risk-special-conditions',
      title: 'Contractual Terms Risk',
      severity: scScore.score < 50 ? 'high' : 'medium',
      category: 'Contractual',
      description: 'Special conditions or contractual terms may not be fully accepted.',
      mitigation: 'Clarify acceptance of all special terms, SLAs, and contractual requirements.',
      regulatoryReference: null,
    });
  }

  // Check technical approach
  const techScore = criterionScores.get('technical-approach');
  if (techScore && techScore.score < 60) {
    flags.push({
      id: 'risk-technical',
      title: 'Technical Approach Concerns',
      severity: techScore.score < 40 ? 'high' : 'medium',
      category: 'Technical',
      description: 'The technical approach may lack sufficient detail or feasibility.',
      mitigation: 'Provide more detailed methodology and evidence of technical capability.',
      regulatoryReference: null,
    });
  }

  // Check Saudi regulatory compliance
  const saudiScore = criterionScores.get('saudi-regulatory');
  if (saudiScore && saudiScore.score < 70) {
    flags.push({
      id: 'risk-saudi',
      title: 'Saudi Regulatory Compliance Gap',
      severity: saudiScore.score < 50 ? 'high' : 'medium',
      category: 'Regulatory',
      description: llmAnalysis.saudiSpecificFindings.ncaCompliance || 
        'The proposal may have gaps in Saudi-specific regulatory compliance.',
      mitigation: 'Address NCA, PDPL, and data residency requirements explicitly.',
      regulatoryReference: 'NCA ECC, PDPL, CITC Regulations',
    });
  }

  // Add risk areas from LLM analysis
  for (const riskArea of llmAnalysis.overallAnalysis.riskAreas) {
    flags.push({
      id: `risk-llm-${flags.length}`,
      title: 'Identified Risk Area',
      severity: 'medium',
      category: 'General',
      description: riskArea,
      mitigation: 'Review and address the identified risk.',
      regulatoryReference: null,
    });
  }

  // Sort by severity
  const severityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return flags;
}

/**
 * Generate prioritized recommendations
 */
function generateRecommendations(
  criterionScores: Map<string, CriterionScore>,
  llmAnalysis: LLMComparisonResponse
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const addedRecs = new Set<string>();

  // Add recommendations from criterion analysis
  criterionScores.forEach((score, criterionId) => {
    const criterion = EVALUATION_CRITERIA.find(c => c.id === criterionId);
    if (!criterion) return;

    for (const rec of score.recommendations) {
      const key = rec.substring(0, 50);
      if (addedRecs.has(key)) continue;
      addedRecs.add(key);

      const priority = determinePriority(criterion, score.score);
      
      recommendations.push({
        priority,
        area: criterion.name,
        title: rec.split('.')[0] || rec.substring(0, 60),
        description: rec,
        expectedImpact: getExpectedImpact(criterion, priority),
      });
    }
  });

  // Sort by priority
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  // Limit to top 15 recommendations
  return recommendations.slice(0, 15);
}

/**
 * Determine recommendation priority
 */
function determinePriority(
  criterion: EvaluationCriterion, 
  score: number
): 'critical' | 'high' | 'medium' | 'low' {
  const criticalCategories = ['sow_compliance', 'special_conditions', 'responsiveness', 'saudi_regulatory'];
  const isHighPriorityCriterion = criticalCategories.includes(criterion.category);

  if (score < 30) return isHighPriorityCriterion ? 'critical' : 'high';
  if (score < 50) return isHighPriorityCriterion ? 'high' : 'medium';
  if (score < 70) return 'medium';
  return 'low';
}

/**
 * Get expected impact description
 */
function getExpectedImpact(
  criterion: EvaluationCriterion, 
  priority: 'critical' | 'high' | 'medium' | 'low'
): string {
  if (priority === 'critical') {
    return `Critical: Addressing this is essential to avoid disqualification and ensure ${criterion.name.toLowerCase()} compliance.`;
  }
  if (priority === 'high') {
    return `High Impact: This improvement will significantly strengthen ${criterion.name.toLowerCase()} compliance.`;
  }
  if (priority === 'medium') {
    return `Medium Impact: This enhancement will improve the proposal's competitiveness in ${criterion.name.toLowerCase()}.`;
  }
  return `Low Impact: Optional improvement to exceed expectations in ${criterion.name.toLowerCase()}.`;
}

/**
 * Generate scoring methodology explanation
 */
export function getScoringMethodology(): string {
  return `
## Scoring Methodology

### Evaluation Workflow
1. **Compliance Review (Pass/Fail)** - Check mandatory requirements
2. **Technical Scoring** - Score per published evaluation criteria
3. **Risk & Exceptions Review** - Review deviations and risks
4. **Consensus Scoring** - Aggregate and finalize scores
5. **Clarifications** - Request clarifications if needed

### Category Weights
- **Scope of Work Compliance**: 18% - Primary compliance check
- **Evaluation Criteria Alignment**: 15% - Matching published criteria
- **Technical Approach**: 14% - Methodology and feasibility
- **Special Conditions**: 12% - Contractual requirements
- **Staffing & Personnel**: 10% - Team capability
- **Risk Management**: 8% - Risk identification and mitigation
- **Past Performance**: 8% - Relevant experience
- **Saudi Regulatory**: 5% - KSA-specific requirements
- **Compliance & Responsiveness**: 5% - Format and completeness
- **Value-Add**: 5% - Optional enhancements

### Compliance Levels
- **Fully Addressed (80-100%)**: Requirement comprehensively covered with evidence
- **Partially Addressed (40-79%)**: Requirement mentioned but incomplete
- **Not Addressed (0-39%)**: Requirement not covered or inadequate

### Disqualification Triggers
- Unaccepted contract terms
- Missing mandatory requirements
- Missing critical deliverables
- Non-responsive format
- Non-compliance with data residency (for Saudi projects)
`;
}
