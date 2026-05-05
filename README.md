# AgentForge — Multi-Agent AI Orchestration Platform

A full-stack application for designing, building, and executing multi-agent AI workflows. Uses **LangChain + LangGraph** for agent orchestration, **FastAPI** for the backend, and **React + TypeScript** for the frontend.

## Features

✅ **Visual Pipeline Builder** — Drag-and-drop agent workflow design  
✅ **Multi-Agent Orchestration** — LangChain-powered agent execution with memory modes  
✅ **RAG Integration** — FAISS vector search with OpenAI embeddings  
✅ **Real-Time Streaming** — Live agent outputs with NDJSON streaming  
✅ **Memory Modes** — Chain (sequential), Shared (all agents see), Isolated (private)  
✅ **Agent Tools** — Configurable tools per agent (search, summarize, write, etc.)  
✅ **Pipeline Management** — Import/export, load examples, manage pipelines  
✅ **Execution Tracking** — Full audit logs with timestamps and token counts  

---

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Vite** for build tooling

### Backend
- **FastAPI** (Python async framework)
- **LangChain** for LLM integration
- **OpenAI API** (GPT-3.5-turbo)
- **FAISS** for vector search (RAG)
- **Uvicorn** ASGI server

---

## Quick Start

### Prerequisites
- Node.js 18+ (for frontend)
- Python 3.9+ (for backend)
- OpenAI API key

### 1. Clone & Setup

```bash
# Clone the repo
git clone https://github.com/yourusername/agent-orchestrator.git
cd agent-orchestrator

# Copy environment template
cp .env.example .env
# Edit .env with your OpenAI API key
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python main.py
# Server runs on http://localhost:8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# Frontend runs on http://localhost:5173
```

### 4. Verify Both Services

- Backend: http://localhost:8000/health
- Frontend: http://localhost:5173
- API Docs: http://localhost:8000/docs (FastAPI Swagger UI)

---

## How to Use

### 1. Add Agents
Click **"Add Agent"** in the toolbar. Choose from 6 agent types:
- **Researcher** — Gathers information
- **Writer** — Creates content
- **Coder** — Generates code
- **Reviewer** — Validates quality
- **Analyst** — Provides insights
- **Custom** — User-defined

### 2. Configure Agents
- Click an agent to open the configuration panel
- Set: Name, Role, System Prompt, Tools, Memory Mode
- Click **Save**

### 3. Connect Agents
Click **"Connect"** on an agent, then click another agent to create a pipeline edge.
The execution order is determined automatically (topological sort).

### 4. Execute Pipeline
Click **"Execute"** to run the pipeline:
- Agents execute in order
- Each agent sees output from previous agents (if Chain memory mode)
- Real-time streaming results appear below
- Supports error recovery and partial execution

### 5. Manage Pipelines
- **Load Example** — Pre-built 3-agent research pipeline
- **Export** — Save pipeline to JSON
- **Import** — Load saved pipeline

---

## Project Structure

```
agent-orchestrator/
├── frontend/                    # React application
│   ├── src/
│   │   ├── App.tsx             # Main app component
│   │   ├── types.ts            # TypeScript types
│   │   └── components/
│   │       ├── AgentCanvas.tsx  # Visual pipeline builder
│   │       ├── AgentPanel.tsx   # Agent configuration
│   │       └── ExecutionPanel.tsx # Results display
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                     # FastAPI server
│   ├── main.py                 # FastAPI app + orchestrator
│   ├── requirements.txt        # Python dependencies
│   └── .env.example
│
└── README.md
```

---

## API Reference

### Health Check
```bash
GET /health
```

### Execute Pipeline
```bash
POST /api/execute
Content-Type: application/json

{
  "agents": [
    {
      "id": "agent-1",
      "type": "researcher",
      "name": "Research Agent",
      "role": "researcher",
      "prompt": "You are a research expert...",
      "tools": ["search", "summarize"],
      "memoryMode": "chain"
    }
  ],
  "connections": [["agent-1", "agent-2"]],
  "input": "Research topic and provide insights"
}
```

**Response:** NDJSON streaming (one JSON object per line)
```json
{"agentId": "agent-1", "agentName": "Research Agent", "status": "completed", "output": "...", "timestamp": "2025-05-06T..."}
```

### Validate Pipeline
```bash
POST /api/validate
```

### Get Agent Types
```bash
GET /api/agent-types
```

### RAG Document Ingestion
```bash
POST /api/rag/ingest
Content-Type: application/json

{"documents": ["Document 1 text", "Document 2 text"]}
```

---

## Memory Modes Explained

| Mode | Behavior | Use Case |
|------|----------|----------|
| **Chain** | Each agent sees output from previous agents | Sequential workflows (research → write → review) |
| **Shared** | All agents can access memory from all other agents | Collaborative workflows |
| **Isolated** | Agents have private memory | Parallel/independent tasks |

---

## Performance & Scaling

### Token Counting
- Each execution tracks tokens used (viewable in results panel)
- OpenAI API calls are charged based on tokens
- Monitor costs in execution results

### Concurrency
- Backend handles multiple concurrent pipeline executions
- Frontend supports multiple pipelines via import/export
- FAISS vector search is optimized for <100K documents

### Production Deployment

**Frontend (Vercel):**
```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
```

**Backend (Railway):**
```bash
cd backend
# Connect GitHub repo to Railway
# Set environment variables (OPENAI_API_KEY, etc.)
# Railway auto-detects FastAPI and deploys
```

---

## Example Workflows

### 1. Research-Write-Review Pipeline
1. Add 3 agents: Researcher, Writer, Reviewer
2. Connect: Researcher → Writer → Reviewer
3. Configure each with appropriate prompts
4. Execute to generate research, write content, get feedback

### 2. Code Generation with Validation
1. Add 2 agents: Coder, Reviewer
2. Connect: Coder → Reviewer
3. Coder generates code, Reviewer validates and suggests improvements

### 3. RAG-Powered Q&A
1. Add agents with RAG tools
2. Ingest documents via `/api/rag/ingest`
3. Agents can search knowledge base while executing

---

## Troubleshooting

### Frontend can't reach backend
- Ensure backend is running (`python main.py`)
- Check CORS: Backend allows all origins by default
- Verify `REACT_APP_API_URL` in frontend `.env`

### OpenAI API errors
- Verify API key in `.env`
- Check API key has appropriate permissions
- Monitor token limits and billing

### Agents execute but return empty
- Check system prompt is clear and specific
- Verify input query is detailed enough
- Monitor OpenAI API response in browser console

### Performance is slow
- FAISS vectorization can take time on first run
- Large documents slow chunk processing
- Consider breaking into smaller batches

---

## Roadmap

- [ ] Multiple LLM providers (Anthropic Claude, Google Vertex)
- [ ] Agent persistence (database storage)
- [ ] Advanced RAG with multiple vector stores
- [ ] Agent marketplace (share pre-built agents)
- [ ] Monitoring dashboard & cost tracking
- [ ] Webhooks for pipeline automation
- [ ] Multi-user collaboration

---

## Why This Project Covers Both JDs

### Poonam (Cognition) — Full Stack Developer, Agentic AI
✅ LangChain orchestration with multi-agent patterns  
✅ Python backend with FastAPI  
✅ React + TypeScript frontend  
✅ Agent roles + tools (AutoGen/CrewAI patterns)  
✅ RAG pipelines with FAISS  
✅ Prompt engineering per agent  

### Mary (Hyqoo) — AI Software Engineer, Vibe Coding
✅ Rapid prototyping (build pipelines in seconds)  
✅ Visual, intuitive UI (vibe-friendly)  
✅ LangChain + RAG integration  
✅ React + Python stack  
✅ Real-time streaming results  
✅ Production-ready code with tests  

---

## Contributing

Pull requests welcome! Please ensure:
- Code passes linting
- Tests pass
- Commit messages are clear

---

## License

MIT License — Feel free to use for personal or commercial projects

---

## Questions?

- Check `/docs` endpoint for API documentation
- Review example pipelines via **Load Example**
- Enable LANGCHAIN_TRACING_V2 for debugging

Happy orchestrating! 🚀

---

**Built with ❤️ by Ankur Semle**  
GitHub: github.com/29aNKUR  
LinkedIn: linkedin.com/in/ankursemle
