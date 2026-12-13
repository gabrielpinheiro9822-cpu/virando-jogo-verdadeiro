import React from 'react';

const STAR_5 =
  '0,-4.5 1.15,-1.45 4.4,-1.45 1.75,0.55 2.75,3.7 0,1.75 -2.75,3.7 -1.75,0.55 -4.4,-1.45 -1.15,-1.45';

export const EUROPE2_CREST_IDS: string[] = [
  // ENG 2 (13)
  'shu_eng2', 'lut_eng2', 'mid_eng2', 'wba_eng2', 'nor_eng2', 'cov_eng2', 'wat_eng2',
  'brs_eng2', 'bla_eng2', 'stk_eng2', 'hul_eng2', 'mil_eng2', 'qpr_eng2',
  // ESP 2 (11)
  'zar', 'gra_esp2', 'alm_esp2', 'cad_esp2', 'ovi_esp2', 'spg_esp2', 'eib_esp2',
  'ten_esp2', 'hue_esp2', 'bur_esp2', 'alb_esp2',
  // ITA 2 (13)
  'pal_ita', 'sam_ita2', 'sal_ita2', 'fro_ita2', 'spe_ita2', 'bar_ita2', 'bre_ita2',
  'cat_ita2', 'mod_ita2', 'ces_ita2', 'reg_ita2', 'man_ita2', 'cos_ita2',
  // GER 2 (16)
  's04', 'her_ger2', 'han_ger2', 'dus_ger2', 'kai_ger2', 'kar_ger2', 'nur_ger2',
  'pad_ger2', 'mag_ger2', 'elv_ger2', 'fur_ger2', 'dar_ger2', 'boc_ger2', 'kie_ger2',
  'bra_ger2', 'mun_ger2',
  // FRA 2 (13)
  'cle_fra2', 'gui_fra2', 'cae_fra2', 'bas_fra2', 'dun_fra2', 'lav_fra2', 'gre_fra2',
  'ann_fra2', 'rod_fra2', 'ami_fra2', 'pau_fra2', 'aja_fra2', 'tro_fra2',
  // POR 2 (12)
  'ton_por2', 'viz_por2', 'cha_por2', 'pac_por2', 'pen_por2', 'lei_por2', 'fei_por2',
  'maf_por2', 'leix_por2', 'oli_por2', 'fel_por2', 'por_b2',
  // EUR 1 (8) & EUR 2 (14)
  'pao_gre', 'rbs_aut', 'stu_aut', 'sha_ukr', 'din_cro', 'spa_cze', 'crv_srb', 'cop_den',
  'twe_eur2', 'gnk_eur2', 'usg_eur2', 'aek_eur2', 'pan_eur2', 'yb_eur2', 'bas_eur2',
  'mid_eur2', 'bod_eur2', 'mal_eur2', 'sla_eur2', 'dyn_eur2', 'par_eur2', 'fer_eur2',
];

type EuSpec = {
  shape: 'shield' | 'round' | 'oval' | 'diamond';
  pattern: 'stripes' | 'hoops' | 'sash' | 'halves' | 'solid' | 'checker';
  bg: string;
  sec: string;
  acc: string;
  code: string;
  crown?: boolean;
  starCount?: number;
  motif?: 'swords' | 'lion' | 'rose' | 'bird' | 'eagle' | 'castle' | 'bulls' | 'hammers' | 'clover';
};

const SPECS: Record<string, EuSpec> = {
  // ENG 2
  shu_eng2: { shape: 'round', pattern: 'stripes', bg: '#EE2737', sec: '#FFFFFF', acc: '#111111', code: 'SUFC', motif: 'swords' },
  lut_eng2: { shape: 'round', pattern: 'sash', bg: '#F78F1E', sec: '#002D62', acc: '#FFFFFF', code: 'LTFC' },
  mid_eng2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'MFC', motif: 'lion' },
  wba_eng2: { shape: 'shield', pattern: 'stripes', bg: '#122F67', sec: '#FFFFFF', acc: '#111111', code: 'WBA', motif: 'bird' },
  nor_eng2: { shape: 'shield', pattern: 'halves', bg: '#FFF200', sec: '#00A650', acc: '#111111', code: 'NCFC', motif: 'bird' },
  cov_eng2: { shape: 'shield', pattern: 'stripes', bg: '#38BDF8', sec: '#1E3A8A', acc: '#FFFFFF', code: 'CCFC', motif: 'eagle' },
  wat_eng2: { shape: 'shield', pattern: 'hoops', bg: '#FBEE23', sec: '#111111', acc: '#ED2127', code: 'WFC', motif: 'lion' },
  brs_eng2: { shape: 'round', pattern: 'solid', bg: '#E21A22', sec: '#FFFFFF', acc: '#111111', code: 'BCFC', motif: 'bird' },
  bla_eng2: { shape: 'round', pattern: 'halves', bg: '#009EE0', sec: '#FFFFFF', acc: '#DC2626', code: 'BRFC', motif: 'rose' },
  stk_eng2: { shape: 'shield', pattern: 'stripes', bg: '#E03A3E', sec: '#FFFFFF', acc: '#1B449C', code: 'SCFC', crown: true },
  hul_eng2: { shape: 'shield', pattern: 'stripes', bg: '#F59E0B', sec: '#111111', acc: '#FFFFFF', code: 'HCAFC', motif: 'lion' },
  mil_eng2: { shape: 'round', pattern: 'solid', bg: '#00194C', sec: '#FFFFFF', acc: '#38BDF8', code: 'MFC', motif: 'lion' },
  qpr_eng2: { shape: 'round', pattern: 'hoops', bg: '#1D5BA4', sec: '#FFFFFF', acc: '#D4AF37', code: 'QPR', crown: true },
  // ESP 2
  gra_esp2: { shape: 'shield', pattern: 'hoops', bg: '#A61B2B', sec: '#FFFFFF', acc: '#1E3A8A', code: 'GCF', crown: true },
  alm_esp2: { shape: 'shield', pattern: 'stripes', bg: '#EE1C25', sec: '#FFFFFF', acc: '#111111', code: 'UDA', motif: 'lion' },
  cad_esp2: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#1D4ED8', acc: '#FFFFFF', code: 'CAD', motif: 'castle' },
  ovi_esp2: { shape: 'oval', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'RO', crown: true },
  spg_esp2: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#FFFFFF', acc: '#1E3A8A', code: 'RSG', crown: true },
  eib_esp2: { shape: 'shield', pattern: 'stripes', bg: '#B91C1C', sec: '#1D4ED8', acc: '#FACC15', code: 'SDE', crown: true },
  ten_esp2: { shape: 'round', pattern: 'sash', bg: '#FFFFFF', sec: '#1D4ED8', acc: '#111111', code: 'CDT' },
  hue_esp2: { shape: 'shield', pattern: 'stripes', bg: '#1E3A8A', sec: '#B91C1C', acc: '#FACC15', code: 'SDH', crown: true },
  bur_esp2: { shape: 'shield', pattern: 'halves', bg: '#FFFFFF', sec: '#111111', acc: '#DC2626', code: 'BCF', crown: true },
  alb_esp2: { shape: 'shield', pattern: 'halves', bg: '#FFFFFF', sec: '#111111', acc: '#DC2626', code: 'ALBA', motif: 'eagle' },
  // ITA 2
  sal_ita2: { shape: 'shield', pattern: 'solid', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#D4AF37', code: 'USS', motif: 'lion' },
  fro_ita2: { shape: 'shield', pattern: 'sash', bg: '#FACC15', sec: '#1D4ED8', acc: '#FFFFFF', code: 'FC', motif: 'lion' },
  spe_ita2: { shape: 'round', pattern: 'halves', bg: '#FFFFFF', sec: '#111111', acc: '#D4AF37', code: 'ASC' },
  bar_ita2: { shape: 'oval', pattern: 'halves', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'BARI', motif: 'bird' },
  bre_ita2: { shape: 'shield', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'BSFC', motif: 'lion' },
  cat_ita2: { shape: 'shield', pattern: 'stripes', bg: '#FACC15', sec: '#DC2626', acc: '#111111', code: 'USCZ', motif: 'eagle' },
  mod_ita2: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#1E3A8A', acc: '#FFFFFF', code: 'MFC', motif: 'bird' },
  ces_ita2: { shape: 'shield', pattern: 'halves', bg: '#FFFFFF', sec: '#111111', acc: '#FACC15', code: 'CFC', motif: 'lion' },
  reg_ita2: { shape: 'oval', pattern: 'solid', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#1E3A8A', code: 'ACR' },
  man_ita2: { shape: 'round', pattern: 'sash', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'M1911' },
  cos_ita2: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#1D4ED8', acc: '#FFFFFF', code: 'CSC', motif: 'lion' },
  // GER 2
  her_ger2: { shape: 'round', pattern: 'stripes', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'BSC' },
  han_ger2: { shape: 'round', pattern: 'solid', bg: '#B91C1C', sec: '#FFFFFF', acc: '#16A34A', code: '96' },
  dus_ger2: { shape: 'round', pattern: 'solid', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'F95' },
  kai_ger2: { shape: 'round', pattern: 'solid', bg: '#B91C1C', sec: '#FFFFFF', acc: '#111111', code: 'FCK' },
  kar_ger2: { shape: 'round', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'KSC' },
  nur_ger2: { shape: 'oval', pattern: 'solid', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#111111', code: '1.FCN' },
  pad_ger2: { shape: 'round', pattern: 'stripes', bg: '#1D4ED8', sec: '#111111', acc: '#FFFFFF', code: 'SCP07' },
  mag_ger2: { shape: 'shield', pattern: 'halves', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'FCM' },
  elv_ger2: { shape: 'round', pattern: 'halves', bg: '#111111', sec: '#FFFFFF', acc: '#38BDF8', code: 'SVE' },
  fur_ger2: { shape: 'shield', pattern: 'hoops', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'SGF', motif: 'clover' },
  dar_ger2: { shape: 'round', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'D98', motif: 'rose' },
  boc_ger2: { shape: 'shield', pattern: 'halves', bg: '#1E3A8A', sec: '#FFFFFF', acc: '#38BDF8', code: 'VfL' },
  kie_ger2: { shape: 'round', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'KSV' },
  bra_ger2: { shape: 'round', pattern: 'solid', bg: '#FACC15', sec: '#1D4ED8', acc: '#FFFFFF', code: 'BTSV', motif: 'lion' },
  mun_ger2: { shape: 'round', pattern: 'solid', bg: '#16A34A', sec: '#111111', acc: '#FFFFFF', code: 'SCP', motif: 'eagle' },
  // FRA 2
  cle_fra2: { shape: 'shield', pattern: 'halves', bg: '#991B1B', sec: '#1E3A8A', acc: '#FFFFFF', code: 'CF63', motif: 'lion' },
  gui_fra2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'EAG' },
  cae_fra2: { shape: 'shield', pattern: 'stripes', bg: '#1D4ED8', sec: '#DC2626', acc: '#FFFFFF', code: 'SMC' },
  bas_fra2: { shape: 'shield', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'SCB', motif: 'castle' },
  dun_fra2: { shape: 'round', pattern: 'halves', bg: '#FFFFFF', sec: '#38BDF8', acc: '#111111', code: 'USLD' },
  lav_fra2: { shape: 'shield', pattern: 'sash', bg: '#F97316', sec: '#111111', acc: '#FFFFFF', code: 'SLMFC' },
  gre_fra2: { shape: 'round', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'GF38' },
  ann_fra2: { shape: 'shield', pattern: 'sash', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'FCA' },
  rod_fra2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#FACC15', acc: '#111111', code: 'RAF', motif: 'eagle' },
  ami_fra2: { shape: 'shield', pattern: 'solid', bg: '#FFFFFF', sec: '#111111', acc: '#64748B', code: 'ASC' },
  pau_fra2: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#1E3A8A', acc: '#FFFFFF', code: 'PAU', crown: true },
  aja_fra2: { shape: 'shield', pattern: 'stripes', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'ACA', motif: 'lion' },
  tro_fra2: { shape: 'shield', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'ESTAC' },
  // POR 2
  ton_por2: { shape: 'shield', pattern: 'stripes', bg: '#FACC15', sec: '#16A34A', acc: '#111111', code: 'CDT' },
  viz_por2: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#38BDF8', code: 'FCV', crown: true },
  cha_por2: { shape: 'shield', pattern: 'stripes', bg: '#7F1D1D', sec: '#1D4ED8', acc: '#FFFFFF', code: 'GDC' },
  pac_por2: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#16A34A', acc: '#FFFFFF', code: 'FCPF' },
  pen_por2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'FCP' },
  lei_por2: { shape: 'shield', pattern: 'sash', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'UDL', motif: 'castle' },
  fei_por2: { shape: 'shield', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'CDF', motif: 'castle' },
  maf_por2: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#16A34A', acc: '#FFFFFF', code: 'CDM', crown: true },
  leix_por2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'LSC' },
  oli_por2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#1E3A8A', acc: '#FFFFFF', code: 'UDO' },
  fel_por2: { shape: 'shield', pattern: 'stripes', bg: '#1D4ED8', sec: '#DC2626', acc: '#FFFFFF', code: 'FCF' },
  por_b2: { shape: 'shield', pattern: 'stripes', bg: '#003DA5', sec: '#FFFFFF', acc: '#111111', code: 'FCP B', crown: true },
  // EUR 1 & EUR 2
  pao_gre: { shape: 'shield', pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#D4AF37', code: 'PAOK', motif: 'eagle' },
  rbs_aut: { shape: 'shield', pattern: 'solid', bg: '#FFFFFF', sec: '#DB0029', acc: '#1E3A8A', code: 'RBS', motif: 'bulls' },
  stu_aut: { shape: 'round', pattern: 'halves', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'SK' },
  sha_ukr: { shape: 'oval', pattern: 'stripes', bg: '#F97316', sec: '#111111', acc: '#FFFFFF', code: 'FCSh', motif: 'hammers' },
  din_cro: { shape: 'round', pattern: 'checker', bg: '#0055A4', sec: '#FFFFFF', acc: '#DC2626', code: 'd' },
  spa_cze: { shape: 'shield', pattern: 'halves', bg: '#9B1B30', sec: '#1D4ED8', acc: '#FACC15', code: 'ACS', starCount: 3 },
  crv_srb: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#FFFFFF', acc: '#1D4ED8', code: 'CZV', starCount: 3 },
  cop_den: { shape: 'round', pattern: 'solid', bg: '#FFFFFF', sec: '#0055A4', acc: '#DC2626', code: 'FCK', motif: 'lion' },
  twe_eur2: { shape: 'shield', pattern: 'solid', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'FCT', motif: 'lion' },
  gnk_eur2: { shape: 'shield', pattern: 'halves', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'KRC' },
  usg_eur2: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#1E3A8A', acc: '#FFFFFF', code: 'USG', starCount: 1 },
  aek_eur2: { shape: 'shield', pattern: 'solid', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'AEK', motif: 'eagle' },
  pan_eur2: { shape: 'round', pattern: 'solid', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'PAO', motif: 'clover' },
  yb_eur2: { shape: 'round', pattern: 'halves', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'BSC YB', starCount: 1 },
  bas_eur2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#1D4ED8', acc: '#FACC15', code: 'FCB', starCount: 2 },
  mid_eur2: { shape: 'shield', pattern: 'solid', bg: '#111111', sec: '#DC2626', acc: '#FFFFFF', code: 'FCM', motif: 'lion' },
  bod_eur2: { shape: 'shield', pattern: 'sash', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'B/G' },
  mal_eur2: { shape: 'shield', pattern: 'stripes', bg: '#38BDF8', sec: '#FFFFFF', acc: '#D4AF37', code: 'MFF', starCount: 2 },
  sla_eur2: { shape: 'round', pattern: 'halves', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'SKS', starCount: 1 },
  dyn_eur2: { shape: 'diamond', pattern: 'solid', bg: '#FFFFFF', sec: '#1D4ED8', acc: '#FACC15', code: 'D', starCount: 2 },
  par_eur2: { shape: 'shield', pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#DC2626', code: 'FKP', starCount: 2 },
  fer_eur2: { shape: 'shield', pattern: 'stripes', bg: '#16A34A', sec: '#FFFFFF', acc: '#D4AF37', code: 'FTC', starCount: 3 },
};

function renderEuSpecial(clubId: string): React.ReactNode | null {
  switch (clubId) {
    case 'zar':
      return (
        <>
          <polygon points="22,12 26,6 32,10 38,6 42,12" fill="#D4AF37" />
          <path d="M13,14 H51 V35 C51,48 32,58 32,58 C32,58 13,48 13,35 Z" fill="#FFFFFF" stroke="#00529F" strokeWidth="2.5" />
          <path d="M16,17 H48 V34 C48,45 32,54 32,54 C32,54 16,45 16,34 Z" fill="#00529F" />
          <path d="M26,42 L28,31 L24,28 L29,22 L35,23 L37,28 L33,32 L36,42 Z" fill="#FACC15" />
          <text x="32" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">ZARAGOZA</text>
        </>
      );
    case 'pal_ita':
      return (
        <>
          <path d="M13,10 H51 V35 C51,48 32,58 32,58 C32,58 13,48 13,35 Z" fill="#F472B6" stroke="#111111" strokeWidth="2.4" />
          <path d="M32,10 H51 V35 C51,48 32,58 32,58 Z" fill="#111111" />
          <polygon points="20,25 32,19 44,25 36,34 32,44 28,34" fill="#D4AF37" stroke="#111111" strokeWidth="0.9" />
          <text x="32" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">PALERMO</text>
        </>
      );
    case 'sam_ita2':
      return (
        <>
          <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.3" />
          <rect x="13" y="25" width="38" height="4" fill="#FFFFFF" />
          <rect x="13" y="29" width="38" height="4" fill="#DC2626" />
          <rect x="13" y="33" width="38" height="4" fill="#111111" />
          <rect x="13" y="37" width="38" height="4" fill="#FFFFFF" />
          <circle cx="32" cy="33" r="8" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M29,37 L30,29 L35,30 L34,37 Z" fill="#111111" />
        </>
      );
    case 's04':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#004D9D" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
          <text x="27" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">G</text>
          <text x="41" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">04</text>
        </>
      );
    default:
      return null;
  }
}

export function renderEurope2Crest(clubId: string, uid: string): React.ReactNode | null {
  const custom = renderEuSpecial(clubId);
  if (custom) return custom;

  const s = SPECS[clubId];
  if (!s) return null;

  const starsHeader = s.starCount ? (
    <g fill="#FACC15">
      {Array.from({ length: s.starCount }).map((_, i) => {
        const dx = (i - (s.starCount! - 1) / 2) * 8;
        return <polygon key={i} points={STAR_5} transform={`translate(${32 + dx},7.5) scale(0.75)`} />;
      })}
    </g>
  ) : s.crown ? (
    <polygon points="23,11 26.5,5.5 32,9 37.5,5.5 41,11" fill="#D4AF37" />
  ) : null;

  const clipPathD =
    s.shape === 'round'
      ? 'M32,8 A25,25 0 1,1 31.9,8 Z'
      : s.shape === 'oval'
        ? 'M32,7 C46,7 53,19 53,33 C53,47 46,58 32,58 C18,58 11,47 11,33 C11,19 18,7 32,7 Z'
        : s.shape === 'diamond'
          ? 'M32,7 L55,33 L32,58 L9,33 Z'
          : 'M12,11 H52 V35 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,35 Z';

  return (
    <>
      {starsHeader}
      <defs>
        <clipPath id={`ce_${uid}`}>
          <path d={clipPathD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#ce_${uid})`}>
        <rect x="0" y="0" width="64" height="64" fill={s.bg} />
        {s.pattern === 'stripes' && (
          <>
            <rect x="15" y="0" width="7" height="64" fill={s.sec} />
            <rect x="28.5" y="0" width="7" height="64" fill={s.sec} />
            <rect x="42" y="0" width="7" height="64" fill={s.sec} />
          </>
        )}
        {s.pattern === 'hoops' && (
          <>
            <rect x="0" y="18" width="64" height="7" fill={s.sec} />
            <rect x="0" y="32" width="64" height="7" fill={s.sec} />
            <rect x="0" y="46" width="64" height="7" fill={s.sec} />
          </>
        )}
        {s.pattern === 'sash' && <polygon points="8,50 48,10 56,18 16,58" fill={s.sec} />}
        {s.pattern === 'halves' && <rect x="32" y="0" width="32" height="64" fill={s.sec} />}
        {s.pattern === 'checker' && (
          <>
            <rect x="16" y="16" width="16" height="16" fill={s.sec} />
            <rect x="32" y="32" width="16" height="16" fill={s.sec} />
            <rect x="16" y="48" width="16" height="16" fill={s.acc} />
          </>
        )}
        {s.motif === 'swords' && (
          <g stroke={s.acc} strokeWidth="2.2" strokeLinecap="round">
            <line x1="22" y1="26" x2="42" y2="14" />
            <line x1="42" y1="26" x2="22" y2="14" />
          </g>
        )}
        {s.motif === 'bulls' && (
          <g fill={s.sec}>
            <polygon points="15,24 27,21 27,26" />
            <polygon points="49,24 37,21 37,26" />
            <circle cx="32" cy="23.5" r="3.5" fill="#FACC15" />
          </g>
        )}
        {s.motif === 'clover' && (
          <g fill={s.sec}>
            <circle cx="29" cy="18" r="3" />
            <circle cx="35" cy="18" r="3" />
            <circle cx="32" cy="14" r="3" />
          </g>
        )}
        {s.motif === 'castle' && (
          <rect x="25" y="14" width="14" height="8" fill={s.acc === s.bg ? s.sec : s.acc} />
        )}
        {s.motif === 'eagle' && (
          <polygon points="20,21 32,14 44,21 37,24 32,20 27,24" fill={s.acc === s.bg ? s.sec : s.acc} />
        )}
        {s.motif === 'lion' && (
          <path d="M27,24 L29,15 L35,15 L37,20 L33,24 Z" fill={s.acc === s.bg ? s.sec : s.acc} />
        )}
        {s.motif === 'hammers' && (
          <g stroke="#FFFFFF" strokeWidth="2.2">
            <line x1="25" y1="23" x2="39" y2="14" />
            <line x1="39" y1="23" x2="25" y2="14" />
          </g>
        )}
        <rect x="13" y="28" width="38" height="12" rx="2" fill={s.bg} stroke={s.sec} strokeWidth="1.2" />
        <text
          x="32"
          y="37"
          textAnchor="middle"
          fill={s.sec === s.bg ? '#FFFFFF' : s.sec}
          fontSize={s.code.length >= 5 ? '6.4' : '8'}
          fontWeight="900"
        >
          {s.code}
        </text>
      </g>
      <path d={clipPathD} fill="none" stroke={s.sec === '#FFFFFF' ? '#FFFFFF' : s.acc} strokeWidth="2.4" />
    </>
  );
}
