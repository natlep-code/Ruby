import { ruby, yellow, gray } from '../cli/colors.js';

export async function cmdAgent(): Promise<void> {
  console.log(ruby('\n💎 /agent — Compétences de l\'agent'));
  console.log(gray('Outils intégrés : read_file, list_dir'));
  console.log(gray('Ajoutez des compétences via des fichiers .mcp dans le workspace ou des plugins communautaires.\n'));
}