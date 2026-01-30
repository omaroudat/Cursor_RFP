/**
 * API Route: /api/analyze
 * Handles document upload and RFP evaluation
 */

import { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import { parseDocument, validateFile, ParsedDocument } from '@/lib/documentParser';
import { evaluateProposal, DocumentPair } from '@/lib/evaluationEngine';
import { analyzeDocumentsWithLLM, performFallbackAnalysis, isLLMAvailable } from '@/lib/llmAnalyzer';
import { EvaluationResult } from '@/lib/evaluationCriteria';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface AnalysisResponse {
  success: boolean;
  data?: {
    evaluation: EvaluationResult;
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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AnalysisResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const startTime = Date.now();

  try {
    // Parse multipart form data
    const { files } = await parseFormData(req);

    // Validate files - handle both array and single file cases
    const rfpFileRaw = files.rfp;
    const proposalFileRaw = files.proposal;
    
    const rfpFile = Array.isArray(rfpFileRaw) ? rfpFileRaw[0] : rfpFileRaw;
    const proposalFile = Array.isArray(proposalFileRaw) ? proposalFileRaw[0] : proposalFileRaw;

    if (!rfpFile) {
      return res.status(400).json({ success: false, error: 'RFP document is required' });
    }

    if (!proposalFile) {
      return res.status(400).json({ success: false, error: 'Technical Proposal document is required' });
    }

    // Validate file types and sizes
    const maxSizeMB = parseInt(process.env.MAX_FILE_SIZE_MB || '20', 10);
    
    const rfpValidation = validateFile(rfpFile.originalFilename || '', rfpFile.size, maxSizeMB);
    if (rfpValidation) {
      return res.status(400).json({ success: false, error: `RFP: ${rfpValidation.message}` });
    }

    const proposalValidation = validateFile(proposalFile.originalFilename || '', proposalFile.size, maxSizeMB);
    if (proposalValidation) {
      return res.status(400).json({ success: false, error: `Proposal: ${proposalValidation.message}` });
    }

    // Read and parse documents
    const rfpBuffer = fs.readFileSync(rfpFile.filepath);
    const proposalBuffer = fs.readFileSync(proposalFile.filepath);

    let rfpParsed: ParsedDocument;
    let proposalParsed: ParsedDocument;

    try {
      rfpParsed = await parseDocument(rfpBuffer, rfpFile.originalFilename || 'rfp');
    } catch (error: any) {
      return res.status(400).json({ 
        success: false, 
        error: `Failed to parse RFP: ${error.message}` 
      });
    }

    try {
      proposalParsed = await parseDocument(proposalBuffer, proposalFile.originalFilename || 'proposal');
    } catch (error: any) {
      return res.status(400).json({ 
        success: false, 
        error: `Failed to parse Proposal: ${error.message}` 
      });
    }

    // Prepare document pair for analysis
    const documentPair: DocumentPair = {
      rfp: {
        text: rfpParsed.text,
        fileName: rfpParsed.metadata.fileName,
      },
      proposal: {
        text: proposalParsed.text,
        fileName: proposalParsed.metadata.fileName,
      },
    };

    // Perform analysis
    let llmAnalysis;
    let analysisMethod: 'llm' | 'fallback';
    let llmError: string | null = null;

    if (isLLMAvailable()) {
      try {
        console.log('[API] Starting LLM analysis...');
        llmAnalysis = await analyzeDocumentsWithLLM(documentPair);
        analysisMethod = 'llm';
        console.log('[API] LLM analysis completed successfully');
      } catch (error: any) {
        llmError = error.message;
        console.error('[API] LLM analysis failed:', error.message);
        console.error('[API] Full error:', error);
        
        // Create fallback with error info
        llmAnalysis = performFallbackAnalysis(documentPair);
        llmAnalysis.executiveSummary = `LLM Analysis Failed: ${error.message}\n\n` + 
          'Fallback keyword-based analysis was performed instead. ' +
          'Please check your OpenAI API key and billing status.\n\n' +
          'Common issues:\n' +
          '- API key may not have access to GPT-4 models\n' +
          '- Insufficient API credits/quota\n' +
          '- Rate limiting\n\n' +
          'Try setting OPENAI_MODEL=gpt-3.5-turbo in your .env.local file.';
        analysisMethod = 'fallback';
      }
    } else {
      console.log('[API] No API key configured, using fallback analysis');
      llmAnalysis = performFallbackAnalysis(documentPair);
      analysisMethod = 'fallback';
    }

    // Generate evaluation results
    const evaluation = await evaluateProposal(documentPair, llmAnalysis);

    // Cleanup temp files
    fs.unlinkSync(rfpFile.filepath);
    fs.unlinkSync(proposalFile.filepath);

    const processingTime = Date.now() - startTime;

    return res.status(200).json({
      success: true,
      data: {
        evaluation,
        metadata: {
          rfpFile: rfpParsed.metadata.fileName,
          proposalFile: proposalParsed.metadata.fileName,
          rfpWordCount: rfpParsed.metadata.wordCount,
          proposalWordCount: proposalParsed.metadata.wordCount,
          analysisMethod,
          processingTime,
        },
      },
    });

  } catch (error: any) {
    console.error('Analysis error:', error);
    return res.status(500).json({ 
      success: false, 
      error: error.message || 'An unexpected error occurred during analysis' 
    });
  }
}

/**
 * Parse multipart form data
 */
function parseFormData(req: NextApiRequest): Promise<{ files: formidable.Files }> {
  return new Promise((resolve, reject) => {
    const form = formidable({
      maxFileSize: 50 * 1024 * 1024, // 50MB max
      allowEmptyFiles: false,
    });

    form.parse(req, (err, fields, files) => {
      if (err) {
        reject(err);
        return;
      }
      resolve({ files });
    });
  });
}
