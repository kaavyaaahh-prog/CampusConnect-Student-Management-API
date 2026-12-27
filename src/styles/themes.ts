export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  bgMain: string;
  bgSidebar: string;
  bgCard: string;
  bgElevated: string;
  bgInput: string;
  accentPrimary: string;
  accentPrimaryHover: string;
  accentSecondary: string;
  accentTertiary: string;
  accentMuted: string;
  glowSoft: string;
  textMain: string;
  textMuted: string;
  textSubtle: string;
  borderSubtle: string;
  borderStrong: string;
  buttonText: string;
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'obsidian-violet',
    name: 'Obsidian Violet',
    description: 'Deep obsidian plum layered with soft violet and luminous orchid highlights.',
    bgMain: '#100F17',
    bgSidebar: '#171522',
    bgCard: '#201D2C',
    bgElevated: '#2A263A',
    bgInput: '#14121D',
    accentPrimary: '#A78BFA',
    accentPrimaryHover: '#9061F9',
    accentSecondary: '#F0ABFC',
    accentTertiary: '#C4B5FD',
    accentMuted: 'rgba(167, 139, 250, 0.14)',
    glowSoft: 'rgba(167, 139, 250, 0.18)',
    textMain: '#F5F3FF',
    textMuted: '#A8A3B8',
    textSubtle: '#77718B',
    borderSubtle: '#343044',
    borderStrong: '#4A4461',
    buttonText: '#141021',
  },
  {
    id: 'midnight-emerald',
    name: 'Midnight Emerald',
    description: 'Deep forest obsidian paired with crisp emerald and botanical teal accents.',
    bgMain: '#09120F',
    bgSidebar: '#0E1B16',
    bgCard: '#142620',
    bgElevated: '#1C332B',
    bgInput: '#0B1612',
    accentPrimary: '#34D399',
    accentPrimaryHover: '#10B981',
    accentSecondary: '#6EE7B7',
    accentTertiary: '#2DD4BF',
    accentMuted: 'rgba(52, 211, 153, 0.14)',
    glowSoft: 'rgba(52, 211, 153, 0.16)',
    textMain: '#ECFDF5',
    textMuted: '#99B8AC',
    textSubtle: '#68877C',
    borderSubtle: '#223B32',
    borderStrong: '#33594C',
    buttonText: '#06261B',
  },
  {
    id: 'carbon-orange',
    name: 'Carbon Orange',
    description: 'Architectural carbon charcoal energized by warm burnt orange and amber.',
    bgMain: '#12100E',
    bgSidebar: '#191613',
    bgCard: '#231F1B',
    bgElevated: '#2E2924',
    bgInput: '#151210',
    accentPrimary: '#FB923C',
    accentPrimaryHover: '#F97316',
    accentSecondary: '#FDBA74',
    accentTertiary: '#F59E0B',
    accentMuted: 'rgba(251, 146, 60, 0.14)',
    glowSoft: 'rgba(251, 146, 60, 0.16)',
    textMain: '#FFF7ED',
    textMuted: '#B8ABA0',
    textSubtle: '#85786C',
    borderSubtle: '#3A322B',
    borderStrong: '#52463C',
    buttonText: '#231002',
  },
  {
    id: 'deep-plum',
    name: 'Deep Plum',
    description: 'Rich aubergine canvas matched with magenta plum and dusty rose typography.',
    bgMain: '#150B14',
    bgSidebar: '#1E101D',
    bgCard: '#291728',
    bgElevated: '#361F34',
    bgInput: '#190D18',
    accentPrimary: '#E879F9',
    accentPrimaryHover: '#D946EF',
    accentSecondary: '#F472B6',
    accentTertiary: '#C084FC',
    accentMuted: 'rgba(232, 121, 249, 0.14)',
    glowSoft: 'rgba(232, 121, 249, 0.16)',
    textMain: '#FDF4FF',
    textMuted: '#BEA2BC',
    textSubtle: '#8C6E8A',
    borderSubtle: '#422840',
    borderStrong: '#5B3958',
    buttonText: '#260828',
  },
  {
    id: 'monochrome-silver',
    name: 'Monochrome Silver',
    description: 'Refined editorial charcoal finished with brushed silver and pure zinc contrast.',
    bgMain: '#0E0E10',
    bgSidebar: '#151518',
    bgCard: '#1E1E22',
    bgElevated: '#28282E',
    bgInput: '#111114',
    accentPrimary: '#E4E4E7',
    accentPrimaryHover: '#FFFFFF',
    accentSecondary: '#A1A1AA',
    accentTertiary: '#D4D4D8',
    accentMuted: 'rgba(228, 228, 231, 0.12)',
    glowSoft: 'rgba(228, 228, 231, 0.12)',
    textMain: '#FAFAFA',
    textMuted: '#A1A1AA',
    textSubtle: '#71717A',
    borderSubtle: '#2F2F36',
    borderStrong: '#464650',
    buttonText: '#09090B',
  },
  {
    id: 'dark-cherry',
    name: 'Dark Cherry',
    description: 'Smoked burgundy surfaces paired with crisp cherry red and warm rose accents.',
    bgMain: '#14090C',
    bgSidebar: '#1D0D12',
    bgCard: '#28131A',
    bgElevated: '#351A23',
    bgInput: '#180B0F',
    accentPrimary: '#FB7185',
    accentPrimaryHover: '#F43F5E',
    accentSecondary: '#FDA4AF',
    accentTertiary: '#F87171',
    accentMuted: 'rgba(251, 113, 133, 0.15)',
    glowSoft: 'rgba(251, 113, 133, 0.17)',
    textMain: '#FFF1F2',
    textMuted: '#C4A0A7',
    textSubtle: '#8F6C73',
    borderSubtle: '#42222C',
    borderStrong: '#5C313E',
    buttonText: '#2A080F',
  },
  {
    id: 'electric-indigo',
    name: 'Electric Indigo',
    description: 'Ink-dark twilight indigo highlighted by vivid electric periwinkle and sky blue.',
    bgMain: '#0C0D1A',
    bgSidebar: '#121427',
    bgCard: '#1A1D36',
    bgElevated: '#232747',
    bgInput: '#0F1020',
    accentPrimary: '#818CF8',
    accentPrimaryHover: '#6366F1',
    accentSecondary: '#60A5FA',
    accentTertiary: '#A5B4FC',
    accentMuted: 'rgba(129, 140, 248, 0.16)',
    glowSoft: 'rgba(129, 140, 248, 0.18)',
    textMain: '#EEF2FF',
    textMuted: '#A1A8C9',
    textSubtle: '#6E7699',
    borderSubtle: '#2C3154',
    borderStrong: '#3F4675',
    buttonText: '#0E102E',
  },
  {
    id: 'forest-jade',
    name: 'Forest Jade',
    description: 'Earthy moss slate tuned with mineral jade, sage neutrals, and pale aqua.',
    bgMain: '#0A1311',
    bgSidebar: '#101C19',
    bgCard: '#172724',
    bgElevated: '#203531',
    bgInput: '#0D1715',
    accentPrimary: '#2DD4BF',
    accentPrimaryHover: '#14B8A6',
    accentSecondary: '#99F6E4',
    accentTertiary: '#86EFAC',
    accentMuted: 'rgba(45, 212, 191, 0.14)',
    glowSoft: 'rgba(45, 212, 191, 0.16)',
    textMain: '#F0FDFA',
    textMuted: '#99B8B2',
    textSubtle: '#65857F',
    borderSubtle: '#253D38',
    borderStrong: '#355750',
    buttonText: '#052622',
  },
  {
    id: 'mocha-bronze',
    name: 'Mocha Bronze',
    description: 'Espresso roasted neutrals accented by burnished bronze and champagne sand.',
    bgMain: '#120E0B',
    bgSidebar: '#1A1410',
    bgCard: '#241C16',
    bgElevated: '#30261E',
    bgInput: '#16110D',
    accentPrimary: '#D6A46E',
    accentPrimaryHover: '#C28E55',
    accentSecondary: '#E7C89E',
    accentTertiary: '#B08968',
    accentMuted: 'rgba(214, 164, 110, 0.15)',
    glowSoft: 'rgba(214, 164, 110, 0.15)',
    textMain: '#FAF4EE',
    textMuted: '#B8A89A',
    textSubtle: '#857568',
    borderSubtle: '#3B2F25',
    borderStrong: '#524234',
    buttonText: '#1F140A',
  },
  {
    id: 'arctic-frost',
    name: 'Arctic Frost',
    description: 'Glacial slate canvas illuminated by frosted ice blue and cool steel borders.',
    bgMain: '#0B1218',
    bgSidebar: '#111B24',
    bgCard: '#172531',
    bgElevated: '#203242',
    bgInput: '#0D161E',
    accentPrimary: '#7DD3FC',
    accentPrimaryHover: '#38BDF8',
    accentSecondary: '#BAE6FD',
    accentTertiary: '#93C5FD',
    accentMuted: 'rgba(125, 211, 252, 0.14)',
    glowSoft: 'rgba(125, 211, 252, 0.16)',
    textMain: '#F0F9FF',
    textMuted: '#9FB6C7',
    textSubtle: '#6B8498',
    borderSubtle: '#26394A',
    borderStrong: '#385269',
    buttonText: '#08263A',
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    description: 'Dusk mahogany tones warmed by coral peach and golden apricot highlights.',
    bgMain: '#140D0E',
    bgSidebar: '#1D1314',
    bgCard: '#281B1D',
    bgElevated: '#352427',
    bgInput: '#181011',
    accentPrimary: '#FF8A7A',
    accentPrimaryHover: '#F96B59',
    accentSecondary: '#FBBF24',
    accentTertiary: '#FDA4AF',
    accentMuted: 'rgba(255, 138, 122, 0.15)',
    glowSoft: 'rgba(255, 138, 122, 0.16)',
    textMain: '#FFF5F3',
    textMuted: '#C2A8A4',
    textSubtle: '#8E7470',
    borderSubtle: '#422D2F',
    borderStrong: '#5C3F42',
    buttonText: '#2A0E0A',
  },
  {
    id: 'cyber-lime',
    name: 'Cyber Lime',
    description: 'Tactical matte obsidian balanced by electric chartreuse lime and cool sage.',
    bgMain: '#0C100A',
    bgSidebar: '#12180F',
    bgCard: '#1A2215',
    bgElevated: '#232F1D',
    bgInput: '#0F140D',
    accentPrimary: '#A3E635',
    accentPrimaryHover: '#84CC16',
    accentSecondary: '#BEF264',
    accentTertiary: '#34D399',
    accentMuted: 'rgba(163, 230, 53, 0.14)',
    glowSoft: 'rgba(163, 230, 53, 0.15)',
    textMain: '#F7FEE7',
    textMuted: '#A8B59B',
    textSubtle: '#738268',
    borderSubtle: '#2D3A25',
    borderStrong: '#405334',
    buttonText: '#162304',
  },
];

export const DEFAULT_THEME_ID = 'obsidian-violet';

export function getThemeById(id: string): ThemeDefinition {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function applyThemeToDocument(theme: ThemeDefinition): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme.id);
  root.style.setProperty('--bg-main', theme.bgMain);
  root.style.setProperty('--bg-sidebar', theme.bgSidebar);
  root.style.setProperty('--bg-card', theme.bgCard);
  root.style.setProperty('--bg-elevated', theme.bgElevated);
  root.style.setProperty('--bg-input', theme.bgInput);
  root.style.setProperty('--accent-primary', theme.accentPrimary);
  root.style.setProperty('--accent-primary-hover', theme.accentPrimaryHover);
  root.style.setProperty('--accent-secondary', theme.accentSecondary);
  root.style.setProperty('--accent-tertiary', theme.accentTertiary);
  root.style.setProperty('--accent-muted', theme.accentMuted);
  root.style.setProperty('--glow-soft', theme.glowSoft);
  root.style.setProperty('--text-main', theme.textMain);
  root.style.setProperty('--text-muted', theme.textMuted);
  root.style.setProperty('--text-subtle', theme.textSubtle);
  root.style.setProperty('--border-subtle', theme.borderSubtle);
  root.style.setProperty('--border-strong', theme.borderStrong);
  root.style.setProperty('--button-text', theme.buttonText);
}
