import { ruby, yellow, gray } from '../cli/colors.js';

export async function cmdModel(): Promise<void> {
  console.log(ruby('\n💎 /model — Configuration du modèle LLM'));
  console.log(gray('Modèle actuel : ') + yellow(process.env.LLM_MODEL || 'gpt-4o-mini'));
  console.log(gray('Définissez la variable d\'environnement LLM_MODEL pour le changer.'));
  console.log(gray('Exemple : export LLM_MODEL=claude-3-5-sonnet\n'));
}