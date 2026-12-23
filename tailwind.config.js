/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Sinhala"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // teal-700 carries white text at 5.5:1; the brief's #0D9488 (600) only reaches 3.7:1, so it is for accents
        brand: { 50: '#F0FDFA', 100: '#CCFBF1', 200: '#99F6E4', 600: '#0D9488', 700: '#0F766E', 800: '#115E59' },
        ink: { DEFAULT: '#0F172A', soft: '#1E293B' },
        canvas: '#F8FAFC',
      },
      boxShadow: {
        card: '0 1px 2px rgb(15 23 42 / 0.04), 0 4px 16px rgb(15 23 42 / 0.05)',
        lift: '0 2px 4px rgb(15 23 42 / 0.05), 0 14px 32px rgb(15 23 42 / 0.12)',
      },
    },
  },
  plugins: [],
};
