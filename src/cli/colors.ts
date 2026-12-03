import chalk from 'chalk';

export const RUBY = '#E0115F';
export const RUBY_DARK = '#9B0C4B';
export const RUBY_LIGHT = '#FF4D94';

export const ruby = chalk.hex(RUBY);
export const rubyBold = chalk.hex(RUBY).bold;
export const rubyDim = chalk.hex(RUBY).dim;
export const white = chalk.white;
export const gray = chalk.gray;
export const green = chalk.green;
export const yellow = chalk.yellow;
export const red = chalk.red;
export const cyan = chalk.cyan;

export function header(text: string): string {
  return '\n' + text + '\n';
}