/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        pitch: {
          50: '#e6f4ea',
          100: '#c3e4cc',
          200: '#9dd3aa',
          300: '#6fbe83',
          400: '#42a95e',
          500: '#1f8f42',
          600: '#0A3D1C',
          700: '#082e15',
          800: '#06200f',
          900: '#031309',
        },
        trophy: {
          400: '#e5b92e',
          500: '#D4A017',
          600: '#b3860f',
          700: '#8a670b',
        },
        card: {
          DEFAULT: '#161B22',
          hover: '#1f2630',
          border: '#2a313c',
        },
        bg: {
          DEFAULT: '#0D1117',
          secondary: '#161B22',
        }
      },
      fontFamily: {
        display: ['"Chakra Petch"', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'score-flash': 'scoreFlash 0.6s ease-out',
        'marquee': 'marquee 30s linear infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(212, 160, 23, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(212, 160, 23, 0.7)' },
        },
        scoreFlash: {
          '0%': { transform: 'scale(1.5)', opacity: '0' },
          '50%': { transform: 'scale(1.1)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
      backgroundImage: {
        'pitch-pattern': "repeating-linear-gradient(90deg, rgba(10, 61, 28, 0.15) 0px, rgba(10, 61, 28, 0.15) 60px, rgba(8, 46, 21, 0.15) 60px, rgba(8, 46, 21, 0.15) 120px)",
      },
    },
  },
  plugins: [],
};
