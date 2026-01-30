/**
 * Main Page - RFP Evaluator
 * Upload and analyze RFP/Technical Proposal documents
 * SAMI-AEC Light Theme
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FileUpload from '@/components/FileUpload';
import ScoreRing from '@/components/ScoreRing';
import CategoryCard from '@/components/CategoryCard';
import RiskFlags from '@/components/RiskFlags';
import Recommendations from '@/components/Recommendations';
import ComplianceGaps from '@/components/ComplianceGaps';
import ExecutiveSummary from '@/components/ExecutiveSummary';

interface EvaluationData {
  evaluation: {
    overallScore: number;
    maturityLevel: string;
    categoryScores: any[];
    complianceGaps: any[];
    riskFlags: any[];
    recommendations: any[];
    disqualificationRisks?: any[];
    executiveSummary: string;
    evaluatedAt: string;
  };
  metadata: {
    rfpFile: string;
    proposalFile: string;
    rfpWordCount: number;
    proposalWordCount: number;
    analysisMethod: 'llm' | 'fallback';
    processingTime: number;
  };
}

export default function Home() {
  const [rfpFile, setRfpFile] = useState<File | null>(null);
  const [proposalFile, setProposalFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'gaps' | 'risks' | 'recommendations'>('overview');

  const handleAnalyze = useCallback(async () => {
    if (!rfpFile || !proposalFile) {
      setError('Please upload both RFP and Technical Proposal documents.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    const formData = new FormData();
    formData.append('rfp', rfpFile);
    formData.append('proposal', proposalFile);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Analysis failed');
      }

      setResult(data.data);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis');
    } finally {
      setIsAnalyzing(false);
    }
  }, [rfpFile, proposalFile]);

  const handleReset = useCallback(() => {
    setRfpFile(null);
    setProposalFile(null);
    setResult(null);
    setError(null);
    setActiveTab('overview');
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 header-sami">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* SAMI-AEC Logo */}
              <div className="flex items-center gap-4">
                <img 
                  src="/logo.png" 
                  alt="SAMI-AEC" 
                  className="h-10 md:h-12 w-auto object-contain"
                />
              </div>
              
              <div className="hidden md:block border-l border-[#4a8c2a]/30 pl-4 ml-2">
                <h1 className="text-lg font-semibold text-[#1a3a5c]">RFP Evaluator</h1>
                <p className="text-xs text-[#5a6a7a]">Technical Proposal Analysis System</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {result && (
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-lg bg-[#4a8c2a]/10 text-[#4a8c2a] border border-[#4a8c2a]/30 hover:bg-[#4a8c2a]/20 transition-colors text-sm font-medium"
                >
                  New Analysis
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!result ? (
            /* Upload Section */
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto"
            >
              {/* Hero Section */}
              <div className="text-center mb-12">
                <motion.h2
                  className="text-4xl md:text-5xl font-bold mb-4 text-[#1a3a5c] font-display"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Technical Proposal <span className="text-[#4a8c2a]">Evaluator</span>
                </motion.h2>
                <motion.p
                  className="text-lg text-[#5a6a7a] max-w-2xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Comprehensive RFP analysis with intelligent compliance verification, 
                  gap identification, and actionable recommendations.
                </motion.p>
              </div>

              {/* Feature badges */}
              <motion.div
                className="flex flex-wrap justify-center gap-3 mb-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {[
                  { label: 'SOW Compliance', icon: '✓' },
                  { label: 'Technical Analysis', icon: '◉' },
                  { label: 'Risk Assessment', icon: '⚡' },
                  { label: 'Gap Identification', icon: '◎' },
                  { label: 'Recommendations', icon: '→' },
                  { label: 'Scoring Matrix', icon: '▣' },
                ].map((badge, idx) => (
                  <span
                    key={badge.label}
                    className="px-4 py-2 rounded-lg text-sm bg-[#f8faf8] text-[#5a6a7a] border border-[#e0e8e0] flex items-center gap-2 hover:border-[#4a8c2a]/40 hover:bg-[#4a8c2a]/5 transition-colors"
                  >
                    <span className="text-[#4a8c2a]">{badge.icon}</span>
                    {badge.label}
                  </span>
                ))}
              </motion.div>

              {/* Upload Cards */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <FileUpload
                    label="RFP Document"
                    labelAr=""
                    description="Upload the Request for Proposal"
                    file={rfpFile}
                    onFileChange={setRfpFile}
                    accept=".pdf,.docx"
                    icon={
                      <svg className="w-5 h-5 text-[#4a8c2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    }
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <FileUpload
                    label="Technical Proposal"
                    labelAr=""
                    description="Upload the Technical Proposal"
                    file={proposalFile}
                    onFileChange={setProposalFile}
                    accept=".pdf,.docx"
                    icon={
                      <svg className="w-5 h-5 text-[#4a8c2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    }
                  />
                </motion.div>
              </div>

              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{error}</span>
                  </div>
                </motion.div>
              )}

              {/* Analyze Button */}
              <motion.div
                className="flex justify-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <button
                  onClick={handleAnalyze}
                  disabled={!rfpFile || !proposalFile || isAnalyzing}
                  className={`
                    relative px-8 py-4 rounded-xl font-semibold text-lg
                    transition-all duration-300 transform
                    ${rfpFile && proposalFile && !isAnalyzing
                      ? 'bg-gradient-to-r from-[#4a8c2a] to-[#3d7623] text-white hover:from-[#5fa03a] hover:to-[#4a8c2a] hover:scale-105 shadow-lg shadow-[#4a8c2a]/25'
                      : 'bg-[#e0e8e0] text-[#8a9aa8] cursor-not-allowed'
                    }
                  `}
                >
                  {isAnalyzing ? (
                    <span className="flex items-center gap-3">
                      <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Analyzing Documents...
                    </span>
                  ) : (
                    <span className="flex items-center gap-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      Analyze Proposal
                    </span>
                  )}
                </button>
              </motion.div>

              {/* Info Cards */}
              <motion.div
                className="grid md:grid-cols-3 gap-6 mt-16"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                {[
                  {
                    title: 'Compliance Check',
                    description: 'Verify all mandatory requirements, special conditions, and contract terms are addressed.',
                    icon: (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    ),
                  },
                  {
                    title: 'Gap Analysis',
                    description: 'Identify missing requirements with specific section and page references.',
                    icon: (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    ),
                  },
                  {
                    title: 'Actionable Insights',
                    description: 'Get prioritized recommendations to strengthen your proposal before submission.',
                    icon: (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    ),
                  },
                ].map((card, idx) => (
                  <div
                    key={card.title}
                    className="card-sami rounded-xl p-6 transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#4a8c2a]/10 flex items-center justify-center mb-4">
                      <svg className="w-5 h-5 text-[#4a8c2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {card.icon}
                      </svg>
                    </div>
                    <h3 className="text-[#1a3a5c] font-semibold mb-2">{card.title}</h3>
                    <p className="text-sm text-[#5a6a7a]">{card.description}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          ) : (
            /* Results Section */
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Score Overview */}
              <div className="grid lg:grid-cols-3 gap-8 mb-12">
                {/* Score Ring */}
                <motion.div
                  className="lg:col-span-1 card-sami rounded-2xl p-8 flex flex-col items-center justify-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <ScoreRing score={result.evaluation.overallScore} />
                  
                  {/* Quick stats */}
                  <div className="grid grid-cols-3 gap-4 mt-8 w-full">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-500">{result.evaluation.complianceGaps.filter(g => g.severity === 'critical').length}</p>
                      <p className="text-xs text-[#5a6a7a]">Critical</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-amber-500">{result.evaluation.riskFlags.length}</p>
                      <p className="text-xs text-[#5a6a7a]">Risks</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-[#4a8c2a]">{result.evaluation.recommendations.length}</p>
                      <p className="text-xs text-[#5a6a7a]">Actions</p>
                    </div>
                  </div>
                </motion.div>

                {/* Executive Summary */}
                <div className="lg:col-span-2">
                  <ExecutiveSummary
                    summary={result.evaluation.executiveSummary}
                    analysisMethod={result.metadata.analysisMethod}
                    processingTime={result.metadata.processingTime}
                    rfpFile={result.metadata.rfpFile}
                    proposalFile={result.metadata.proposalFile}
                  />
                </div>
              </div>

              {/* Disqualification Risks Alert */}
              {result.evaluation.disqualificationRisks && result.evaluation.disqualificationRisks.length > 0 && (
                <motion.div
                  className="mb-8 p-6 rounded-xl bg-red-50 border border-red-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-red-100">
                      <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-red-600 mb-2">⚠️ Disqualification Risks Identified</h3>
                      <p className="text-[#5a6a7a] text-sm mb-4">The following issues may result in proposal disqualification or rejection:</p>
                      <ul className="space-y-2">
                        {result.evaluation.disqualificationRisks.map((risk: any, idx: number) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                              risk.severity === 'disqualifying' ? 'bg-red-500 text-white' : 
                              risk.severity === 'high_risk' ? 'bg-orange-500 text-white' : 'bg-yellow-500 text-black'
                            }`}>
                              {risk.severity === 'disqualifying' ? 'DISQUALIFYING' : risk.severity === 'high_risk' ? 'HIGH RISK' : 'MEDIUM'}
                            </span>
                            <span className="text-[#1a3a5c]">{risk.description}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab Navigation */}
              <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
                {[
                  { id: 'overview', label: 'Category Scores', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
                  { id: 'gaps', label: 'Compliance Gaps', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
                  { id: 'risks', label: 'Risk Flags', icon: 'M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016zM12 9v2m0 4h.01' },
                  { id: 'recommendations', label: 'Recommendations', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all whitespace-nowrap
                      ${activeTab === tab.id
                        ? 'bg-gradient-to-r from-[#4a8c2a] to-[#3d7623] text-white shadow-lg shadow-[#4a8c2a]/25'
                        : 'bg-[#f8faf8] text-[#5a6a7a] hover:bg-[#4a8c2a]/10 hover:text-[#1a3a5c] border border-[#e0e8e0]'
                      }
                    `}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                    </svg>
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                {activeTab === 'overview' && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="grid md:grid-cols-2 gap-6"
                  >
                    {result.evaluation.categoryScores.map((category, idx) => (
                      <CategoryCard
                        key={category.category}
                        category={category.category}
                        categoryName={category.categoryName}
                        score={category.score}
                        weight={category.weight}
                        criteria={category.criteria}
                      />
                    ))}
                  </motion.div>
                )}

                {activeTab === 'gaps' && (
                  <motion.div
                    key="gaps"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <ComplianceGaps gaps={result.evaluation.complianceGaps} />
                  </motion.div>
                )}

                {activeTab === 'risks' && (
                  <motion.div
                    key="risks"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <RiskFlags risks={result.evaluation.riskFlags} />
                  </motion.div>
                )}

                {activeTab === 'recommendations' && (
                  <motion.div
                    key="recommendations"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <Recommendations recommendations={result.evaluation.recommendations} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#e0e8e0] mt-20 bg-[#f8faf8]">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img 
                src="/logo.png" 
                alt="SAMI-AEC" 
                className="h-6 w-auto object-contain"
              />
              <span className="text-sm text-[#5a6a7a]">• RFP Evaluator</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-[#5a6a7a]">
              <span>Technical Proposal Analysis System</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[#e0e8e0] text-center">
            <p className="text-xs text-[#5a6a7a]">
              © {new Date().getFullYear()} Advanced Electronics Company. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
