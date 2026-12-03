import { ruby, yellow, gray } from '../cli/colors.js';

export async function cmdProvider(): Promise<void> {
  console.log(ruby('\n💎 /provider — Fournisseur LLM'));
  console.log(gray('Base URL : ') + yellow(process.env.LLM_BASE_URL || 'https://api.openai.com'));
  console.log(gray('Définissez LLM_BASE_URL et LLM_API_KEY pour changer de fournisseur.\n'));
}