/**
 * Score Ring Component - SAMI-AEC Light Theme
 * Animated circular progress indicator for overall score
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export default function ScoreRing({
  score,
  size = 200,
  strokeWidth = 12,
  label = 'Overall Score',
}: ScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 300);
    return () => clearTimeout(timer);
  }, [score]);

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#1a3a5c'; // Navy - Optimized
    if (score >= 70) return '#4a8c2a'; // Green - Established
    if (score >= 55) return '#d97706'; // Amber - Developing
    if (score >= 40) return '#ea580c'; // Orange - Initial
    return '#dc2626'; // Red - Non-compliant
  };

  const getMaturityLabel = (score: number) => {
    if (score >= 85) return 'Optimized';
    if (score >= 70) return 'Established';
    if (score >= 55) return 'Developing';
    if (score >= 40) return 'Initial';
    return 'Non-Compliant';
  };

  const color = getScoreColor(score);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background ring */}
        <svg className="absolute" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e0e8e0"
            strokeWidth={strokeWidth}
            fill="none"
          />
        </svg>

        {/* Animated progress ring */}
        <svg
          className="absolute transform -rotate-90"
          width={size}
          height={size}
        >
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            style={{
              filter: `drop-shadow(0 2px 4px ${color}40)`,
            }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-5xl font-bold"
            style={{ color }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {animatedScore}%
          </motion.span>
          <motion.span
            className="text-sm text-[#5a6a7a] mt-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            {label}
          </motion.span>
        </div>
      </div>

      {/* Maturity badge */}
      <motion.div
        className="mt-4 px-4 py-2 rounded-full font-semibold text-sm"
        style={{
          backgroundColor: `${color}15`,
          color: color,
          border: `1px solid ${color}40`,
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        {getMaturityLabel(score)} Maturity
      </motion.div>
    </div>
  );
}
