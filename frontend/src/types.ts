export interface Agent {
  id: string;
  type: string;
  name: string;
  role: string;
  prompt: string;
  tools: string[];
  memoryMode: 'chain' | 'shared' | 'isolated';
}

export interface ExecutionResult {
  agentId: string;
  agentName: string;
  status: 'running' | 'completed' | 'error';
  output: string;
  timestamp: string;
  tokensUsed?: number;
}

export interface PipelineConfig {
  agents: Agent[];
  connections: Array<[string, string]>;
  input: string;
}
