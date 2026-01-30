/**
 * LLM Analyzer Module
 * Handles integration with OpenAI for semantic document analysis
 */

import OpenAI from 'openai';
import { EVALUATION_CRITERIA, EvaluationCriterion } from './evaluationCriteria';
import { DocumentPair, LLMComparisonResponse, LLMAnalysisResult } from './evaluationEngine';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Models with their context limits (in tokens)
const MODEL_CONFIGS = [
  { name: 'gpt-4o', maxTokens: 128000 },
  { name: 'gpt-4-turbo', maxTokens: 128000 },
  { name: 'gpt-4-turbo-preview', maxTokens: 128000 },
  { name: 'gpt-4', maxTokens: 8192 },
  { name: 'gpt-3.5-turbo-16k', maxTokens: 16385 },
  { name: 'gpt-3.5-turbo', maxTokens: 16385 },
];

// Get preferred model from env or use defaults
function getModelsToTry(): typeof MODEL_CONFIGS {
  const envModel = process.env.OPENAI_MODEL;
  if (envModel) {
    // Put env model first, then add others as fallbacks
    const envConfig = MODEL_CONFIGS.find(m => m.name === envModel);
    if (envConfig) {
      return [envConfig, ...MODEL_CONFIGS.filter(m => m.name !== envModel)];
    }
    // Unknown model from env, add it with a reasonable limit
    return [{ name: envModel, maxTokens: 16000 }, ...MODEL_CONFIGS];
  }
  return MODEL_CONFIGS;
}

// Estimate tokens conservatively (use 2.5 chars per token to be safe)
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 2.5);
}

/**
 * System prompt for RFP analysis - Comprehensive Evaluator Framework
 */
const SYSTEM_PROMPT = `You are an expert RFP (Request for Proposal) evaluator with extensive experience in government and enterprise procurements, including Saudi Arabia. You follow a rigorous, structured evaluation methodology.

CRITICAL REQUIREMENTS:
1. ALWAYS cite specific section numbers, page numbers, or paragraph references from both documents
2. NEVER use vague statements like "some sections", "certain areas", "various parts"
3. Be SPECIFIC - name exact requirements, deliverables, terms, and sections
4. Quote exact text from documents when providing evidence
5. If you cannot find specific information, state "Not found in document" rather than being vague

Your evaluation approach follows this workflow:
1. Compliance Review (Pass/Fail) - Check all mandatory requirements
2. Technical Scoring - Score per published evaluation criteria  
3. Risk & Exceptions Review - Identify deviations and risks
4. Identify Disqualification Triggers - Flag critical issues

You evaluate against these key areas:
1. Scope of Work (SOW) Compliance - All tasks addressed, correct interpretation, deliverables match
2. Evaluation Criteria Alignment - Structure mirrors criteria, depth matches weighting
3. Special Conditions - Contract terms accepted, security clauses, certifications
4. Technical Approach - Logical methodology, industry standards, appropriate technology
5. Staffing Plan - Roles align with SOW, qualifications met, availability clear
6. Risk Management - Risks identified, realistic mitigation strategies
7. Past Performance - Relevant experience, client references, success outcomes
8. Compliance & Responsiveness - Mandatory forms, format requirements, declarations
9. Value-Add - Optional enhancements clearly labeled, aligned with objectives
10. Saudi Regulatory - NCA, PDPL, data residency, Vision 2030, Arabic support, Saudization

Red flags to identify:
- Generic boilerplate reused from other proposals
- "No risks identified" statements
- Strong resumes but no role assignments
- Experience unrelated to SOW
- Missing mandatory attachments
- Unaccepted contract terms

CITATION FORMAT:
- For RFP: "RFP Section X.X (Page Y): [quoted text]"
- For Proposal: "Proposal Section X.X (Page Y): [quoted text]"
- If section numbers aren't clear, use: "RFP Page Y, Paragraph Z: [quoted text]"`;

/**
 * Build the analysis prompt with smart truncation based on token budget
 */
function buildAnalysisPrompt(documents: DocumentPair, maxTotalTokens: number): string {
  const criteriaList = EVALUATION_CRITERIA.map(c => 
    `- ${c.id}: ${c.name} (Weight: ${(c.weight * 100).toFixed(0)}%, Saudi-specific: ${c.saudiSpecific})`
  ).join('\n');

  // Calculate token budget (be conservative to avoid hitting limits)
  // Reserve tokens for: system prompt (~600), criteria list (~400), template (~1500), response (~4000), buffer (~1500)
  const reservedTokens = 8000;
  const availableForDocs = Math.max(maxTotalTokens - reservedTokens, 2000);
  
  // Split available tokens between RFP (40%) and Proposal (60%)
  const rfpTokenBudget = Math.floor(availableForDocs * 0.4);
  const proposalTokenBudget = Math.floor(availableForDocs * 0.6);
  
  // Convert token budget to character limit (use 2.5 chars per token to be safe)
  const rfpCharLimit = rfpTokenBudget * 2.5;
  const proposalCharLimit = proposalTokenBudget * 2.5;
  
  // Truncate documents
  const rfpText = truncateText(documents.rfp.text, rfpCharLimit);
  const proposalText = truncateText(documents.proposal.text, proposalCharLimit);
  
  const rfpTruncated = documents.rfp.text.length > rfpCharLimit;
  const proposalTruncated = documents.proposal.text.length > proposalCharLimit;

  console.log(`[LLM] Token budget: ${maxTotalTokens}, Available for docs: ${availableForDocs}`);
  console.log(`[LLM] RFP: ${documents.rfp.text.length} chars -> ${rfpText.length} chars (truncated: ${rfpTruncated})`);
  console.log(`[LLM] Proposal: ${documents.proposal.text.length} chars -> ${proposalText.length} chars (truncated: ${proposalTruncated})`);

  return `
# RFP Evaluation Task

## Documents to Analyze

### RFP Document (File: ${documents.rfp.fileName})
<rfp_content>
${rfpText}
${rfpTruncated ? '\n[Document truncated - analyzing key sections...]' : ''}
</rfp_content>

### Technical Proposal (File: ${documents.proposal.fileName})
<proposal_content>
${proposalText}
${proposalTruncated ? '\n[Document truncated - analyzing key sections...]' : ''}
</proposal_content>

## Evaluation Criteria
${criteriaList}

## Your Evaluation Task

Follow this evaluation workflow:

### Step 1: Compliance Review (Pass/Fail)
Check if the proposal meets all MANDATORY requirements from the RFP.

### Step 2: Technical Scoring
For each evaluation criterion, provide:
- Score (0-100)
- Evidence from the proposal
- Gaps where requirements are not addressed
- Red flags triggered (generic content, missing items, contradictions)
- Specific recommendations

### Step 3: Identify Disqualification Risks
Check for these common disqualification triggers:
- Unaccepted contract terms
- Missing mandatory requirements
- Missing critical deliverables
- Non-responsive format
- Missing mandatory forms or declarations

### Checklist Items to Verify:
**SOW Compliance:** All tasks addressed, correct interpretation, deliverables match, timeline aligns
**Evaluation Criteria:** Structure mirrors RFP, depth matches weighting, clear evidence provided
**Special Conditions:** Terms accepted, security clauses, certifications acknowledged
**Technical Approach:** Logical methodology, industry standards, appropriate technology
**Staffing:** Roles align with SOW, qualifications met, named personnel, availability clear
**Risk Management:** Risks identified, mitigation strategies, dependencies acknowledged
**Past Performance:** Similar experience, client references, success outcomes
**Responsiveness:** Mandatory forms, format followed, declarations signed
**Value-Add:** Optional items labeled, base solution independent
**Saudi Regulatory:** NCA, PDPL, data residency, Vision 2030, Arabic support, Saudization

## Required Output Format

Respond with a JSON object in exactly this structure:
{
  "criteriaAnalysis": [
    {
      "criterionId": "criterion_id",
      "score": 0-100,
      "evidence": [
        "Proposal Section X.X (Page Y): '[exact quote]' - addresses RFP requirement Z",
        "Proposal Section X.X (Page Y): '[exact quote]' - demonstrates capability"
      ],
      "gaps": [
        "RFP Section X.X (Page Y) requires '[requirement]' - NOT FOUND in Proposal",
        "RFP Section X.X (Page Y) requires '[requirement]' - Proposal Section Z (Page W) only provides '[partial response]'"
      ],
      "recommendations": [
        "Add [specific content] to address RFP Section X.X (Page Y) requirement for [requirement name]",
        "Revise Proposal Section X (Page Y) to include [specific missing element] as required by RFP"
      ],
      "reasoning": "Score of X because: [specific reasons with references]",
      "redFlagsTriggered": ["Red flag: [specific issue] found in Proposal Section X (Page Y)"]
    }
  ],
  "overallAnalysis": {
    "strengths": ["key strengths of the proposal..."],
    "weaknesses": ["key weaknesses..."],
    "criticalGaps": ["most critical gaps that must be addressed..."],
    "riskAreas": ["areas of compliance or delivery risk..."]
  },
  "complianceCheck": {
    "passFailStatus": "pass|fail|conditional",
    "mandatoryRequirementsMet": true|false,
    "disqualificationRisks": ["list any disqualification risks found..."]
  },
  "saudiSpecificFindings": {
    "ncaCompliance": "assessment of NCA/cybersecurity compliance",
    "pdplCompliance": "assessment of PDPL/data protection compliance",
    "dataResidency": "assessment of data residency (hosting in KSA)",
    "visionAlignment": "assessment of Vision 2030 alignment",
    "arabicSupport": "assessment of Arabic language support",
    "localPresence": "assessment of local presence/Saudization"
  },
  "executiveSummary": "A 2-3 paragraph executive summary covering: 1) Overall compliance status, 2) Key strengths and critical gaps, 3) Recommendations for improving the proposal."
}

## Scoring Guidelines:
- **90-100:** Fully compliant, exceeds requirements, strong evidence
- **70-89:** Compliant, meets requirements, adequate evidence
- **50-69:** Partially compliant, gaps exist, limited evidence
- **30-49:** Significant gaps, weak response, red flags present
- **0-29:** Non-compliant, critical gaps, potential disqualification

## MANDATORY CITATION RULES:
1. Every piece of evidence MUST include section/page reference
   - Good: "Proposal Section 3.2 (Page 15): 'We will deploy servers in Riyadh data center'"
   - Bad: "The proposal mentions data center deployment"

2. Every gap MUST reference the specific RFP requirement not met
   - Good: "RFP Section 4.1 (Page 22) requires 99.9% uptime SLA, but Proposal only commits to 99.5% (Section 5.3, Page 31)"
   - Bad: "SLA requirements are not fully met"

3. Every recommendation MUST be specific and actionable
   - Good: "Add NCA ECC compliance matrix addressing controls listed in RFP Appendix C (Page 45-48)"
   - Bad: "Improve compliance documentation"

4. NEVER use these vague phrases:
   - "Some sections...", "Certain areas...", "Various parts..."
   - "Could be improved...", "May not fully address..."
   - "Generally meets...", "Partially covers..."

5. If information is missing, be explicit:
   - "RFP Section 6.2 (Page 30) requires Arabic UI support - NOT FOUND in Proposal"

Be rigorous. Marketing fluff should not count as evidence. Score based on substance.
`;
}

/**
 * Smart text truncation that tries to keep complete sections
 */
function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) {
    return text;
  }
  
  // Try to truncate at a paragraph or section boundary
  const truncated = text.substring(0, maxChars);
  
  // Find the last complete paragraph
  const lastParagraph = truncated.lastIndexOf('\n\n');
  const lastNewline = truncated.lastIndexOf('\n');
  const lastSentence = truncated.lastIndexOf('. ');
  
  // Use the best boundary we can find
  const boundary = Math.max(lastParagraph, lastNewline, lastSentence);
  
  if (boundary > maxChars * 0.8) {
    return truncated.substring(0, boundary + 1);
  }
  
  return truncated;
}

/**
 * Parse LLM response to structured format
 */
function parseLLMResponse(response: string): LLMComparisonResponse {
  try {
    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = response;
    
    const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }
    
    const parsed = JSON.parse(jsonStr.trim());
    
    // Validate required fields
    if (!parsed.criteriaAnalysis || !Array.isArray(parsed.criteriaAnalysis)) {
      throw new Error('Missing criteriaAnalysis array');
    }
    
    // Ensure all criteria have analysis
    const analyzedIds = new Set(parsed.criteriaAnalysis.map((c: any) => c.criterionId));
    
    for (const criterion of EVALUATION_CRITERIA) {
      if (!analyzedIds.has(criterion.id)) {
        // Add placeholder for missing criteria
        parsed.criteriaAnalysis.push({
          criterionId: criterion.id,
          score: 0,
          evidence: [],
          gaps: ['This criterion was not analyzed'],
          recommendations: ['Provide information addressing this criterion'],
          reasoning: 'No analysis available',
          redFlagsTriggered: [],
        });
      }
    }
    
    // Ensure complianceCheck exists with defaults
    if (!parsed.complianceCheck) {
      parsed.complianceCheck = {
        passFailStatus: 'conditional',
        mandatoryRequirementsMet: true,
        disqualificationRisks: [],
      };
    }
    
    return parsed as LLMComparisonResponse;
  } catch (error: any) {
    console.error('Failed to parse LLM response:', error);
    throw new Error(`Failed to parse analysis response: ${error.message}`);
  }
}

/**
 * Main function to analyze documents using LLM
 * Tries multiple models in order of preference, with smart token management
 */
export async function analyzeDocumentsWithLLM(
  documents: DocumentPair
): Promise<LLMComparisonResponse> {
  const modelsToTry = getModelsToTry();
  let lastError: Error | null = null;

  // Try each model until one works
  for (const modelConfig of modelsToTry) {
    try {
      console.log(`[LLM] Attempting analysis with model: ${modelConfig.name} (max tokens: ${modelConfig.maxTokens})`);
      
      // Build prompt with appropriate token budget for this model
      const prompt = buildAnalysisPrompt(documents, modelConfig.maxTokens);
      
      // Estimate total tokens to send
      const estimatedTokens = estimateTokens(SYSTEM_PROMPT) + estimateTokens(prompt);
      console.log(`[LLM] Estimated request tokens: ${estimatedTokens}`);
      
      // Calculate max response tokens (leave room for response)
      const maxResponseTokens = Math.min(4096, Math.floor(modelConfig.maxTokens * 0.3));
      
      const completion = await openai.chat.completions.create({
        model: modelConfig.name,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        temperature: 0,           // Deterministic output - same input = same output
        seed: 42,                 // Fixed seed for reproducibility
        max_tokens: maxResponseTokens,
        response_format: { type: 'json_object' },
      });

      const responseContent = completion.choices[0]?.message?.content;
      
      if (!responseContent) {
        throw new Error('No response received from LLM');
      }

      console.log(`[LLM] Successfully received response from ${modelConfig.name}`);
      console.log(`[LLM] Response tokens used: ${completion.usage?.completion_tokens || 'unknown'}`);
      
      return parseLLMResponse(responseContent);
      
    } catch (error: any) {
      console.error(`[LLM] Model ${modelConfig.name} failed:`, error.message);
      lastError = error;
      
      // Don't try other models for these errors
      if (error.code === 'invalid_api_key') {
        throw new Error('Invalid OpenAI API key. Please check your OPENAI_API_KEY environment variable.');
      }
      if (error.code === 'insufficient_quota') {
        throw new Error('OpenAI API quota exceeded. Please check your billing status.');
      }
      
      // Continue to next model for model-not-found errors
      if (error.code === 'model_not_found' || error.status === 404) {
        console.log(`[LLM] Model ${modelConfig.name} not available, trying next...`);
        continue;
      }
      
      // For context length errors, try next model (it might have larger context)
      if (error.message?.includes('context length') || error.message?.includes('maximum')) {
        console.log(`[LLM] Model ${modelConfig.name} context too small, trying next...`);
        continue;
      }
      
      // For other errors, also try next model
      continue;
    }
  }
  
  // All models failed
  throw new Error(`LLM analysis failed with all models. Last error: ${lastError?.message}`);
}

/**
 * Fallback analysis when LLM is not available
 * Uses keyword-based scoring
 */
export function performFallbackAnalysis(documents: DocumentPair): LLMComparisonResponse {
  const proposalText = documents.proposal.text.toLowerCase();
  const rfpText = documents.rfp.text.toLowerCase();

  const criteriaAnalysis: LLMAnalysisResult[] = EVALUATION_CRITERIA.map(criterion => {
    let score = 0;
    const evidence: string[] = [];
    const gaps: string[] = [];
    const recommendations: string[] = [];
    const redFlagsTriggered: string[] = [];

    // Check each checklist item
    for (const item of criterion.checklistItems) {
      let itemScore = 0;
      
      for (const keyword of item.keywords) {
        const keywordLower = keyword.toLowerCase();
        
        // Check if keyword is in RFP (is it a requirement?)
        const inRfp = rfpText.includes(keywordLower);
        // Check if keyword is in proposal
        const inProposal = proposalText.includes(keywordLower);

        if (inRfp && inProposal) {
          itemScore += 25;
          evidence.push(`Proposal addresses "${keyword}" mentioned in RFP`);
        } else if (inRfp && !inProposal) {
          if (item.type === 'must_have') {
            gaps.push(`RFP requires "${keyword}" but not found in proposal`);
            recommendations.push(`Add coverage for "${keyword}" requirement`);
          } else if (item.type === 'red_flag') {
            redFlagsTriggered.push(`Potential issue: "${keyword}" found in RFP but not addressed`);
          }
        } else if (inProposal) {
          itemScore += 10;
        }
      }

      // Weight must_have items higher
      const weight = item.type === 'must_have' ? 1.5 : 1.0;
      score += Math.min(itemScore, 100) * weight / criterion.checklistItems.length;
    }

    score = Math.min(Math.round(score), 100);

    if (score < 50) {
      recommendations.push(`Strengthen ${criterion.name} section with more detailed coverage`);
    }

    return {
      criterionId: criterion.id,
      score,
      evidence: evidence.slice(0, 5),
      gaps: gaps.slice(0, 5),
      recommendations: recommendations.slice(0, 3),
      reasoning: `Keyword-based analysis found ${evidence.length} matches and ${gaps.length} gaps`,
      redFlagsTriggered: redFlagsTriggered.slice(0, 3),
    };
  });

  return {
    criteriaAnalysis,
    overallAnalysis: {
      strengths: ['Analysis performed using keyword matching - use LLM for detailed analysis'],
      weaknesses: ['Limited semantic understanding without LLM analysis'],
      criticalGaps: [],
      riskAreas: ['Full compliance assessment requires LLM analysis'],
    },
    complianceCheck: {
      passFailStatus: 'conditional',
      mandatoryRequirementsMet: true,
      disqualificationRisks: ['Full compliance check requires LLM analysis'],
    },
    saudiSpecificFindings: {
      ncaCompliance: 'Requires LLM analysis for accurate assessment',
      pdplCompliance: 'Requires LLM analysis for accurate assessment',
      dataResidency: 'Requires LLM analysis for accurate assessment',
      visionAlignment: 'Requires LLM analysis for accurate assessment',
      arabicSupport: 'Requires LLM analysis for accurate assessment',
      localPresence: 'Requires LLM analysis for accurate assessment',
    },
    executiveSummary: 'This analysis was performed using keyword matching due to unavailability of LLM. For a comprehensive evaluation with semantic understanding, compliance checking, and regulatory assessment, please configure the OpenAI API key.',
  };
}

/**
 * Check if LLM is available
 */
export function isLLMAvailable(): boolean {
  return !!process.env.OPENAI_API_KEY;
}
