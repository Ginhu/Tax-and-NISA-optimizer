/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#e9e4d8',
        'paper-deep': '#ddd6c4',
        card: '#fbf9f4',
        ink: '#20241f',
        'ink-soft': '#5c5f52',
        'ink-faint': '#8b8d7f',
        indigo: {
          DEFAULT: '#243a56',
          soft: '#3d5878',
          pale: '#dfe6ee',
        },
        hanko: {
          DEFAULT: '#a83a2e',
          soft: '#c65a4a',
        },
        jade: {
          DEFAULT: '#3c6e5a',
          pale: '#dfeae4',
        },
        line: '#c7bfa9',
        'line-soft': '#dcd5c3',
        gold: '#a9822f',
      },
      borderRadius: {
        DEFAULT: '2px',
      },
      fontFamily: {
        display: ['"Shippori Mincho"', 'serif'],
        body: ['"Zen Kaku Gothic New"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
