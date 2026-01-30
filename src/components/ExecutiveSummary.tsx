/**
 * Executive Summary Component - SAMI-AEC Light Theme
 * Displays analysis summary and metadata
 */

import React from 'react';
import { motion } from 'framer-motion';

interface ExecutiveSummaryProps {
  summary: string;
  analysisMethod: 'llm' | 'fallback';
  processingTime: number;
  rfpFile: string;
  proposalFile: string;
}

export default function ExecutiveSummary({
  summary,
  analysisMethod,
  processingTime,
  rfpFile,
  proposalFile,
}: ExecutiveSummaryProps) {
  return (
    <motion.div
      className="card-sami rounded-2xl p-6 h-full"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-[#1a3a5c]">Executive Summary</h3>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            analysisMethod === 'llm' 
              ? 'bg-[#4a8c2a]/10 text-[#4a8c2a] border border-[#4a8c2a]/30' 
              : 'bg-amber-50 text-amber-600 border border-amber-200'
          }`}>
            {analysisMethod === 'llm' ? 'AI Analysis' : 'Keyword Analysis'}
          </span>
        </div>
      </div>

      <div className="prose prose-sm max-w-none mb-6">
        <p className="text-[#5a6a7a] leading-relaxed whitespace-pre-wrap">{summary}</p>
      </div>

      {/* Analysis metadata */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#e0e8e0]">
        <div>
          <p className="text-xs text-[#5a6a7a] mb-1">RFP Document</p>
          <p className="text-sm font-medium text-[#1a3a5c] truncate">{rfpFile}</p>
        </div>
        <div>
          <p className="text-xs text-[#5a6a7a] mb-1">Technical Proposal</p>
          <p className="text-sm font-medium text-[#1a3a5c] truncate">{proposalFile}</p>
        </div>
        <div>
          <p className="text-xs text-[#5a6a7a] mb-1">Processing Time</p>
          <p className="text-sm font-medium text-[#1a3a5c]">{(processingTime / 1000).toFixed(1)}s</p>
        </div>
        <div>
          <p className="text-xs text-[#5a6a7a] mb-1">Analysis Method</p>
          <p className="text-sm font-medium text-[#1a3a5c] capitalize">{analysisMethod === 'llm' ? 'AI-Powered' : 'Keyword-Based'}</p>
        </div>
      </div>

      {analysisMethod === 'fallback' && (
        <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
          <p className="text-xs text-amber-700">
            <strong>Note:</strong> This analysis was performed using keyword matching due to unavailability of LLM. 
            For a comprehensive evaluation with semantic understanding and regulatory compliance assessment, 
            please configure the OpenAI API key.
          </p>
        </div>
      )}
    </motion.div>
  );
}
