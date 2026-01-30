/**
 * Risk Flags Component - SAMI-AEC Light Theme
 * Displays identified risks and red flags
 */

import React from 'react';
import { motion } from 'framer-motion';

interface Risk {
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  mitigation: string;
}

interface RiskFlagsProps {
  risks: Risk[];
}

const severityConfig = {
  critical: {
    label: 'Critical',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-600',
    badgeColor: 'bg-red-500',
  },
  high: {
    label: 'High',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    textColor: 'text-orange-600',
    badgeColor: 'bg-orange-500',
  },
  medium: {
    label: 'Medium',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-600',
    badgeColor: 'bg-amber-500',
  },
  low: {
    label: 'Low',
    bgColor: 'bg-[#f8faf8]',
    borderColor: 'border-[#e0e8e0]',
    textColor: 'text-[#4a8c2a]',
    badgeColor: 'bg-[#4a8c2a]',
  },
};

const defaultConfig = severityConfig.medium;

export default function RiskFlags({ risks }: RiskFlagsProps) {
  const sortedRisks = [...risks].sort((a, b) => {
    const order: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return (order[a.severity] ?? 2) - (order[b.severity] ?? 2);
  });

  if (risks.length === 0) {
    return (
      <motion.div
        className="card-sami rounded-xl p-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="w-16 h-16 mx-auto rounded-full bg-[#4a8c2a]/10 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-[#4a8c2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-[#1a3a5c] mb-2">No Risk Flags Identified</h3>
        <p className="text-[#5a6a7a]">Your proposal does not appear to have any major risk concerns.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {sortedRisks.map((risk, idx) => {
        const config = severityConfig[risk.severity as keyof typeof severityConfig] || defaultConfig;
        return (
          <motion.div
            key={idx}
            className={`card-sami rounded-xl overflow-hidden`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <div className={`${config.bgColor} p-4 border-b ${config.borderColor}`}>
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${config.badgeColor}`} />
                <span className={`text-sm font-medium ${config.textColor}`}>
                  {config.label} Risk
                </span>
                <span className="text-[#5a6a7a] text-sm">• {risk.category}</span>
              </div>
              <h4 className="text-[#1a3a5c] font-semibold mt-2">{risk.title}</h4>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <p className="text-xs text-[#5a6a7a] uppercase tracking-wide mb-1">Description</p>
                <p className="text-[#5a6a7a] text-sm">{risk.description}</p>
              </div>

              <div className="pt-3 border-t border-[#e0e8e0]">
                <p className="text-xs text-[#4a8c2a] uppercase tracking-wide mb-1">Mitigation Strategy</p>
                <p className="text-[#1a3a5c] text-sm">{risk.mitigation}</p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
