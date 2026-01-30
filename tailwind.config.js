/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // SAMI-AEC Brand Colors
        'aec': {
          'primary': '#0a1628',
          'secondary': '#1a2d4a',
          'dark': '#061020',
          'accent': '#00a0e3',
          'accent-light': '#4dc3f7',
          'accent-dark': '#0080b8',
          'gold': '#c9a227',
          'gold-light': '#d4af37',
          'green': '#00b050',
          'green-light': '#00c853',
          'text': '#ffffff',
          'text-muted': '#8899aa',
          'border': 'rgba(0, 160, 227, 0.2)',
        },
      },
      fontFamily: {
        'display': ['Inter', 'sans-serif'],
        'body': ['Inter', 'Roboto', 'sans-serif'],
      },
      backgroundImage: {
        'aec-gradient': 'linear-gradient(180deg, #0a1628 0%, #0d1e36 50%, #0a1628 100%)',
        'aec-card': 'linear-gradient(135deg, rgba(26, 45, 74, 0.8) 0%, rgba(10, 22, 40, 0.9) 100%)',
        'aec-button': 'linear-gradient(135deg, #00a0e3 0%, #0080b8 100%)',
      },
      boxShadow: {
        'aec': '0 4px 20px rgba(0, 0, 0, 0.3), 0 0 40px rgba(0, 160, 227, 0.05)',
        'aec-hover': '0 8px 30px rgba(0, 0, 0, 0.4), 0 0 60px rgba(0, 160, 227, 0.1)',
        'aec-glow': '0 0 20px rgba(0, 160, 227, 0.3)',
      },
    },
  },
  plugins: [],
}
