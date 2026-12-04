export interface AgentMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_call_id?: string;
  name?: string;
}

export interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, any>;
  execute: (args: Record<string, any>) => Promise<string>;
}

export interface PlanStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  tool?: string;
  args?: Record<string, any>;
  result?: string;
}

export interface AgentPlan {
  goal: string;
  steps: PlanStep[];
  currentStepIndex: number;
}

export interface AgentMemory {
  facts: Record<string, string>;
  recentFiles: string[];
  errors: Array<{ message: string; context: string; fixed: boolean }>;
  preferences: Record<string, any>;
}

export interface AgentContext {
  owner: string | null;
  repo: string | null;
  workspace: string;
  model: string;
  provider: string;
}