/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#C6A46C',
          light: '#DFC79C',
          soft: '#EFE3CC',
          dark: '#A48249',
        },
        bronze: {
          DEFAULT: '#8E6D43',
          deep: '#6D5231',
        },
        ivory: {
          DEFAULT: '#F5EFE6',
          warm: '#FCFBF8',
          deep: '#EFE7DA',
        },
        beige: {
          DEFAULT: '#E9DFD1',
          muted: '#D9CCB9',
        },
        charcoal: {
          DEFAULT: '#1E1D1B',
          soft: '#2C2A26',
          light: '#3D3A34',
        },
        graphite: {
          DEFAULT: '#5B564E',
          muted: '#7E786E',
        },
        status: {
          sage: '#4E6E58',
          amber: '#A87932',
          rose: '#9E4A4A',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.18em',
        widecaps: '0.24em',
      },
      boxShadow: {
        editorial: '0 24px 60px -24px rgba(30, 29, 27, 0.16)',
        card: '0 12px 32px -16px rgba(30, 29, 27, 0.10)',
        gold: '0 14px 36px -14px rgba(198, 164, 108, 0.42)',
      },
      backgroundImage: {
        'editorial-grain':
          'radial-gradient(rgba(142, 109, 67, 0.06) 1px, transparent 0)',
      },
    },
  },
  plugins: [],
};
