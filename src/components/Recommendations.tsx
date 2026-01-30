/**
 * Recommendations Component - SAMI-AEC Light Theme
 * Displays actionable recommendations for proposal improvement
 */

import React from 'react';
import { motion } from 'framer-motion';

interface Recommendation {
  category: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
}

interface RecommendationsProps {
  recommendations: Recommendation[];
}

const priorityConfig = {
  critical: {
    label: 'Critical',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-600',
    badgeColor: 'bg-red-500 text-white',
  },
  high: {
    label: 'High',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    textColor: 'text-orange-600',
    badgeColor: 'bg-orange-500 text-white',
  },
  medium: {
    label: 'Medium',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-600',
    badgeColor: 'bg-amber-500 text-white',
  },
  low: {
    label: 'Low',
    bgColor: 'bg-[#f8faf8]',
    borderColor: 'border-[#e0e8e0]',
    textColor: 'text-[#4a8c2a]',
    badgeColor: 'bg-[#4a8c2a] text-white',
  },
};

const effortLabels = {
  low: { label: 'Low Effort', color: 'text-[#4a8c2a] bg-[#4a8c2a]/10' },
  medium: { label: 'Medium Effort', color: 'text-amber-600 bg-amber-50' },
  high: { label: 'High Effort', color: 'text-red-500 bg-red-50' },
};

const defaultPriorityConfig = priorityConfig.medium;
const defaultEffortConfig = effortLabels.medium;

export default function Recommendations({ recommendations }: RecommendationsProps) {
  const sortedRecommendations = [...recommendations].sort((a, b) => {
    const order: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return (order[a.priority] ?? 2) - (order[b.priority] ?? 2);
  });

  if (recommendations.length === 0) {
    return (
      <motion.div
        className="card-sami rounded-xl p-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="w-16 h-16 mx-auto rounded-full bg-[#4a8c2a]/10 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-[#4a8c2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-[#1a3a5c] mb-2">No Recommendations</h3>
        <p className="text-[#5a6a7a]">Your proposal is well-aligned with the RFP requirements.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {Object.entries(priorityConfig).map(([priority, config]) => {
          const count = recommendations.filter(r => r.priority === priority).length;
          return (
            <motion.div
              key={priority}
              className={`${config.bgColor} rounded-xl p-4 border ${config.borderColor}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center justify-between">
                <span className={`${config.badgeColor} px-2 py-1 rounded text-xs font-medium`}>
                  {config.label}
                </span>
                <span className={`text-2xl font-bold ${config.textColor}`}>{count}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recommendations List */}
      {sortedRecommendations.map((rec, idx) => {
        const config = priorityConfig[rec.priority as keyof typeof priorityConfig] || defaultPriorityConfig;
        const effort = effortLabels[rec.effort as keyof typeof effortLabels] || defaultEffortConfig;
        
        return (
          <motion.div
            key={idx}
            className="card-sami rounded-xl overflow-hidden"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <div className={`${config.bgColor} p-4 border-b ${config.borderColor}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`${config.badgeColor} px-2 py-1 rounded text-xs font-medium`}>
                    {config.label} Priority
                  </span>
                  <span className="text-[#5a6a7a] text-sm">{rec.category}</span>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${effort.color}`}>
                  {effort.label}
                </span>
              </div>
              <h4 className="text-[#1a3a5c] font-semibold mt-2">{rec.title}</h4>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <p className="text-xs text-[#5a6a7a] uppercase tracking-wide mb-1">Description</p>
                <p className="text-[#5a6a7a] text-sm">{rec.description}</p>
              </div>

              <div className="pt-3 border-t border-[#e0e8e0]">
                <p className="text-xs text-[#4a8c2a] uppercase tracking-wide mb-1">Expected Impact</p>
                <p className="text-[#1a3a5c] text-sm">{rec.impact}</p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
