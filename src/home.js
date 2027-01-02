// Everything shown when the terminal first loads. Edit this file to change the home screen.

const cat = (eyes, tail) => [
  tail ? '    |\\__/,|    )' : '    |\\__/,|   (\\',
  `  _.|${eyes}  |_` + (tail ? '  ( (' : '   ) )'),
  '-(((---(((--------',
].join('\n');

// 24 frames at 250ms = a 6 second loop. The tail swaps every 2 frames; the blink is frame 13.
const frames = Array.from({ length: 24 }, (_, i) =>
  cat(i === 13 ? '- -' : 'o o', Math.floor(i / 2) % 2));

export default {
  art: frames[0], frames,
  user: 'guest', host: 'f0rest3xplorer',
  hint: 'Type help, or tap a command below.',
  recentLabel: 'recent-posts/',
  recentCount: 5,
  bio: 'Keep exploring.',
  info: { focus: 'web and Linux privesc', editor: 'neovim' },
  links: { github: 'https://github.com/f0rest3xplorer', email: 'mailto:f0rest3xplorer@gmail.com' },
};