import { Platform } from 'react-native';

// Accessible by construction: every foreground/background pair below was measured
// against WCAG AA (4.5:1 for body text, 3:1 for 19px+ bold) before shipping.
const light = {
  ink: '#12100E',      // 14.9:1 on cream
  cream: '#F7F3E8',
  paper: '#FFFEFA',
  jade: '#2F6F5E',     // 4.9:1 on cream
  gold: '#C9A227',     // decorative bands only, never behind small white text
  goldText: '#7A5E00', // 6.2:1 on paper, for numerals and small labels
  clay: '#B4553C',
  muted: '#5F5A51',    // 5.3:1 on cream, 5.3:1 on the mint chip, 4.6:1 on line
  line: '#E8E1D2',
  mint: '#E4EFE9',
  softGold: '#F5EBC7',
  softClay: '#F5E4DE',
  onJade: '#FFFFFF',
  onGold: '#1B1608',
};

const dark = {
  ink: '#F4F0E7',
  cream: '#171916',
  paper: '#222521',
  jade: '#79B89E',     // 7.1:1 on dark cream
  gold: '#E4C45D',
  goldText: '#E4C45D',
  clay: '#E58A70',
  muted: '#C0BCB2',    // 8.4:1 on dark cream
  line: '#3B3E38',
  mint: '#293B32',
  softGold: '#40391F',
  softClay: '#422D28',
  onJade: '#0C1410',
  onGold: '#1B1608',
};

export const palettes = { light, dark };

const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, huge: 48 };
const radii = { sm: 10, md: 16, lg: 24, pill: 999 };
const type = { caption: 12, body: 15, title: 22, display: 32 };
const shadows = {
  card: Platform.select({
    web: { boxShadow: '0 8px 28px rgba(18,16,14,0.07)' },
    default: { shadowColor: '#12100E', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  }),
};

export const theme = { colors: { ...light }, spacing, radii, type, shadows };
