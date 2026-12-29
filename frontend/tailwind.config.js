/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        surface: {
          base: '#0a0c10',
          panel: '#10131a',
          elevated: '#161b24',
          border: '#222938',
        },
      },
    },
  },
  plugins: [],
};
