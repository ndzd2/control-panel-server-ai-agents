/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0a0a0a',
        surface: '#111111',
        card: '#160808',
        'border-default': '#2d0a0a',
        'border-hover': '#6b0f0f',
        accent: '#DC143C',
        'accent-dark': '#8B0000',
        'accent-glow': 'rgba(220,20,60,0.3)',
        'text-primary': '#F5F5F5',
        'text-muted': '#888888',
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
      },
      keyframes: {
        'pulse-red': {
          '0%, 100%': {
            boxShadow: '0 0 4px 1px rgba(220,20,60,0.4)',
          },
          '50%': {
            boxShadow: '0 0 12px 4px rgba(220,20,60,0.8)',
          },
        },
        'slide-in': {
          '0%': {
            opacity: '0',
            transform: 'translateY(20px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        'glow-border': {
          '0%, 100%': {
            boxShadow: '0 0 5px rgba(220,20,60,0.3), inset 0 0 5px rgba(220,20,60,0.1)',
          },
          '50%': {
            boxShadow: '0 0 20px rgba(220,20,60,0.6), inset 0 0 10px rgba(220,20,60,0.2)',
          },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        flicker: {
          '0%, 95%, 100%': { opacity: '1' },
          '96%': { opacity: '0.6' },
          '97%': { opacity: '1' },
          '98%': { opacity: '0.4' },
          '99%': { opacity: '1' },
        },
        'dot-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(0.85)' },
        },
        'bar-fill': {
          '0%': { width: '0%' },
          '100%': { width: 'var(--bar-width)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'pulse-red': 'pulse-red 2s ease-in-out infinite',
        'slide-in': 'slide-in 0.4s ease-out both',
        'glow-border': 'glow-border 2s ease-in-out infinite',
        scanline: 'scanline 8s linear infinite',
        flicker: 'flicker 4s ease-in-out infinite',
        'dot-pulse': 'dot-pulse 1.5s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.35s ease-out both',
        'toast-in': 'toast-in 0.3s ease-out both',
      },
    },
  },
  plugins: [],
}
