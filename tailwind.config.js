/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './3en-creator.html',
    './pati.html',
    './privacy.html',
    './prywatnosc.html',
    './terms.html',
    './components/**/*.html',
    './research/**/*.html',
    './software/**/*.html',
    './js/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0a0f1d',
          card: '#111827',
          darkBg: '#0b0f19',
          cardBg: '#111827',
          emerald: '#10b981',
          cyan: '#00b4d8',
          border: '#1f2937'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  }
};
