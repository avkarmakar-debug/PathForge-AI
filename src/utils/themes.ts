export type ThemeId =
  | 'lavender-press'
  | 'newsprint'
  | 'night-edition'
  | 'gazette-mono'
  | 'swiss-poster'
  | 'forest-ochre'
  | 'riso-pastel'
  | 'oxford-ledger'
  | 'blueprint-cyanotype'
  | 'midnight-cobalt'
  | 'okabe-ito';

export interface ChartPalette {
  paper: string;
  paperRaised: string;
  ink: string;
  ink2: string;
  ink3: string;
  rule: string;
  band: string;
  white: string;
  violet: string;
  violetInk: string;
  vermilion: string;
  vermilionInk: string;
  magenta: string;
  neutralData: string;
  isDark: boolean;
}

export interface FolioThemeDefinition {
  id: ThemeId;
  name: string;
  desc: string;
  palette: ChartPalette;
}

export const DEFAULT_THEME_ID: ThemeId = 'lavender-press';
export const THEME_STORAGE_KEY = 'pathforge_theme_v1';

export const FOLIO_THEMES: FolioThemeDefinition[] = [
  {
    id: 'lavender-press',
    name: 'Lavender Press',
    desc: 'The house edition: violet masthead, lilac stock, vermilion signal.',
    palette: {
      paper: '#E8E6EF',
      paperRaised: '#F4F3F8',
      ink: '#121116',
      ink2: '#4A4752',
      ink3: '#625F6B',
      rule: '#B8B4C4',
      band: '#6C50F6',
      white: '#FFFFFF',
      violet: '#7C63FF',
      violetInk: '#5A3BE6',
      vermilion: '#E2492C',
      vermilionInk: '#B5321A',
      magenta: '#C04BD9',
      neutralData: '#CFCBD9',
      isDark: false,
    },
  },
  {
    id: 'newsprint',
    name: 'Newsprint',
    desc: 'Warm uncoated stock, black masthead, cobalt and brick inks.',
    palette: {
      paper: '#F0EADB',
      paperRaised: '#F8F4EA',
      ink: '#1A1714',
      ink2: '#4A4239',
      ink3: '#655B4F',
      rule: '#C9BEA9',
      band: '#1A1714',
      white: '#F0EADB',
      violet: '#2C4F8C',
      violetInk: '#2C4F8C',
      vermilion: '#B23A1E',
      vermilionInk: '#9E3219',
      magenta: '#8C6A1C',
      neutralData: '#D6CDBB',
      isDark: false,
    },
  },
  {
    id: 'night-edition',
    name: 'Night Edition',
    desc: 'Charcoal pages and an amber masthead for after-hours reading.',
    palette: {
      paper: '#121318',
      paperRaised: '#1C1E25',
      ink: '#ECEAF2',
      ink2: '#B9B6C4',
      ink3: '#9893A3',
      rule: '#3A3C47',
      band: '#F2B84B',
      white: '#121318',
      violet: '#8FA2FF',
      violetInk: '#A9B6FF',
      vermilion: '#FF7A59',
      vermilionInk: '#FF8F73',
      magenta: '#E58AF0',
      neutralData: '#3A3C47',
      isDark: true,
    },
  },
  {
    id: 'gazette-mono',
    name: 'Gazette Mono',
    desc: 'Black on white; greys carry the data, labels carry the meaning.',
    palette: {
      paper: '#FFFFFF',
      paperRaised: '#F4F4F4',
      ink: '#0A0A0A',
      ink2: '#3D3D3D',
      ink3: '#595959',
      rule: '#BDBDBD',
      band: '#0A0A0A',
      white: '#FFFFFF',
      violet: '#4A4A4A',
      violetInk: '#0A0A0A',
      vermilion: '#8C8C8C',
      vermilionInk: '#4A4A4A',
      magenta: '#6B6B6B',
      neutralData: '#E0E0E0',
      isDark: false,
    },
  },
  {
    id: 'swiss-poster',
    name: 'Swiss Poster',
    desc: 'International Style red and black with one cobalt counterpoint.',
    palette: {
      paper: '#F3F1EC',
      paperRaised: '#FBFAF7',
      ink: '#111111',
      ink2: '#3F3F3F',
      ink3: '#5E5E5E',
      rule: '#C4C1BA',
      band: '#D7141A',
      white: '#FFFFFF',
      violet: '#D7141A',
      violetInk: '#B5101A',
      vermilion: '#1E4FD6',
      vermilionInk: '#1A44B8',
      magenta: '#808080',
      neutralData: '#D9D6CF',
      isDark: false,
    },
  },
  {
    id: 'forest-ochre',
    name: 'Forest & Ochre',
    desc: 'Field-guide greens, ochre and rust on oat-coloured paper.',
    palette: {
      paper: '#EAE6D6',
      paperRaised: '#F4F1E6',
      ink: '#18201A',
      ink2: '#3F4A40',
      ink3: '#58625A',
      rule: '#BDB89F',
      band: '#24432E',
      white: '#F4F1E6',
      violet: '#3B7A4B',
      violetInk: '#2C6339',
      vermilion: '#8F5B06',
      vermilionInk: '#835406',
      magenta: '#A5432A',
      neutralData: '#D3CDB6',
      isDark: false,
    },
  },
  {
    id: 'riso-pastel',
    name: 'Riso Pastel',
    desc: 'Two-drum risograph: fluoro pink and medium blue on cream.',
    palette: {
      paper: '#F7F2E8',
      paperRaised: '#FDFAF4',
      ink: '#22203A',
      ink2: '#4C4864',
      ink3: '#625E7A',
      rule: '#D9CFE0',
      band: '#D6246E',
      white: '#FFFFFF',
      violet: '#0074BE',
      violetInk: '#005E9C',
      vermilion: '#D6246E',
      vermilionInk: '#B01A58',
      magenta: '#007F78',
      neutralData: '#E3DCEB',
      isDark: false,
    },
  },
  {
    id: 'oxford-ledger',
    name: 'Oxford Ledger',
    desc: 'Academic prestige: archival ivory, Oxford navy masthead, crimson ink.',
    palette: {
      paper: '#F4F1EA',
      paperRaised: '#FAF8F3',
      ink: '#141C2B',
      ink2: '#3A455A',
      ink3: '#576277',
      rule: '#C5BFB2',
      band: '#162A45',
      white: '#FAF8F3',
      violet: '#284B7E',
      violetInk: '#1E3D6B',
      vermilion: '#A3262A',
      vermilionInk: '#8B1E22',
      magenta: '#9A7418',
      neutralData: '#D5D0C5',
      isDark: false,
    },
  },
  {
    id: 'blueprint-cyanotype',
    name: 'Blueprint Cyanotype',
    desc: 'Engineering studio: drafting vellum, Prussian blue, coral callouts.',
    palette: {
      paper: '#ECF2F8',
      paperRaised: '#F6F9FD',
      ink: '#0D1E33',
      ink2: '#334B68',
      ink3: '#4F6887',
      rule: '#B4C5D8',
      band: '#0E4D8A',
      white: '#FFFFFF',
      violet: '#0277BD',
      violetInk: '#015A91',
      vermilion: '#D9482B',
      vermilionInk: '#AD331A',
      magenta: '#00838F',
      neutralData: '#C8D6E6',
      isDark: false,
    },
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight Cobalt',
    desc: 'Cool obsidian dark mode with sky-cyan masthead and cobalt telemetry.',
    palette: {
      paper: '#0D1117',
      paperRaised: '#161B22',
      ink: '#F0F6FC',
      ink2: '#B3C0CF',
      ink3: '#8B98A8',
      rule: '#30363D',
      band: '#38BDF8',
      white: '#0D1117',
      violet: '#58A6FF',
      violetInk: '#79C0FF',
      vermilion: '#FF7B72',
      vermilionInk: '#FFA198',
      magenta: '#3FB950',
      neutralData: '#30363D',
      isDark: true,
    },
  },
  {
    id: 'okabe-ito',
    name: 'Okabe-Ito Universal',
    desc: 'Colorblind-safe WCAG AAA contrast with scientific blue-orange inks.',
    palette: {
      paper: '#FFFFFF',
      paperRaised: '#F6F7F9',
      ink: '#0A0A0A',
      ink2: '#2D3138',
      ink3: '#4A505B',
      rule: '#B6BCC6',
      band: '#005A8D',
      white: '#FFFFFF',
      violet: '#0072B2',
      violetInk: '#005A8D',
      vermilion: '#D55E00',
      vermilionInk: '#9E4300',
      magenta: '#009E73',
      neutralData: '#D5DAE0',
      isDark: false,
    },
  },
];

export function resolveThemeId(raw?: string | null): ThemeId {
  const match = FOLIO_THEMES.find((t) => t.id === raw);
  return match ? match.id : DEFAULT_THEME_ID;
}

export function getThemeDefinition(themeId: ThemeId): FolioThemeDefinition {
  return (
    FOLIO_THEMES.find((t) => t.id === themeId) || FOLIO_THEMES[0]
  );
}

export function getChartPalette(themeId: ThemeId): ChartPalette {
  return getThemeDefinition(themeId).palette;
}
