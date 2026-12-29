/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"DM Serif Display"', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#202820',
          muted: '#525B52',
          subtle: '#687167',
        },
        forest: {
          DEFAULT: '#385B45',
          hover: '#2D4B38',
          soft: '#E3EAE2',
        },
        lime: {
          soft: '#D9E5A0',
          muted: '#E8EFC4',
        },
        terracotta: {
          DEFAULT: '#C66B49',
          hover: '#B05B3C',
          soft: '#F3DFD7',
        },
        stone: {
          warm: '#EAE5D9',
          paper: '#F4F0E8',
          rule: '#CFC8B8',
          deep: '#DFD8C8',
        },
      },
    },
  },
  plugins: [],
};
