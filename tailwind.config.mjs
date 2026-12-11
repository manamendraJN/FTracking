/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172522', muted: '#71807b', line: '#e7ece9', canvas: '#f7f9f7',
        forest: '#1f6b55', mint: '#e8f4ed', amber: '#c48a2c', rose: '#b6534c',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 8px 28px rgba(28, 54, 43, .045)' },
    },
  },
  plugins: [],
};
