/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'navy': {
          300: '#8FC7FF',
          700: '#1e3a5f',
          800: '#053975',
          900: '#032d61',
          950: '#021A3C',
        },
        'yellow': {
          400: '#FFD700',
          500: '#E6C200',
        },
        // Tokens do sistema de cor usados pelas páginas Clube, Sócios, Loja,
        // Contactos, etc. `gold-400` é o mesmo dourado que `yellow-400`.
        'gold': {
          50: '#FFFBEA',
          100: '#FFF4C2',
          200: '#FFE98A',
          300: '#FFE04D',
          400: '#FFD700',
          500: '#E6BE00',
          600: '#B8890B',
          700: '#8C6708',
          800: '#6B4E06',
          900: '#4A3604',
        },
        'ink': '#010B1C',
        // Kit Nova Época: texto secundário e linhas sobre fundo claro
        'mut': '#4a5873',
        'line': '#dfe5ef',
        'paper': '#FFFFFF',
        'bone': {
          DEFAULT: '#F4F6FA',
          100: '#F9FAFC',
          200: '#E6EAF2',
          300: '#D3DAE7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Oswald', 'sans-serif'],
        cup: ['Barlow Condensed', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-in-out',
        'fade-in-down': 'fade-in-down 0.6s ease-out forwards',
        'fade-in-up': 'fade-in-up 0.8s ease-out forwards',
        'loading-progress': 'loading-progress 2.5s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'slide-left': 'slide-left 0.8s ease-out forwards',
        'slide-right': 'slide-right 0.8s ease-out forwards',
        // Faixa de patrocinadores do rodapé: a duração vem da largura (QuemApoia.tsx)
        'faixa': 'faixa var(--dur, 60s) linear infinite',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-in-down': {
          '0%': { opacity: '0', transform: 'translateY(-30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'loading-progress': {
          '0%': { transform: 'scaleX(0)', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { transform: 'scaleX(1)', opacity: '0' },
        },
        'slide-left': {
          '0%': { width: '0' },
          '100%': { width: '32px' },
        },
        'slide-right': {
          '0%': { width: '0' },
          '100%': { width: '32px' },
        },
        // Duas voltas iguais: recuar meia largura deixa a segunda onde estava a primeira
        'faixa': {
          to: { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}
