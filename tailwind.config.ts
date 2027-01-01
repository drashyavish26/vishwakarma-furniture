import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F7F4EF',
          secondary: '#EFEAE2',
        },
        espresso: {
          DEFAULT: '#14110E',
          light: '#241E18',
        },
        teak: {
          DEFAULT: '#8B6730',
          light: '#A8824A',
          dark: '#6B4D20',
        },
        champagne: {
          DEFAULT: '#C59B5F',
          light: '#D4B07A',
          dark: '#A8824A',
        },
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
