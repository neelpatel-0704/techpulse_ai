/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        editorial: {
          bg: '#F5F3EE',
          paper: '#ECE9E1',
          ink: '#191919',
          muted: '#77736C',
          rule: '#DCD8D0',
          accent: '#E4573D',
          olive: '#4F5D4E',
        },
      },
    },
  },
  plugins: [],
};
