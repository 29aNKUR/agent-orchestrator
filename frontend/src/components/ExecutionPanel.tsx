import React from "react";
import { CheckCircle, AlertCircle, Loader, Terminal } from "lucide-react";
import type { ExecutionResult } from "../types";

interface ExecutionPanelProps {
  results: ExecutionResult[];
}

const ExecutionPanel: React.FC<ExecutionPanelProps> = ({ results }) => {
  const completed = results.filter((r) => r.status === "completed").length;
  const errors = results.filter((r) => r.status === "error").length;
  const running = results.filter((r) => r.status === "running").length;

  return (
    <div className="glow-card" style={{ overflow: "hidden" }}>
      {/* Header */}
      <div
        style={{
          padding: "14px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Terminal size={14} color="var(--accent)" />
          <span
            className="mono text-xs font-bold"
            style={{ color: "var(--text-secondary)", letterSpacing: "0.1em" }}
          >
            EXECUTION LOG
          </span>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          {completed > 0 && (
            <span className="mono text-xs" style={{ color: "var(--green)" }}>
              ✓ {completed} done
            </span>
          )}
          {running > 0 && (
            <span
              className="mono text-xs running-pulse"
              style={{ color: "var(--amber)" }}
            >
              ⚡ {running} running
            </span>
          )}
          {errors > 0 && (
            <span className="mono text-xs" style={{ color: "var(--red)" }}>
              ✗ {errors} failed
            </span>
          )}
        </div>
      </div>

      {/* Results */}
      <div
        style={{
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          maxHeight: "400px",
          overflowY: "auto",
        }}
      >
        {results.map((result, idx) => (
          <div key={idx} className={`result-card ${result.status}`}>
            {/* Result Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                {result.status === "completed" && (
                  <CheckCircle size={14} color="var(--green)" />
                )}
                {result.status === "error" && (
                  <AlertCircle size={14} color="var(--red)" />
                )}
                {result.status === "running" && (
                  <Loader
                    size={14}
                    color="var(--amber)"
                    className="running-pulse"
                  />
                )}
                <span
                  className="mono font-bold"
                  style={{ fontSize: "11px", color: "var(--text-primary)" }}
                >
                  {result.agentName}
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                {result.tokensUsed !== undefined && result.tokensUsed > 0 && (
                  <span
                    className="mono"
                    style={{
                      fontSize: "9px",
                      color: "var(--text-muted)",
                      background: "var(--bg-primary)",
                      padding: "2px 8px",
                      borderRadius: "4px",
                    }}
                  >
                    {result.tokensUsed} tokens
                  </span>
                )}
                <span
                  className="mono"
                  style={{ fontSize: "9px", color: "var(--text-muted)" }}
                >
                  {new Date(result.timestamp).toLocaleTimeString()}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    padding: "2px 8px",
                    borderRadius: "4px",
                    color:
                      result.status === "completed"
                        ? "var(--green)"
                        : result.status === "error"
                          ? "var(--red)"
                          : "var(--amber)",
                    background:
                      result.status === "completed"
                        ? "var(--green-dim)"
                        : result.status === "error"
                          ? "rgba(248,113,113,0.1)"
                          : "rgba(251,191,36,0.1)",
                  }}
                >
                  {result.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Output */}
            <div
              style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                padding: "12px 14px",
                maxHeight: "180px",
                overflowY: "auto",
              }}
            >
              <pre
                className="mono"
                style={{
                  fontSize: "11px",
                  color: "var(--text-primary)",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  margin: 0,
                }}
              >
                {result.output}
              </pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExecutionPanel;
