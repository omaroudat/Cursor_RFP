/**
 * Type Definitions for RFP Evaluator KSA
 */

// Re-export types from evaluation criteria
export type {
  EvaluationCriterion,
  EvaluationCategory,
  ComplianceLevel,
  CriterionScore,
  CategoryScore,
  EvaluationResult,
  ComplianceGap,
  RiskFlag,
  Recommendation,
  MaturityLevel,
} from '@/lib/evaluationCriteria';

// Document types
export interface ParsedDocument {
  text: string;
  metadata: {
    fileName: string;
    fileType: 'pdf' | 'docx';
    pageCount?: number;
    wordCount: number;
    extractedAt: string;
  };
}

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

// API Response types
export interface AnalysisResponse {
  success: boolean;
  data?: {
    evaluation: import('@/lib/evaluationCriteria').EvaluationResult;
    metadata: {
      rfpFile: string;
      proposalFile: string;
      rfpWordCount: number;
      proposalWordCount: number;
      analysisMethod: 'llm' | 'fallback';
      processingTime: number;
    };
  };
  error?: string;
}

// LLM Analysis types
export interface LLMAnalysisResult {
  criterionId: string;
  score: number;
  evidence: string[];
  gaps: string[];
  recommendations: string[];
  reasoning: string;
}

export interface LLMComparisonResponse {
  criteriaAnalysis: LLMAnalysisResult[];
  overallAnalysis: {
    strengths: string[];
    weaknesses: string[];
    criticalGaps: string[];
    riskAreas: string[];
  };
  saudiSpecificFindings: {
    visionAlignment: string;
    regulatoryCompliance: string;
    dataResidency: string;
    localization: string;
    localPresence: string;
  };
  executiveSummary: string;
}
