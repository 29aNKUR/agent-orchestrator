import React from "react";
import { Cpu, ArrowRight } from "lucide-react";
import type { Agent } from "../types";

interface AgentCanvasProps {
  agents: Agent[];
  connections: Array<[string, string]>;
  selectedAgent: Agent | null;
  onSelectAgent: (agent: Agent) => void;
  onAddConnection: (fromId: string, toId: string) => void;
  onRemoveConnection: (fromId: string, toId: string) => void;
}

const TYPE_COLORS: Record<string, string> = {
  researcher: "#38bdf8",
  writer: "#a78bfa",
  coder: "#34d399",
  reviewer: "#fb923c",
  analyst: "#f472b6",
  custom: "#94a3b8",
};

const TYPE_ICONS: Record<string, string> = {
  researcher: "🔍",
  writer: "✍️",
  coder: "⚡",
  reviewer: "🔬",
  analyst: "📊",
  custom: "🤖",
};

const AgentCanvas: React.FC<AgentCanvasProps> = ({
  agents,
  connections,
  selectedAgent,
  onSelectAgent,
  onAddConnection,
  onRemoveConnection,
}) => {
  const [connecting, setConnecting] = React.useState<string | null>(null);

  const handleAgentClick = (agent: Agent) => {
    if (connecting) {
      if (connecting !== agent.id) onAddConnection(connecting, agent.id);
      setConnecting(null);
    } else {
      onSelectAgent(agent);
    }
  };

  const getColor = (type: string) => TYPE_COLORS[type] || "#94a3b8";

  return (
    <div
      style={{
        height: "440px",
        padding: "20px",
        position: "relative",
        overflow: "auto",
      }}
    >
      {agents.length === 0 ? (
        <div className="empty-canvas" style={{ height: "400px" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "rgba(56,189,248,0.08)",
              border: "1px solid rgba(56,189,248,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Cpu size={28} color="rgba(56,189,248,0.4)" />
          </div>
          <div style={{ textAlign: "center" }}>
            <p
              className="mono text-xs font-bold"
              style={{
                color: "rgba(56,189,248,0.4)",
                letterSpacing: "0.1em",
                marginBottom: "6px",
              }}
            >
              PIPELINE EMPTY
            </p>
            <p className="mono text-xs" style={{ color: "var(--text-muted)" }}>
              Add agents and connect them
              <br />
              to build your workflow
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Connection Lines */}
          {connections.length > 0 && (
            <div
              style={{
                marginBottom: "16px",
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              {connections.map(([fromId, toId]) => {
                const from = agents.find((a) => a.id === fromId);
                const to = agents.find((a) => a.id === toId);
                if (!from || !to) return null;
                return (
                  <div
                    key={`${fromId}-${toId}`}
                    className="slide-in"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      background: "rgba(56,189,248,0.06)",
                      border: "1px solid rgba(56,189,248,0.15)",
                      borderRadius: "6px",
                      padding: "4px 10px",
                      cursor: "pointer",
                    }}
                    title="Click to remove connection"
                    onClick={() => onRemoveConnection(fromId, toId)}
                  >
                    <span
                      className="mono text-xs"
                      style={{ color: getColor(from.type) }}
                    >
                      {from.name}
                    </span>
                    <ArrowRight size={10} color="rgba(56,189,248,0.5)" />
                    <span
                      className="mono text-xs"
                      style={{ color: getColor(to.type) }}
                    >
                      {to.name}
                    </span>
                    <span
                      className="mono text-xs"
                      style={{ color: "var(--text-muted)", marginLeft: "4px" }}
                    >
                      ✕
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Agent Nodes */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "16px",
              alignContent: "flex-start",
            }}
          >
            {agents.map((agent) => {
              const color = getColor(agent.type);
              const isSelected = selectedAgent?.id === agent.id;
              const isConnecting = connecting === agent.id;
              const isConnectTarget = connecting && connecting !== agent.id;

              return (
                <div
                  key={agent.id}
                  className={`agent-node ${isSelected ? "selected" : ""} ${isConnecting ? "connecting" : ""} slide-in`}
                  onClick={() => handleAgentClick(agent)}
                  style={{
                    borderColor: isSelected
                      ? color
                      : isConnecting
                        ? "var(--amber)"
                        : isConnectTarget
                          ? "rgba(56,189,248,0.3)"
                          : "var(--border)",
                    boxShadow: isSelected ? `0 0 20px ${color}40` : undefined,
                  }}
                >
                  {/* Top accent line */}
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "2px",
                      background: color,
                      borderRadius: "10px 10px 0 0",
                      opacity: isSelected ? 1 : 0.4,
                    }}
                  />

                  <div style={{ marginBottom: "10px" }}>
                    <span style={{ fontSize: "20px" }}>
                      {TYPE_ICONS[agent.type] || "🤖"}
                    </span>
                  </div>

                  <p
                    className="mono font-bold"
                    style={{
                      fontSize: "11px",
                      color: "var(--text-primary)",
                      marginBottom: "4px",
                      lineHeight: 1.3,
                    }}
                  >
                    {agent.name}
                  </p>

                  <span
                    className="mono"
                    style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      color,
                      background: `${color}18`,
                      padding: "2px 6px",
                      borderRadius: "4px",
                    }}
                  >
                    {agent.type.toUpperCase()}
                  </span>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      marginTop: "10px",
                    }}
                  >
                    <span
                      className="mono"
                      style={{ fontSize: "9px", color: "var(--text-muted)" }}
                    >
                      {agent.memoryMode}
                    </span>
                  </div>

                  {/* Connect button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConnecting(connecting === agent.id ? null : agent.id);
                    }}
                    style={{
                      marginTop: "10px",
                      width: "100%",
                      padding: "5px",
                      background: isConnecting
                        ? "rgba(251,191,36,0.15)"
                        : "transparent",
                      border: `1px solid ${isConnecting ? "var(--amber)" : "var(--border)"}`,
                      borderRadius: "6px",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      color: isConnecting
                        ? "var(--amber)"
                        : "var(--text-muted)",
                      fontFamily: "Space Mono, monospace",
                      fontSize: "9px",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                    }}
                  >
                    {isConnecting ? "⚡ CONNECTING..." : "→ CONNECT"}
                  </button>
                </div>
              );
            })}
          </div>

          {connecting && (
            <div
              className="slide-in"
              style={{
                position: "absolute",
                bottom: "16px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(251,191,36,0.1)",
                border: "1px solid var(--amber)",
                borderRadius: "8px",
                padding: "8px 20px",
              }}
            >
              <p className="mono text-xs" style={{ color: "var(--amber)" }}>
                Click another agent to connect → or click the same agent to
                cancel
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AgentCanvas;
