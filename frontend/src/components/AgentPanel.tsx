import React from "react";
import { Save, Trash2 } from "lucide-react";
import type { Agent } from "../types";

interface AgentPanelProps {
  agent: Agent;
  onUpdate: (agent: Agent) => void;
  onDelete: () => void;
}

const TYPE_COLORS: Record<string, string> = {
  researcher: "#38bdf8",
  writer: "#a78bfa",
  coder: "#34d399",
  reviewer: "#fb923c",
  analyst: "#f472b6",
  custom: "#94a3b8",
};

const AgentPanel: React.FC<AgentPanelProps> = ({
  agent,
  onUpdate,
  onDelete,
}) => {
  const [formData, setFormData] = React.useState(agent);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setFormData(agent);
    setSaved(false);
  }, [agent]);

  const handleChange = (field: keyof Agent, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    onUpdate(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const color = TYPE_COLORS[formData.type] || "#94a3b8";

  return (
    <div className="glow-card" style={{ overflow: "hidden" }}>
      {/* Header */}
      <div
        style={{
          padding: "14px 16px",
          borderBottom: "1px solid var(--border)",
          background: `${color}08`,
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: color,
            boxShadow: `0 0 8px ${color}`,
          }}
        />
        <span
          className="mono text-xs font-bold"
          style={{ color, letterSpacing: "0.1em" }}
        >
          CONFIGURE AGENT
        </span>
      </div>

      <div
        style={{
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        {/* Name */}
        <div>
          <label
            className="mono"
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--text-secondary)",
              display: "block",
              marginBottom: "6px",
            }}
          >
            NAME
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="input-field"
          />
        </div>

        {/* Role */}
        <div>
          <label
            className="mono"
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--text-secondary)",
              display: "block",
              marginBottom: "6px",
            }}
          >
            ROLE
          </label>
          <input
            type="text"
            value={formData.role}
            onChange={(e) => handleChange("role", e.target.value)}
            className="input-field"
          />
        </div>

        {/* Memory Mode */}
        <div>
          <label
            className="mono"
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--text-secondary)",
              display: "block",
              marginBottom: "6px",
            }}
          >
            MEMORY MODE
          </label>
          <select
            value={formData.memoryMode}
            onChange={(e) => handleChange("memoryMode", e.target.value)}
            className="input-field"
            style={{ cursor: "pointer" }}
          >
            <option value="chain">Chain — Sequential</option>
            <option value="shared">Shared — All agents see</option>
            <option value="isolated">Isolated — Private</option>
          </select>
        </div>

        {/* Tools */}
        <div>
          <label
            className="mono"
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--text-secondary)",
              display: "block",
              marginBottom: "6px",
            }}
          >
            TOOLS{" "}
            <span style={{ color: "var(--text-muted)" }}>
              (comma-separated)
            </span>
          </label>
          <input
            type="text"
            value={formData.tools.join(", ")}
            onChange={(e) =>
              handleChange(
                "tools",
                e.target.value
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean),
              )
            }
            placeholder="search, summarize, write..."
            className="input-field"
          />
        </div>

        {/* Prompt */}
        <div>
          <label
            className="mono"
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--text-secondary)",
              display: "block",
              marginBottom: "6px",
            }}
          >
            SYSTEM PROMPT
          </label>
          <textarea
            value={formData.prompt}
            onChange={(e) => handleChange("prompt", e.target.value)}
            rows={4}
            className="input-field"
            style={{ resize: "vertical", lineHeight: 1.6 }}
          />
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "8px", paddingTop: "4px" }}>
          <button
            onClick={handleSave}
            className="btn-green"
            style={{ flex: 1, justifyContent: "center" }}
          >
            <Save size={12} />
            {saved ? "SAVED ✓" : "SAVE"}
          </button>
          <button
            onClick={onDelete}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 14px",
              background: "rgba(248,113,113,0.1)",
              border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: "8px",
              color: "var(--red)",
              fontFamily: "Space Mono, monospace",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--red)";
              e.currentTarget.style.color = "var(--bg-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(248,113,113,0.1)";
              e.currentTarget.style.color = "var(--red)";
            }}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;
