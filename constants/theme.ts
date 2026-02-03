// Finverge Professional Green Theme with Glassmorphism
export const Colors = {
  // Primary Professional Green Palette
  deepForest: '#0B3D2E',
  emerald: '#2D6A4F',
  emeraldLight: '#40916C',
  mint: '#52B788',
  mintLight: '#74C69D',
  mintPale: '#95D5B2',

  // Backgrounds
  darkCharcoal: '#1A1A1D',
  charcoal: '#25252A',
  charcoalLight: '#2F2F35',
  offWhite: '#F8F9FA',

  // Glass Effects
  glassDark: 'rgba(43, 66, 58, 0.25)',
  glassLight: 'rgba(82, 183, 136, 0.15)',
  glassBorder: 'rgba(148, 210, 178, 0.2)',
  glassHighlight: 'rgba(148, 210, 178, 0.3)',

  // Status Colors
  success: '#52B788',
  warning: '#F4A261',
  danger: '#E76F51',
  info: '#74C69D',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#B8C5BC',
  textMuted: '#7A8A82',

  // Accent
  gold: '#FFD700',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
  button: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
};

export const Shadows = {
  glow: {
    shadowColor: Colors.mint,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
};
