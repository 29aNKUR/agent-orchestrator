# AgentForge — Complete Setup Guide

## 📋 Prerequisites

- **Node.js 18+** — [Download](https://nodejs.org/)
- **Python 3.9+** — [Download](https://python.org/)
- **OpenAI API Key** — [Get one](https://platform.openai.com/account/api-keys)
- **Git** (optional) — [Download](https://git-scm.com/)

---

## 🚀 5-Minute Quick Start

### Step 1: Extract Project Files
```bash
# After downloading, navigate to project directory
cd agent-orchestrator
```

### Step 2: Create .env File
```bash
# Copy the example
cp .env.example .env

# Edit .env with your OpenAI API key
# On macOS/Linux:
nano .env

# On Windows:
notepad .env
```

Add your OpenAI key:
```
OPENAI_API_KEY=sk_your_actual_key_here
VITE_API_URL=http://localhost:8000
```

### Step 3: Start Backend (Terminal 1)
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate

# Install and run
pip install -r requirements.txt
python main.py
```

Expected output:
```
INFO:     Started server process [12345]
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Step 4: Start Frontend (Terminal 2)
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Expected output:
```
  VITE v5.0.0  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Step 5: Open in Browser
- Navigate to **http://localhost:5173**
- You should see the AgentForge interface ✅

---

## ✅ Verification Checklist

### Backend Running?
```bash
curl http://localhost:8000/health
# Expected response: {"status": "healthy", "service": "AgentForge API"}
```

### API Docs Available?
```
Open: http://localhost:8000/docs
# Should see Swagger UI with all endpoints
```

### Frontend Connected?
- Open browser DevTools (F12)
- Go to Network tab
- Execute a pipeline
- Should see requests to `http://localhost:8000/api/execute`

---

## 🎨 Using AgentForge

### Create Your First Pipeline

1. **Click "Add Agent"**
   - Select "researcher" type
   - Agent appears in canvas

2. **Configure Agent**
   - Click the agent box
   - Edit name, role, prompt in right panel
   - Example prompt: "You are an AI researcher. Provide detailed analysis of the given topic."
   - Click **Save**

3. **Add More Agents**
   - Add "writer" agent
   - Add "reviewer" agent

4. **Connect Agents**
   - Click "Connect" on researcher agent
   - Click writer agent to create connection
   - Repeat: writer → reviewer

5. **Execute Pipeline**
   - Click green **"Execute"** button
   - Watch real-time results stream in
   - See each agent's output below

6. **Save Pipeline**
   - Click blue **"Export"** button
   - Pipeline saved as JSON file
   - Can reload later with **"Import"**

---

## 🔧 Advanced Usage

### Using Load Example
```
Click "Load Example" → Instantly loads 3-agent research pipeline
Good for testing without manual setup
```

### Custom Prompts
Each agent can have custom system prompts. Examples:

**Researcher:**
```
You are an expert researcher. Analyze the topic deeply and provide:
1. Key findings
2. Data sources
3. Limitations
4. Next steps
```

**Writer:**
```
You are a professional content writer. Create engaging, well-structured content based on research.
- Use clear headings
- Keep sentences concise
- Add examples where relevant
```

**Reviewer:**
```
You are a quality assurance expert. Review the content for:
1. Accuracy and factuality
2. Clarity and readability
3. Completeness
4. Tone and style
Provide constructive feedback.
```

### Memory Modes Explained

**Chain Mode** (default)
- Each agent sees all previous agent outputs
- Good for: Sequential workflows

**Shared Mode**
- All agents can access all other agents' outputs
- Good for: Collaborative tasks

**Isolated Mode**
- Each agent only sees the input, not other outputs
- Good for: Parallel independent tasks

---

## 📦 Deployment

### Deploy Frontend (Vercel - Free)

1. **Build the frontend:**
   ```bash
   cd frontend
   npm run build
   # Creates dist/ folder
   ```

2. **Upload to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Sign in with GitHub
   - Import your project
   - Set environment: `VITE_API_URL=https://your-backend-url.com`
   - Deploy ✅

### Deploy Backend (Railway - Free Tier)

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Railway:**
   - Go to [railway.app](https://railway.app)
   - Sign in with GitHub
   - New Project → GitHub Repo
   - Select your repo
   - Railway auto-detects FastAPI

3. **Set Environment Variables:**
   - In Railway dashboard
   - Add variable: `OPENAI_API_KEY=sk_...`
   - Deploy ✅

4. **Update Frontend:**
   - Note Railway backend URL (e.g., `https://agentforge-prod.up.railway.app`)
   - Update Vercel env var: `VITE_API_URL=https://agentforge-prod.up.railway.app`
   - Redeploy frontend ✅

---

## 🐛 Troubleshooting

### "Cannot connect to backend"
```
Issue: Frontend can't reach http://localhost:8000
Fix:
1. Verify backend is running: curl http://localhost:8000/health
2. Check VITE_API_URL in frontend/.env
3. Restart frontend: npm run dev
```

### "OpenAI API key error"
```
Issue: 401 Unauthorized from OpenAI
Fix:
1. Verify key in .env is correct
2. Check key hasn't expired (regenerate if needed)
3. Ensure key has API access enabled
```

### "Slow response times"
```
Issue: Agents take 10+ seconds
Likely: OpenAI API is slow or token limit reached
Fix:
1. Check OpenAI status: https://status.openai.com
2. Use shorter prompts to reduce tokens
3. Switch to gpt-3.5-turbo (faster, cheaper)
```

### "Port 8000 already in use"
```
Issue: Backend won't start (Address already in use)
Fix:
1. Find process: lsof -i :8000 (macOS/Linux)
2. Kill it: kill -9 <PID>
3. Or change port in main.py: uvicorn.run(..., port=8001)
```

### "npm install fails"
```
Fix:
1. Clear cache: npm cache clean --force
2. Remove node_modules: rm -rf node_modules
3. Reinstall: npm install
```

---

## 📊 Performance Tips

1. **Use shorter prompts** → Reduces token usage and cost
2. **Batch execute** → Run multiple pipelines together
3. **Monitor token usage** → Check results panel for "Tokens: X"
4. **Use gpt-3.5-turbo** → Faster and cheaper than gpt-4

---

## 📚 Learning Resources

- **LangChain Docs** — https://python.langchain.com
- **FastAPI Docs** — https://fastapi.tiangolo.com
- **React TypeScript** — https://react.dev
- **OpenAI API** — https://platform.openai.com/docs

---

## 💡 Common Use Cases

### 1. Research & Content Creation
- Researcher → Writer → Reviewer
- Perfect for blog posts, reports, documentation

### 2. Code Review Pipeline
- Coder → Reviewer → Quality Analyzer
- Great for code generation validation

### 3. Multi-Perspective Analysis
- Researcher (facts)
- Analyst (statistics)
- Reviewer (final verdict)

### 4. Customer Support
- Query Classifier → Appropriate Agent → Response Writer
- Fully automated support system

---

## 🎯 Next Steps

1. ✅ Get app running locally
2. ✅ Try the "Load Example" pipeline
3. ✅ Create your own 2-agent pipeline
4. ✅ Export and re-import pipelines
5. ✅ Deploy to Vercel + Railway
6. ✅ Share with team/recruiters

---

## 📞 Support

- Check backend logs: `python main.py` output
- Check frontend logs: Browser DevTools Console (F12)
- API documentation: http://localhost:8000/docs
- Feel free to customize prompts and agent types!

---

**You're all set! Start building amazing AI workflows.** 🚀

Questions? Check the README.md or review the example pipeline.
