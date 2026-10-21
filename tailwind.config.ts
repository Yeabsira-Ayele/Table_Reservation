import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // NEW theme colours (values come from the CSS variables in app/globals.css)
        background: 'var(--background)',
        card: 'var(--card)',
        foreground: 'var(--foreground)',
        'muted-foreground': 'var(--muted-foreground)',
        border: 'var(--border)',
        primary: 'var(--primary)',
        'primary-foreground': 'var(--primary-foreground)',
        accent: 'var(--accent)',
        'on-status': 'var(--on-status)',
        success: 'var(--success)',
        danger: 'var(--danger)',
        soft: 'var(--soft)',
        // OLD names kept so existing classes still work, now pointing at the theme:
        // PREVIOUS: ink '#080f1c', field '#0b1426', line '#23324f', mut '#8b9ab8'
        ink: 'var(--background)',
        field: 'var(--background)',
        line: 'var(--border)',
        mut: 'var(--muted-foreground)',
        // Table status colours are unchanged on purpose (they match the 3D markers).
        avail: '#2ecc71',
        sel: '#3b82f6',
        booked: '#e5484d',
        unavail: '#8a8f98',
      },
      fontFamily: {
        serif: ['Georgia', 'Times New Roman', 'serif'],
        // PREVIOUS: sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;