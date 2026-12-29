/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        olive: {
          canvas: '#2F3E0A',
          deep: '#243007',
          panel: '#3D4F15',
          card: '#4E6221',
          row: '#5A7029',
          line: '#6D8538',
          muted: '#B9C495',
          ink: '#1F2A06',
        },
        leaf: {
          DEFAULT: '#8CB83F',
          bright: '#9EC952',
          soft: '#DDEBB8',
        },
        cream: {
          DEFAULT: '#FAF8EE',
          paper: '#FFFFFF',
          butter: '#FBF0C9',
          border: '#E5DEC4',
        },
        warn: {
          DEFAULT: '#D97B48',
          soft: '#FBE8DC',
          ink: '#703112',
        },
      },
    },
  },
  plugins: [],
};
