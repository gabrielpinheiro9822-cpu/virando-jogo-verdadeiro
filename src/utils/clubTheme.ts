import { Club } from '../types/game';

export interface ClubTheme {
  primary: string;
  secondary: string;
  accent: string;
  canvasBg: string; // Soft tinted club canvas for main Brasfoot workspace
  panelBg: string; // Box interior tint matching club
  headerBarBg: string; // Strong club header bar (Próximo Jogo / Jogador)
  headerBarText: string;
  secondaryBarBg: string; // Secondary club header bar (e.g. player inspector)
  secondaryBarText: string;
  titleText: string; // Club name & main headings on canvasBg
  subtitleText: string; // Coach name / secondary accent on canvasBg
  borderColor: string;
  meterFill: string;
  primaryButtonBg: string;
  primaryButtonText: string;
  badgeBg: string;
  badgeText: string;
}

function parseHex(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [14, 116, 144];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

function mixColors(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return toHex(r1 * (1 - w) + r2 * w, g1 * (1 - w) + g2 * w, b1 * (1 - w) + b2 * w);
}

function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function ensureDarkTextOnLight(candidate: string, bg: string, fallback = '#0F172A'): string {
  if (getContrastRatio(candidate, bg) >= 4.5) return candidate;
  // Darken candidate progressively until >= 4.5:1 contrast
  for (let w = 0.25; w <= 0.9; w += 0.15) {
    const darkened = mixColors(candidate, '#05080D', w);
    if (getContrastRatio(darkened, bg) >= 4.8) return darkened;
  }
  return fallback;
}

function ensureDarkBar(color: string): string {
  const lum = getRelativeLuminance(color);
  if (lum < 0.28) return color;
  return mixColors(color, '#090D14', 0.62);
}

export function getClubTheme(club: Club | null | undefined): ClubTheme {
  if (!club) {
    return {
      primary: '#0A3080',
      secondary: '#6B0F12',
      accent: '#10B981',
      canvasBg: '#64B5E6',
      panelBg: '#83CCF2',
      headerBarBg: '#6B0F12',
      headerBarText: '#FFFFFF',
      secondaryBarBg: '#0A3080',
      secondaryBarText: '#FFFFFF',
      titleText: '#0A3080',
      subtitleText: '#6B0F12',
      borderColor: '#1E293B',
      meterFill: '#B9DDF5',
      primaryButtonBg: '#047857',
      primaryButtonText: '#FFFFFF',
      badgeBg: '#0B1117',
      badgeText: '#FFFFFF',
    };
  }

  const rawPrimary = club.crest?.primaryColor || club.kits?.home?.primaryColor || '#0A3080';
  const rawSecondary = club.crest?.secondaryColor || club.kits?.home?.secondaryColor || '#1E293B';
  const rawAccent = club.crest?.accentColor || club.kits?.home?.accentColor || '#F59E0B';

  // Pick a strong non-white primary color if the club's primary is pure white/very pale
  const primaryLum = getRelativeLuminance(rawPrimary);
  const secondaryLum = getRelativeLuminance(rawSecondary);
  const chromaticBase = primaryLum > 0.72 && secondaryLum < 0.7 ? rawSecondary : rawPrimary;
  const altBase = primaryLum > 0.72 && secondaryLum < 0.7 ? rawAccent : rawSecondary;

  // Classic Brasfoot airy tinted canvas derived directly from the club's colors!
  // White mix keeps the screen comfortable, energetic, and 100% legible for dark text
  const canvasBg = mixColors(chromaticBase, '#E8F1F8', 0.62);
  const panelBg = mixColors(chromaticBase, '#FFFFFF', 0.74);
  const meterFill = mixColors(chromaticBase, '#FFFFFF', 0.56);

  // Strong header bar colors (for Próximo Jogo and Jogador Selecionado)
  const headerBarBg = ensureDarkBar(chromaticBase);
  const secondaryBarCandidate =
    getContrastRatio(altBase, headerBarBg) > 1.25 && getRelativeLuminance(altBase) < 0.65
      ? ensureDarkBar(altBase)
      : mixColors(headerBarBg, '#111827', 0.35);

  const titleText = ensureDarkTextOnLight(chromaticBase, canvasBg, '#0F172A');
  const subtitleText = ensureDarkTextOnLight(
    secondaryLum < 0.65 ? rawSecondary : rawAccent,
    canvasBg,
    '#334155'
  );

  const primaryButtonBg = ensureDarkBar(chromaticBase);
  const borderColor = ensureDarkTextOnLight(chromaticBase, canvasBg, '#1E293B');

  return {
    primary: rawPrimary,
    secondary: rawSecondary,
    accent: rawAccent,
    canvasBg,
    panelBg,
    headerBarBg,
    headerBarText: '#FFFFFF',
    secondaryBarBg: secondaryBarCandidate,
    secondaryBarText: '#FFFFFF',
    titleText,
    subtitleText,
    borderColor,
    meterFill,
    primaryButtonBg,
    primaryButtonText: '#FFFFFF',
    badgeBg: ensureDarkBar(chromaticBase),
    badgeText: '#FFFFFF',
  };
}
