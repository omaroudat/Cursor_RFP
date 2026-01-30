/**
 * Custom App Component
 * Global layout and providers
 */

import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>SAMI-AEC RFP Evaluator - Technical Proposal Analysis</title>
        <meta name="description" content="Advanced Electronics Company - AI-powered RFP analysis with comprehensive compliance checks, gap identification, and actionable recommendations." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
