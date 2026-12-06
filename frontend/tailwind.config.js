/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          900: '#0B3B2E',
          700: '#136149',
          600: '#1A7A5A',
          500: '#22936B',
          100: '#DDF1E8',
          50: '#EFF8F4',
        },
        canvas: '#F3F7F5',
        surface: '#FFFFFF',
        line: '#E3EBE7',
        ink: {
          DEFAULT: '#10211B',
          muted: '#64766E',
          subtle: '#93A39C',
        },
        income: '#1E9D6B',
        danger: '#D9534F',
        warning: '#E0A21B',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,33,27,.04), 0 8px 24px rgba(16,33,27,.06)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        card: '1.25rem',
      },
    },
  },
  plugins: [],
};
