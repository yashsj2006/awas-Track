/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#08142B',
          900: '#0F2547',
          800: '#163566',
          700: '#1E40AF',
        },
        royal: {
          600: '#2563EB',
          500: '#3B82F6',
        },
      },
    },
  },
  plugins: [],
};
