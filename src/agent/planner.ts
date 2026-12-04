import { AgentPlan, PlanStep } from './types.js';

export class TaskPlanner {
  createPlan(goal: string): AgentPlan {
    const steps: PlanStep[] = this.decompose(goal);
    return {
      goal,
      steps,
      currentStepIndex: 0,
    };
  }

  private decompose(goal: string): PlanStep[] {
    const lower = goal.toLowerCase();
    const steps: PlanStep[] = [];

    if (lower.includes('lire') || lower.includes('read') || lower.includes('fichier')) {
      steps.push({
        id: 'step-1',
        title: 'Lire le fichier cible',
        description: 'Identifier et lire le contenu du fichier mentionné',
        status: 'pending',
        tool: 'read_file',
        args: {},
      });
    }

    if (lower.includes('écrire') || lower.includes('write') || lower.includes('créer') || lower.includes('create')) {
      steps.push({
        id: 'step-2',
        title: 'Écrire ou modifier le fichier',
        description: 'Appliquer les changements demandés sur le fichier',
        status: 'pending',
        tool: 'write_file',
        args: {},
      });
    }

    if (lower.includes('github') || lower.includes('push') || lower.includes('commit')) {
      steps.push({
        id: 'step-3',
        title: 'Pousser sur GitHub',
        description: 'Créer une branche et pousser les changements via MCP',
        status: 'pending',
        tool: 'github_create_or_update_file',
        args: {},
      });
    }

    if (lower.includes('pull request') || lower.includes('pr')) {
      steps.push({
        id: 'step-4',
        title: 'Créer une Pull Request',
        description: 'Ouvrir une PR sur le dépôt cible',
        status: 'pending',
        tool: 'github_create_pull_request',
        args: {},
      });
    }

    if (steps.length === 0) {
      steps.push({
        id: 'step-1',
        title: 'Répondre à l\'utilisateur',
        description: 'Générer une réponse textuelle directe',
        status: 'pending',
      });
    }

    return steps;
  }

  getCurrentStep(plan: AgentPlan): PlanStep | undefined {
    return plan.steps[plan.currentStepIndex];
  }

  markStepCompleted(plan: AgentPlan, stepId: string, result?: string): void {
    const step = plan.steps.find((s) => s.id === stepId);
    if (step) {
      step.status = 'completed';
      if (result) step.result = result;
    }
    plan.currentStepIndex++;
  }

  markStepFailed(plan: AgentPlan, stepId: string, error: string): void {
    const step = plan.steps.find((s) => s.id === stepId);
    if (step) {
      step.status = 'failed';
      step.result = `Erreur: ${error}`;
    }
  }

  isComplete(plan: AgentPlan): boolean {
    return plan.steps.every((s) => s.status === 'completed' || s.status === 'failed');
  }
}