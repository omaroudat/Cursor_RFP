/**
 * API Route: /api/health
 * Health check endpoint
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { isLLMAvailable } from '@/lib/llmAnalyzer';

interface HealthResponse {
  status: 'healthy' | 'degraded';
  timestamp: string;
  services: {
    api: boolean;
    llm: boolean;
    documentParser: boolean;
  };
  version: string;
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<HealthResponse>
) {
  const llmAvailable = isLLMAvailable();
  
  res.status(200).json({
    status: llmAvailable ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    services: {
      api: true,
      llm: llmAvailable,
      documentParser: true,
    },
    version: '1.0.0',
  });
}
