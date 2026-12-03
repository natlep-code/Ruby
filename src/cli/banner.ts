import { ruby, rubyBold, gray } from './colors.js';

const frames = ['💎','✨','💎','🔮'];

const logo = rubyBold('\n' +
  '  ╔══════════════════════════════════════════╗\n' +
  '  ║                                          ║\n' +
  '  ║      ' + frames[0] + '   R U B Y   C L I   A G E N T   ' + frames[0] + '   ║\n' +
  '  ║                                          ║\n' +
  '  ╚══════════════════════════════════════════╝\n');

export function showBanner(): void {
  console.log(logo);
  console.log(gray('  Un agent IA en ligne de commande — mascotte Ruby (pierre précieuse)'));
  console.log(gray('  Couleur principale : #E0115F\n'));
}

let animationInterval: NodeJS.Timeout | null = null;

export function startRubyAnimation(): void {
  let i = 0;
  animationInterval = setInterval(() => {
    process.stdout.write('\r' + ruby(frames[i % frames.length]) + '  L\'IA écrit...');
    i++;
  }, 200);
}

export function stopRubyAnimation(): void {
  if (animationInterval) {
    clearInterval(animationInterval);
    animationInterval = null;
    process.stdout.write('\r' + ' '.repeat(40) + '\r');
  }
}