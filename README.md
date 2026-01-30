# RFP Evaluator KSA

A comprehensive web application for evaluating Technical Proposals against Requests for Proposal (RFPs) with Saudi Arabia-specific compliance checks.

![RFP Evaluator Screenshot](./docs/screenshot.png)

## 🎯 Features

- **Document Upload**: Support for PDF and DOCX files
- **AI-Powered Analysis**: Uses GPT-4 for semantic comparison and compliance reasoning
- **Saudi-Specific Compliance Checks**:
  - NCA (National Cybersecurity Authority) compliance
  - PDPL/SDAIA (Personal Data Protection Law) requirements
  - Vision 2030 alignment assessment
  - Data residency and sovereignty verification
  - CITC/CST cloud regulations
  - Arabic language and localization support
  - Saudization and local presence requirements
  - Government procurement norms

## 📊 Evaluation Categories

| Category | Weight | Description |
|----------|--------|-------------|
| Regulatory Compliance | 18% | NCA, PDPL, CITC, Vision 2030, Government norms |
| Security & Data | 28% | Data residency, sovereignty, cybersecurity controls |
| Technical Architecture | 20% | Solution design, technology stack, integration |
| Functional Requirements | 12% | Scope coverage, gap analysis, implementation approach |
| Localization | 8% | Arabic UI, documentation, cultural adaptation |
| Operations & Delivery | 14% | Project delivery, support, Saudization |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key (for LLM-based analysis)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/rfp-evaluator-ksa.git
cd rfp-evaluator-ksa

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your OpenAI API key

# Run development server
npm run dev
```

### Environment Variables

Create a `.env.local` file with the following:

```env
# Required: OpenAI API Key for LLM-based analysis
OPENAI_API_KEY=your_openai_api_key_here

# Optional: Model to use (defaults to gpt-4-turbo-preview)
OPENAI_MODEL=gpt-4-turbo-preview

# Optional: Maximum file size in MB (default: 20)
MAX_FILE_SIZE_MB=20
```

## 📖 Usage

1. **Upload Documents**
   - Upload the RFP document (PDF or DOCX)
   - Upload the Technical Proposal (PDF or DOCX)

2. **Analyze**
   - Click "Analyze Proposal" to start the evaluation
   - Wait for the AI to process both documents

3. **Review Results**
   - Overall maturity score (0-100%)
   - Category-wise breakdown
   - Compliance gaps with regulatory impact
   - Risk flags with mitigation recommendations
   - Prioritized action items

## 📋 Scoring Methodology

### Maturity Levels

| Level | Score Range | Description |
|-------|-------------|-------------|
| Optimized | 85-100% | Exceeds expectations, best-in-class compliance |
| Established | 70-84% | Comprehensive coverage with minor gaps |
| Developing | 55-69% | Most requirements covered, improvements needed |
| Initial | 40-54% | Basic coverage with significant gaps |
| Non-Compliant | 0-39% | Does not meet minimum requirements |

### Compliance Levels

- **Fully Addressed (80-100%)**: Requirement comprehensively covered with evidence
- **Partially Addressed (40-79%)**: Requirement mentioned but incomplete or unclear
- **Not Addressed (0-39%)**: Requirement not covered or severely inadequate

### Severity Ratings

- **Critical**: Regulatory/security non-compliance with severe impact
- **Major**: Significant gaps affecting compliance or capability
- **Minor**: Improvements needed but not blocking

## 🔒 Saudi Arabia Compliance Framework

### NCA (National Cybersecurity Authority)

The evaluator checks for:
- Essential Cybersecurity Controls (ECC) compliance
- Critical Systems Cybersecurity Controls (CSCC)
- Security certification and audit requirements

### PDPL (Personal Data Protection Law)

Assessment includes:
- Data processing consent mechanisms
- Cross-border data transfer controls
- Data subject rights implementation
- Privacy impact assessment

### Data Residency

Verification of:
- Primary data center location in KSA
- Disaster recovery site location
- Encryption key management location
- Data sovereignty controls

### Vision 2030

Alignment assessment with:
- Digital transformation initiatives
- National transformation programs
- Economic diversification goals

## 🏗️ Architecture

```
src/
├── components/          # React components
│   ├── FileUpload.tsx
│   ├── ScoreRing.tsx
│   ├── CategoryCard.tsx
│   ├── RiskFlags.tsx
│   ├── Recommendations.tsx
│   ├── ComplianceGaps.tsx
│   └── ExecutiveSummary.tsx
├── lib/                 # Core business logic
│   ├── documentParser.ts
│   ├── evaluationCriteria.ts
│   ├── evaluationEngine.ts
│   └── llmAnalyzer.ts
├── pages/               # Next.js pages & API routes
│   ├── api/
│   │   ├── analyze.ts
│   │   └── health.ts
│   ├── _app.tsx
│   ├── _document.tsx
│   └── index.tsx
├── styles/
│   └── globals.css
└── types/
    └── index.ts
```

## 📤 API Reference

### POST /api/analyze

Analyzes uploaded documents and returns evaluation results.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `rfp`: RFP document file (PDF/DOCX)
  - `proposal`: Technical Proposal file (PDF/DOCX)

**Response:**
```json
{
  "success": true,
  "data": {
    "evaluation": {
      "overallScore": 67,
      "maturityLevel": "developing",
      "categoryScores": [...],
      "complianceGaps": [...],
      "riskFlags": [...],
      "recommendations": [...],
      "executiveSummary": "..."
    },
    "metadata": {
      "rfpFile": "RFP.pdf",
      "proposalFile": "Proposal.docx",
      "analysisMethod": "llm",
      "processingTime": 45230
    }
  }
}
```

### GET /api/health

Returns system health status.

**Response:**
```json
{
  "status": "healthy",
  "services": {
    "api": true,
    "llm": true,
    "documentParser": true
  }
}
```

## 🔧 Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
npm start
```

### Deploying to HostGator

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

**Quick Summary:**
1. Ensure you have HostGator VPS, Dedicated, or Cloud hosting (Shared hosting doesn't support Node.js)
2. SSH into your server and install Node.js 18+ and PM2
3. Upload your application files
4. Configure `.env.local` with your OpenAI API key
5. Run `./deploy.sh` or manually: `npm ci`, `npm run build`, `pm2 start ecosystem.config.js`
6. Configure Nginx/Apache reverse proxy to point to `http://localhost:3000`
7. Set up SSL certificate with Let's Encrypt

See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) for a step-by-step checklist.

### Linting

```bash
npm run lint
```

## 📝 Example Output

See `example-output.json` for a complete example of the analysis results structure.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Saudi Arabia regulatory authorities (NCA, SDAIA, CITC)
- OpenAI for GPT-4 API
- Next.js team for the excellent framework

## ⚠️ Disclaimer

This tool is designed to assist in RFP evaluation and should not be considered a substitute for professional legal, regulatory, or compliance advice. Always consult with qualified professionals for official compliance assessments.

---

Built with ❤️ for the Kingdom of Saudi Arabia 🇸🇦
