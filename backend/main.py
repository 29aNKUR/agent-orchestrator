from dotenv import load_dotenv
load_dotenv()

import os
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Tuple
import json
import asyncio
from datetime import datetime
import logging

# LangChain & LLM imports
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_text_splitters import CharacterTextSplitter

logger = logging.getLogger(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("❌ GROQ_API_KEY not found in .env file!")

print(f"✓ Groq API key loaded")

app = FastAPI(title="AgentForge API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class AgentConfig(BaseModel):
    id: str
    type: str
    name: str
    role: str
    prompt: str
    tools: List[str]
    memoryMode: str

class PipelineRequest(BaseModel):
    agents: List[AgentConfig]
    connections: List[Tuple[str, str]]
    input: str

class ExecutionResult(BaseModel):
    agentId: str
    agentName: str
    status: str
    output: str
    timestamp: str
    tokensUsed: int = 0

# Initialize Groq LLM
def get_llm():
    print("✓ Initializing Groq LLM (Llama 3 70B)...")
    return ChatGroq(
        model="llama3-70b-8192",
        temperature=0.7,
        api_key=GROQ_API_KEY
    )

class AgentOrchestrator:
    def __init__(self):
        self.llm = get_llm()
        self.memory = {}
        self.results = {}

    async def execute_agent(self, agent: AgentConfig, input_text: str, context: str = "") -> str:
        """Execute a single agent with LangChain + Groq"""
        try:
            prompt = ChatPromptTemplate.from_template(
                "{system_prompt}\n\nContext: {context}\n\nTask: {input}"
            )

            # Use LCEL chain (no LLMChain needed in new LangChain)
            chain = prompt | self.llm

            response = await asyncio.to_thread(
                chain.invoke,
                {
                    "system_prompt": agent.prompt,
                    "context": context,
                    "input": input_text
                }
            )

            # Extract text content from response
            if hasattr(response, 'content'):
                return response.content.strip()
            return str(response).strip()

        except Exception as e:
            logger.error(f"Agent execution error for {agent.name}: {str(e)}")
            raise

    async def execute_pipeline(self, config: PipelineRequest):
        """Execute the entire agent pipeline with orchestration"""
        agent_map = {a.id: a for a in config.agents}
        execution_order = self._topological_sort(list(agent_map.keys()), config.connections)

        context = ""

        for agent_id in execution_order:
            agent = agent_map[agent_id]

            try:
                output = await self.execute_agent(agent, config.input, context)

                self.results[agent_id] = output

                if agent.memoryMode == "chain":
                    context += f"\n{agent.name} output: {output}"
                elif agent.memoryMode == "shared":
                    self.memory[agent_id] = output

                result = ExecutionResult(
                    agentId=agent_id,
                    agentName=agent.name,
                    status="completed",
                    output=output,
                    timestamp=datetime.now().isoformat()
                )

                yield json.dumps(result.model_dump()) + "\n"

            except Exception as e:
                error_result = ExecutionResult(
                    agentId=agent_id,
                    agentName=agent.name,
                    status="error",
                    output=f"Error: {str(e)}",
                    timestamp=datetime.now().isoformat()
                )
                yield json.dumps(error_result.model_dump()) + "\n"

    def _topological_sort(self, agents: List[str], connections: List[Tuple[str, str]]) -> List[str]:
        """Sort agents by execution order based on connections"""
        from collections import defaultdict, deque

        in_degree = defaultdict(int)
        adj_list = defaultdict(list)

        for agent in agents:
            if agent not in in_degree:
                in_degree[agent] = 0

        for source, target in connections:
            adj_list[source].append(target)
            in_degree[target] += 1

        queue = deque([agent for agent in agents if in_degree[agent] == 0])
        sorted_agents = []

        while queue:
            agent = queue.popleft()
            sorted_agents.append(agent)
            for neighbor in adj_list[agent]:
                in_degree[neighbor] -= 1
                if in_degree[neighbor] == 0:
                    queue.append(neighbor)

        return sorted_agents if len(sorted_agents) == len(agents) else agents


# API Routes
orchestrator = AgentOrchestrator()

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AgentForge API", "llm": "Groq (Llama 3 70B)"}

@app.post("/api/execute")
async def execute_pipeline(config: PipelineRequest):
    if not config.agents:
        raise HTTPException(status_code=400, detail="No agents provided")

    async def stream_results():
        async for result in orchestrator.execute_pipeline(config):
            yield result

    return StreamingResponse(stream_results(), media_type="application/x-ndjson")

@app.post("/api/validate")
async def validate_pipeline(config: PipelineRequest):
    errors = []

    if not config.agents:
        errors.append("Pipeline must contain at least one agent")

    agent_ids = {a.id for a in config.agents}

    for source, target in config.connections:
        if source not in agent_ids:
            errors.append(f"Connection source '{source}' not found")
        if target not in agent_ids:
            errors.append(f"Connection target '{target}' not found")

    return {"valid": len(errors) == 0, "errors": errors}

@app.get("/api/agent-types")
async def get_agent_types():
    return {
        "types": [
            {"id": "researcher", "name": "Research Agent", "description": "Gathers and analyzes information"},
            {"id": "writer", "name": "Writing Agent", "description": "Creates content and documentation"},
            {"id": "coder", "name": "Coding Agent", "description": "Generates and reviews code"},
            {"id": "reviewer", "name": "Review Agent", "description": "Validates quality and accuracy"},
            {"id": "analyst", "name": "Analysis Agent", "description": "Provides insights and analysis"},
            {"id": "custom", "name": "Custom Agent", "description": "User-defined agent"},
        ]
    }

@app.post("/api/rag/ingest")
async def ingest_documents(documents: List[str]):
    try:
        text_splitter = CharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        chunks = []
        for doc in documents:
            chunks.extend(text_splitter.split_text(doc))
        return {
            "status": "success",
            "chunks_created": len(chunks),
            "message": "Documents ingested successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ingestion error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)