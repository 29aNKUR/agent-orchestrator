import React, { useState, useCallback } from "react";
import {
  PlusCircle,
  Play,
  Download,
  Upload,
  Cpu,
  Zap,
  GitBranch,
} from "lucide-react";
import AgentCanvas from "./components/AgentCanvas";
import AgentPanel from "./components/AgentPanel";
import ExecutionPanel from "./components/ExecutionPanel";
import type { Agent, ExecutionResult, PipelineConfig } from "./types";

const AGENT_TYPES = [
  { type: "researcher", label: "Researcher", color: "#38bdf8" },
  { type: "writer", label: "Writer", color: "#a78bfa" },
  { type: "coder", label: "Coder", color: "#34d399" },
  { type: "reviewer", label: "Reviewer", color: "#fb923c" },
  { type: "analyst", label: "Analyst", color: "#f472b6" },
  { type: "custom", label: "Custom", color: "#94a3b8" },
];

const App: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [executionResults, setExecutionResults] = useState<ExecutionResult[]>(
    [],
  );
  const [connections, setConnections] = useState<Array<[string, string]>>([]);
  const [showTypeMenu, setShowTypeMenu] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  const addAgent = useCallback((type: string) => {
    const newAgent: Agent = {
      id: `agent-${Date.now()}`,
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Agent`,
      role: type,
      prompt: `You are a ${type}. Your task is to analyze and provide insights.`,
      tools: [],
      memoryMode: "chain",
    };
    setAgents((prev) => [...prev, newAgent]);
    setShowTypeMenu(false);
  }, []);

  const updateAgent = useCallback((updatedAgent: Agent) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === updatedAgent.id ? updatedAgent : a)),
    );
    setSelectedAgent(updatedAgent);
  }, []);

  const deleteAgent = useCallback(
    (id: string) => {
      setAgents((prev) => prev.filter((a) => a.id !== id));
      setConnections((prev) =>
        prev.filter(([from, to]) => from !== id && to !== id),
      );
      if (selectedAgent?.id === id) setSelectedAgent(null);
    },
    [selectedAgent],
  );

  const addConnection = useCallback((fromId: string, toId: string) => {
    setConnections((prev) => {
      if (prev.some(([f, t]) => f === fromId && t === toId)) return prev;
      return [...prev, [fromId, toId]];
    });
  }, []);

  const removeConnection = useCallback((fromId: string, toId: string) => {
    setConnections((prev) =>
      prev.filter(([f, t]) => !(f === fromId && t === toId)),
    );
  }, []);

  const executePipeline = useCallback(async () => {
    if (agents.length === 0) return;
    setIsRunning(true);
    setExecutionResults([]);

    try {
      const config: PipelineConfig = {
        agents,
        connections,
        input: "Analyze the current AI landscape and provide insights",
      };

      const response = await fetch(`${API_URL}/api/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (!response.ok) throw new Error("Execution failed");
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (line.trim()) {
              try {
                const result = JSON.parse(line);
                setExecutionResults((prev) => [...prev, result]);
              } catch {
                /* skip */
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Pipeline execution error:", error);
    } finally {
      setIsRunning(false);
    }
  }, [agents, connections, API_URL]);

  const exportPipeline = () => {
    const config = { agents, connections, timestamp: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pipeline-${Date.now()}.json`;
    a.click();
  };

  const importPipeline = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const config = JSON.parse(event.target?.result as string);
        setAgents(config.agents);
        setConnections(config.connections);
      } catch {
        /* skip */
      }
    };
    reader.readAsText(file);
  };

  const loadExample = () => {
    setAgents([
      {
        id: "agent-1",
        type: "researcher",
        name: "Research Agent",
        role: "researcher",
        prompt:
          "You are a research expert. Analyze the topic and provide comprehensive research.",
        tools: ["search", "summarize"],
        memoryMode: "chain",
      },
      {
        id: "agent-2",
        type: "writer",
        name: "Writing Agent",
        role: "writer",
        prompt:
          "You are a professional writer. Take research and write engaging content.",
        tools: ["write", "edit"],
        memoryMode: "chain",
      },
      {
        id: "agent-3",
        type: "reviewer",
        name: "Review Agent",
        role: "reviewer",
        prompt:
          "You are a quality reviewer. Check content for accuracy and clarity.",
        tools: ["validate", "provide_feedback"],
        memoryMode: "chain",
      },
    ]);
    setConnections([
      ["agent-1", "agent-2"],
      ["agent-2", "agent-3"],
    ]);
  };

  return (
    <div
      className="min-h-screen grid-bg"
      style={{ background: "var(--bg-primary)" }}
    >
      {/* Header */}
      <header
        style={{
          borderBottom: "1px solid var(--border)",
          background: "rgba(8,12,20,0.9)",
          backdropFilter: "blur(12px)",
        }}
        className="sticky top-0 z-50"
      >
        <div className="max-w-screen-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              style={{
                background: "var(--accent-dim)",
                border: "1px solid var(--accent)",
                borderRadius: "10px",
                padding: "8px",
              }}
            >
              <Cpu size={20} color="var(--accent)" />
            </div>
            <div>
              <h1 className="header-shine text-2xl font-extrabold tracking-tight">
                AgentForge
              </h1>
              <p
                className="mono text-xs"
                style={{ color: "var(--text-secondary)" }}
              >
                Multi-Agent AI Orchestration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2 mono text-xs"
              style={{
                color: "var(--green)",
                background: "var(--green-dim)",
                border: "1px solid rgba(52,211,153,0.3)",
                borderRadius: "6px",
                padding: "6px 12px",
              }}
            >
              <span className="status-dot online"></span>
              Groq · Llama 3 70B
            </div>

            <div
              className="flex items-center gap-2 mono text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              <GitBranch size={12} />
              {agents.length} agents · {connections.length} connections
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto px-6 py-6">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Add Agent Dropdown */}
          <div className="relative">
            <button
              className="btn-primary"
              onClick={() => setShowTypeMenu(!showTypeMenu)}
            >
              <PlusCircle size={14} /> ADD AGENT
            </button>
            {showTypeMenu && (
              <div
                className="absolute top-full left-0 mt-2 z-50 slide-in"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "10px",
                  padding: "8px",
                  minWidth: "180px",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
                }}
              >
                {AGENT_TYPES.map(({ type, label, color }) => (
                  <button
                    key={type}
                    onClick={() => addAgent(type)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left"
                    style={{ color: "var(--text-primary)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "var(--bg-card-hover)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: color,
                        flexShrink: 0,
                        boxShadow: `0 0 6px ${color}`,
                      }}
                    ></span>
                    <span className="mono text-xs font-bold">
                      {label.toUpperCase()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            className="btn-green"
            onClick={executePipeline}
            disabled={isRunning || agents.length === 0}
          >
            {isRunning ? (
              <>
                <Zap size={14} className="running-pulse" /> RUNNING
              </>
            ) : (
              <>
                <Play size={14} /> EXECUTE
              </>
            )}
          </button>

          <button className="btn-ghost" onClick={loadExample}>
            <Upload size={14} /> LOAD EXAMPLE
          </button>

          <button className="btn-ghost" onClick={exportPipeline}>
            <Download size={14} /> EXPORT
          </button>

          <label className="btn-ghost" style={{ cursor: "pointer" }}>
            <Upload size={14} /> IMPORT
            <input
              type="file"
              accept=".json"
              onChange={importPipeline}
              className="hidden"
            />
          </label>
        </div>

        {/* Main Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 320px",
            gap: "20px",
          }}
        >
          {/* Canvas */}
          <div
            className="glow-card"
            style={{ minHeight: "480px", overflow: "hidden" }}
          >
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <span
                className="mono text-xs font-bold"
                style={{
                  color: "var(--text-secondary)",
                  letterSpacing: "0.1em",
                }}
              >
                PIPELINE CANVAS
              </span>
              {connections.length > 0 && (
                <span
                  className="mono text-xs"
                  style={{
                    color: "var(--accent)",
                    background: "var(--accent-dim)",
                    padding: "2px 8px",
                    borderRadius: "4px",
                  }}
                >
                  {connections.length} edge{connections.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <AgentCanvas
              agents={agents}
              connections={connections}
              selectedAgent={selectedAgent}
              onSelectAgent={setSelectedAgent}
              onAddConnection={addConnection}
              onRemoveConnection={removeConnection}
            />
          </div>

          {/* Right Panel */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {/* Agent Config */}
            {selectedAgent ? (
              <AgentPanel
                agent={selectedAgent}
                onUpdate={updateAgent}
                onDelete={() => {
                  deleteAgent(selectedAgent.id);
                  setSelectedAgent(null);
                }}
              />
            ) : (
              <div
                className="glow-card"
                style={{ padding: "24px", textAlign: "center" }}
              >
                <Cpu
                  size={28}
                  style={{ margin: "0 auto 12px", color: "var(--text-muted)" }}
                />
                <p
                  className="mono text-xs"
                  style={{ color: "var(--text-muted)", lineHeight: 1.6 }}
                >
                  SELECT AN AGENT
                  <br />
                  TO CONFIGURE
                </p>
              </div>
            )}

            {/* Agents List */}
            <div className="glow-card" style={{ flex: 1 }}>
              <div
                style={{
                  padding: "14px 16px",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <span
                  className="mono text-xs font-bold"
                  style={{
                    color: "var(--text-secondary)",
                    letterSpacing: "0.1em",
                  }}
                >
                  AGENTS{" "}
                  <span style={{ color: "var(--accent)" }}>
                    ({agents.length})
                  </span>
                </span>
              </div>
              <div style={{ padding: "10px" }}>
                {agents.length === 0 ? (
                  <p
                    className="mono text-xs text-center py-6"
                    style={{ color: "var(--text-muted)" }}
                  >
                    No agents yet
                  </p>
                ) : (
                  agents.map((agent) => {
                    const typeColor =
                      AGENT_TYPES.find((t) => t.type === agent.type)?.color ||
                      "#94a3b8";
                    return (
                      <div
                        key={agent.id}
                        onClick={() => setSelectedAgent(agent)}
                        style={{
                          padding: "10px 12px",
                          borderRadius: "8px",
                          cursor: "pointer",
                          marginBottom: "6px",
                          border: `1px solid ${selectedAgent?.id === agent.id ? typeColor : "var(--border)"}`,
                          background:
                            selectedAgent?.id === agent.id
                              ? `${typeColor}18`
                              : "transparent",
                          transition: "all 0.2s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                        onMouseEnter={(e) => {
                          if (selectedAgent?.id !== agent.id)
                            e.currentTarget.style.background =
                              "var(--bg-card-hover)";
                        }}
                        onMouseLeave={(e) => {
                          if (selectedAgent?.id !== agent.id)
                            e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: typeColor,
                            boxShadow: `0 0 6px ${typeColor}`,
                            flexShrink: 0,
                          }}
                        ></span>
                        <span
                          className="mono text-xs font-bold"
                          style={{
                            color: "var(--text-primary)",
                            flex: 1,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {agent.name}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteAgent(agent.id);
                          }}
                          style={{
                            color: "var(--text-muted)",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            padding: "2px",
                            lineHeight: 1,
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color = "var(--red)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = "var(--text-muted)")
                          }
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Execution Results */}
        {executionResults.length > 0 && (
          <div style={{ marginTop: "20px" }}>
            <ExecutionPanel results={executionResults} />
          </div>
        )}
      </div>

      {/* Click outside to close menu */}
      {showTypeMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowTypeMenu(false)}
        />
      )}
    </div>
  );
};

export default App;
