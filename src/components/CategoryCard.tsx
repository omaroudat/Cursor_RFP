/**
 * Category Card Component - SAMI-AEC Light Theme
 * Displays score and details for each evaluation category
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CategoryCardProps {
  category: string;
  categoryName: string;
  score: number;
  weight: number;
  criteria: {
    criterionId: string;
    level: string;
    score: number;
    evidence: string[];
    gaps: string[];
    recommendations: string[];
  }[];
}

const categoryIcons: Record<string, JSX.Element> = {
  sow_compliance: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
  ),
  evaluation_criteria: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  special_conditions: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  technical_approach: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  staffing: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  risk_management: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  past_performance: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
    </svg>
  ),
  responsiveness: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  value_add: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  ),
  saudi_regulatory: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
    </svg>
  ),
};

export default function CategoryCard({
  category,
  categoryName,
  score,
  weight,
  criteria,
}: CategoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-[#4a8c2a]';
    if (score >= 60) return 'text-[#d97706]';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-[#4a8c2a]';
    if (score >= 60) return 'bg-[#d97706]';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getLevelBadge = (level: string) => {
    const styles: Record<string, string> = {
      fully_addressed: 'bg-[#4a8c2a]/10 text-[#4a8c2a] border-[#4a8c2a]/30',
      partially_addressed: 'bg-amber-50 text-amber-600 border-amber-200',
      not_addressed: 'bg-red-50 text-red-500 border-red-200',
    };
    const labels: Record<string, string> = {
      fully_addressed: 'Fully Addressed',
      partially_addressed: 'Partially Addressed',
      not_addressed: 'Not Addressed',
    };
    const defaultStyle = 'bg-gray-50 text-gray-600 border-gray-200';
    const defaultLabel = level?.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()) || 'Unknown';
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full border ${styles[level] || defaultStyle}`}>
        {labels[level] || defaultLabel}
      </span>
    );
  };

  return (
    <motion.div
      className="card-sami rounded-xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-5 flex items-center justify-between text-left hover:bg-[#f8faf8] transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-[#4a8c2a]/10 flex items-center justify-center text-[#4a8c2a]">
            {categoryIcons[category] || categoryIcons.sow_compliance}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#1a3a5c]">{categoryName}</h3>
            <p className="text-sm text-[#5a6a7a]">Weight: {(weight * 100).toFixed(0)}%</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className={`text-2xl font-bold ${getScoreColor(score)}`}>{score}%</span>
          </div>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            className="text-[#5a6a7a]"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </motion.div>
        </div>
      </button>

      {/* Progress bar */}
      <div className="px-5 pb-5">
        <div className="h-2 bg-[#e0e8e0] rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${getProgressColor(score)} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1, delay: 0.3 }}
          />
        </div>
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-[#e0e8e0]"
          >
            <div className="p-5 space-y-4">
              {criteria.map((criterion, idx) => (
                <div
                  key={criterion.criterionId}
                  className="bg-[#f8faf8] rounded-lg p-4 border border-[#e0e8e0]"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[#1a3a5c] font-medium capitalize">
                      {criterion.criterionId.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase())}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${getScoreColor(criterion.score)}`}>
                        {criterion.score}%
                      </span>
                      {getLevelBadge(criterion.level)}
                    </div>
                  </div>

                  {criterion.evidence.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-[#4a8c2a] uppercase tracking-wide mb-1 font-medium">Evidence</p>
                      <ul className="text-sm text-[#5a6a7a] space-y-1">
                        {criterion.evidence.slice(0, 2).map((e, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#4a8c2a] mt-0.5">✓</span>
                            <span>{e}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {criterion.gaps.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-red-500 uppercase tracking-wide mb-1 font-medium">Gaps</p>
                      <ul className="text-sm text-[#5a6a7a] space-y-1">
                        {criterion.gaps.slice(0, 2).map((g, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-red-500 mt-0.5">✗</span>
                            <span>{g}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {criterion.recommendations.length > 0 && (
                    <div>
                      <p className="text-xs text-amber-600 uppercase tracking-wide mb-1 font-medium">Recommendations</p>
                      <ul className="text-sm text-[#5a6a7a] space-y-1">
                        {criterion.recommendations.slice(0, 2).map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-amber-600 mt-0.5">→</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
