/**
 * Compliance Gaps Component - SAMI-AEC Light Theme
 * Displays identified compliance gaps with severity levels
 */

import React from 'react';
import { motion } from 'framer-motion';

interface Gap {
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  requirement: string;
  description: string;
  impact: string;
  recommendation: string;
}

interface ComplianceGapsProps {
  gaps: Gap[];
}

const severityConfig = {
  critical: {
    label: 'Critical',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-600',
    badgeColor: 'bg-red-500 text-white',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  high: {
    label: 'High',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    textColor: 'text-orange-600',
    badgeColor: 'bg-orange-500 text-white',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  medium: {
    label: 'Medium',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-600',
    badgeColor: 'bg-amber-500 text-white',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  low: {
    label: 'Low',
    bgColor: 'bg-[#f8faf8]',
    borderColor: 'border-[#e0e8e0]',
    textColor: 'text-[#4a8c2a]',
    badgeColor: 'bg-[#4a8c2a] text-white',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
};

const defaultConfig = severityConfig.medium;

export default function ComplianceGaps({ gaps }: ComplianceGapsProps) {
  const sortedGaps = [...gaps].sort((a, b) => {
    const order: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return (order[a.severity] ?? 2) - (order[b.severity] ?? 2);
  });

  const gapCounts = gaps.reduce((acc, gap) => {
    acc[gap.severity] = (acc[gap.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (gaps.length === 0) {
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
        <h3 className="text-xl font-semibold text-[#1a3a5c] mb-2">No Compliance Gaps Found</h3>
        <p className="text-[#5a6a7a]">Your proposal appears to address all identified requirements.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        {Object.entries(severityConfig).map(([severity, config]) => (
          <motion.div
            key={severity}
            className={`${config.bgColor} rounded-xl p-4 border ${config.borderColor}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between">
              <span className={config.textColor}>{config.icon}</span>
              <span className={`text-2xl font-bold ${config.textColor}`}>
                {gapCounts[severity] || 0}
              </span>
            </div>
            <p className={`text-sm mt-2 ${config.textColor}`}>{config.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Gap List */}
      <div className="space-y-4">
        {sortedGaps.map((gap, idx) => {
          const config = severityConfig[gap.severity as keyof typeof severityConfig] || defaultConfig;
          return (
            <motion.div
              key={idx}
              className={`card-sami rounded-xl overflow-hidden`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className={`${config.bgColor} p-4 border-b ${config.borderColor}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className={config.textColor}>{config.icon}</span>
                    <div>
                      <span className={`${config.badgeColor} px-2 py-1 rounded text-xs font-medium`}>
                        {config.label}
                      </span>
                      <span className="text-[#5a6a7a] text-sm ml-2">{gap.category}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <p className="text-xs text-[#5a6a7a] uppercase tracking-wide mb-1">Requirement</p>
                  <p className="text-[#1a3a5c] font-medium">{gap.requirement}</p>
                </div>

                <div>
                  <p className="text-xs text-[#5a6a7a] uppercase tracking-wide mb-1">Description</p>
                  <p className="text-[#5a6a7a] text-sm">{gap.description}</p>
                </div>

                <div>
                  <p className="text-xs text-[#5a6a7a] uppercase tracking-wide mb-1">Impact</p>
                  <p className="text-[#5a6a7a] text-sm">{gap.impact}</p>
                </div>

                <div className="pt-3 border-t border-[#e0e8e0]">
                  <p className="text-xs text-[#4a8c2a] uppercase tracking-wide mb-1">Recommendation</p>
                  <p className="text-[#1a3a5c] text-sm">{gap.recommendation}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
