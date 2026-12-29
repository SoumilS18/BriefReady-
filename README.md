# BriefReady

**From Unstructured Client Requests to Structured Project Clarity.**

BriefReady is an AI-powered application designed to transform vague, incomplete, and unstructured client requests into clear, organised, and actionable project briefs.

Whether requirements arrive through copied messages, screenshots, or documents, BriefReady helps freelancers, developers, agencies, and small teams understand exactly what a client expects before starting a project.

**No login or signup required.** Judges and users can open the application and start analyzing requests immediately.

## The Problem

Client requirements are often shared through informal messages, emails, screenshots, and documents. These requests frequently contain vague descriptions, missing details, and unclear expectations.

This can lead to misunderstandings, unnecessary revisions, project delays, and wasted effort.

## Our Solution

BriefReady uses AI to analyse client requests and turn them into structured project briefs.

It identifies what is already clear, highlights what needs clarification, and helps users organise project deliverables before development begins.

## Key Features

- **Multiple Input Methods:** Submit requirements through copied text, uploaded images, and documents (PDF/DOCX).
- **AI Requirement Extraction:** Extract project goals, features, specifications, and deliverables.
- **Ambiguity Detection:** Identify vague statements and unclear expectations.
- **Missing Information Detection:** Highlight important details that have not been provided.
- **Smart Clarification Questions:** Generate relevant questions to resolve uncertainties with clients.
- **Requirement Classification:** Organise information into Confirmed, Unclear, and Missing categories.
- **Structured Brief Generation:** Convert the analysis into an organised project brief.
- **Editable Deliverables Checklist:** Review and manage the extracted project deliverables.
- **Copy and Export:** Copy the full Markdown brief or client-ready clarification questions in one click.

## How It Works

1. **Provide Input:** Paste a client request or upload an image or document.
2. **Extract Information:** The system extracts readable content from the provided input.
3. **Analyse Requirements:** AI identifies project goals, requirements, ambiguities, and missing details.
4. **Generate Clarifications:** Relevant questions are created to resolve unclear information.
5. **Create Project Brief:** All extracted information is organised into a structured brief.
6. **Review and Edit:** Users can modify the generated content, update the checklist, and copy the final brief.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Python 3.13, FastAPI, Pydantic |
| AI & NLP | Google Gemini API (`google-genai`, structured JSON outputs) |
| Data Exchange | Structured JSON, REST APIs |
| Document Processing | PDF (`pypdf`) and DOCX (`python-docx`, paragraphs & tables) |
| Image Processing | Pillow validation + Gemini Vision OCR |
| Version Control | Git and GitHub |

## Project Structure

```
briefreadyprototype/
├── backend/                  # FastAPI + Python
│   ├── app/
│   │   ├── main.py           # FastAPI app, CORS, /api/health
│   │   ├── config.py         # Environment-based settings
│   │   ├── schemas.py        # Pydantic schemas for structured JSON output
│   │   ├── extractors/       # Modular input extraction layer
│   │   │   ├── text_extractor.py
│   │   │   ├── image_extractor.py      # Pillow validation + Gemini Vision OCR
│   │   │   └── document_extractor.py   # pypdf + python-docx (paragraphs & tables)
│   │   ├── services/
│   │   │   └── llm_service.py          # Common Gemini API structured-output pipeline
│   │   └── routes/
│   │       └── briefs.py     # /api/briefs/analyze-{text,image,document}
│   ├── requirements.txt
│   └── .env.example
└── frontend/                 # React 18 + Vite + Tailwind CSS
    └── src/
        ├── App.jsx
        ├── services/api.js
        ├── utils/formatBrief.js
        └── components/
            ├── Navbar.jsx
            ├── HomePage.jsx
            ├── InputPanel.jsx
            ├── BriefOutput.jsx
            ├── DeliverablesChecklist.jsx
            └── SamplePrompts.jsx
```

## Local Setup

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Edit `backend/.env` and set your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Start the backend server:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Frontend (React + Vite)

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests directly to `http://127.0.0.1:8000`.

## API Endpoints

- `GET /api/health` — Returns backend status, whether `GEMINI_API_KEY` is configured, model name, and upload size limit.
- `POST /api/briefs/analyze-text` — JSON body `{ "text": "..." }`
- `POST /api/briefs/analyze-image` — Multipart form upload (`file`: PNG, JPG, JPEG, WEBP)
- `POST /api/briefs/analyze-document` — Multipart form upload (`file`: PDF, DOCX)

All three analysis endpoints extract content via their dedicated extractor module, then pass the normalized `ExtractionResult` into the same structured JSON analysis pipeline.

## Project Status

**Currently in development as part of CodePulse Hackathon – Round 2.**

## Team

**Team Name:** LazyCoders

**Project:** BriefReady

Built with the goal of making project requirements clearer, communication more effective, and project planning more reliable.

---

*BriefReady – Clear Requirements. Better Projects.*
