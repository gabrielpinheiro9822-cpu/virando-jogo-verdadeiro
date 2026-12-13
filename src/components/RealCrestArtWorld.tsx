import React from 'react';

const STAR_5 =
  '0,-4.5 1.15,-1.45 4.4,-1.45 1.75,0.55 2.75,3.7 0,1.75 -2.75,3.7 -1.75,0.55 -4.4,-1.45 -1.15,-1.45';

export const WORLD_CREST_IDS: string[] = [
  // WOR 1 (20)
  'alah_egy', 'wyd_mar', 'esp_tun', 'mam_rsa', 'zam_egy', 'ame_mex', 'mty_mex', 'tig_mex',
  'cruz_mex', 'pach_mex', 'chiv_mex', 'tol_mex', 'leon_mex', 'ura_jpn', 'kobe_jpn', 'mar_jpn',
  'uls_kor', 'ain_uae', 'als_qat', 'auk_nzl',
  // WOR 2 (14)
  'kaw_wor2', 'yok_wor2', 'jeo_wor2', 'poh_wor2', 'pum_wor2', 'nec_wor2', 'raj_wor2',
  'pyr_wor2', 'orl_wor2', 'kai_wor2', 'duha_wor2', 'shab_wor2', 'syd_wor2', 'mel_wor2',
  // USA 2 (12)
  'lou_usa2', 'sac_usa2', 'phx_usa2', 'sa_usa2', 'tam_usa2', 'ind_usa2', 'chs_usa2',
  'nm_usa2', 'oc_usa2', 'el_usa2', 'col_usa2', 'det_usa2',
  // KSA 2 (9)
  'tai_ksa2', 'ada_ksa2', 'bat_ksa2', 'ara_ksa2', 'ain_ksa2', 'jab_ksa2', 'naj_ksa2',
  'oha_ksa2', 'jed_ksa2',
];

function renderWorldSpecial(clubId: string, uid: string): React.ReactNode | null {
  switch (clubId) {
    case 'alah_egy':
      return (
        <>
          <g fill="#D4AF37">
            <polygon points={STAR_5} transform="translate(20,7.5) scale(0.75)" />
            <polygon points={STAR_5} transform="translate(28,7) scale(0.75)" />
            <polygon points={STAR_5} transform="translate(36,7) scale(0.75)" />
            <polygon points={STAR_5} transform="translate(44,7.5) scale(0.75)" />
          </g>
          <path d="M13,12 H51 V35 C51,48 32,58.5 32,58.5 C32,58.5 13,48 13,35 Z" fill="#DC2626" stroke="#111111" strokeWidth="2.4" />
          <path d="M13,12 H51 V21 H13 Z" fill="#111111" />
          <polygon points="21,30 32,23 43,30 36,37 32,46 28,37" fill="#D4AF37" />
          <text x="32" y="18.5" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">AL AHLY</text>
          <text x="32" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="5.8" fontWeight="900">1907</text>
        </>
      );

    case 'zam_egy':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.8" />
          <rect x="9" y="25" width="46" height="4.5" fill="#DC2626" />
          <rect x="9" y="33" width="46" height="4.5" fill="#DC2626" />
          <path d="M27,20 L35,23 L29,28 L33,44" fill="none" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M25,18 Q36,20 28,29" fill="none" stroke="#111111" strokeWidth="1.5" />
          <text x="32" y="51" textAnchor="middle" fill="#111111" fontSize="5.5" fontWeight="900">ZAMALEK</text>
        </>
      );

    case 'ame_mex':
      return (
        <>
          <circle cx="32" cy="32" r="25" fill="#FDE047" stroke="#1E3A8A" strokeWidth="3" />
          <ellipse cx="32" cy="32" rx="11" ry="24" fill="none" stroke="#1E3A8A" strokeWidth="1.4" />
          <line x1="8" y1="32" x2="56" y2="32" stroke="#1E3A8A" strokeWidth="1.4" />
          <line x1="12" y1="22" x2="52" y2="22" stroke="#1E3A8A" strokeWidth="1.1" />
          <line x1="12" y1="42" x2="52" y2="42" stroke="#1E3A8A" strokeWidth="1.1" />
          <text x="32" y="38.5" textAnchor="middle" fill="#DC2626" stroke="#1E3A8A" strokeWidth="0.7" fontSize="18" fontWeight="900">CA</text>
        </>
      );

    case 'mty_mex':
      return (
        <>
          <defs>
            <clipPath id={`cw_${uid}`}>
              <path d="M12,10 H52 V35 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,35 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#cw_${uid})`}>
            <rect x="0" y="0" width="64" height="64" fill="#0B2344" />
            <rect x="16" y="25" width="7" height="36" fill="#FFFFFF" />
            <rect x="28.5" y="25" width="7" height="36" fill="#FFFFFF" />
            <rect x="41" y="25" width="7" height="36" fill="#FFFFFF" />
            <rect x="12" y="10" width="40" height="15" fill="#0B2344" />
            <text x="32" y="21" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">CFM</text>
          </g>
          <path d="M12,10 H52 V35 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,35 Z" fill="none" stroke="#60A5FA" strokeWidth="2.3" />
        </>
      );

    case 'tig_mex':
      return (
        <>
          <path d="M12,10 H52 V35 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,35 Z" fill="#FACC15" stroke="#1D4ED8" strokeWidth="2.6" />
          <rect x="14" y="13" width="36" height="10" fill="#1D4ED8" />
          <text x="32" y="20.5" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">TIGRES</text>
          <circle cx="32" cy="37" r="10.5" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
          <text x="32" y="40.5" textAnchor="middle" fill="#1D4ED8" fontSize="9" fontWeight="900">UANL</text>
        </>
      );

    case 'cruz_mex':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="17" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />
          <rect x="29.5" y="19" width="5" height="26" fill="#1D4ED8" />
          <rect x="19" y="29.5" width="26" height="5" fill="#1D4ED8" />
          <text x="32" y="12.5" textAnchor="middle" fill="#FFFFFF" fontSize="4.8" fontWeight="900">CRUZ AZUL</text>
        </>
      );

    case 'chiv_mex':
      return (
        <>
          <defs>
            <clipPath id={`cw_${uid}`}>
              <path d="M12,11 H52 V35 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,35 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#cw_${uid})`}>
            <rect x="0" y="0" width="64" height="64" fill="#DC2626" />
            <rect x="17" y="11" width="7" height="48" fill="#FFFFFF" />
            <rect x="28.5" y="11" width="7" height="48" fill="#FFFFFF" />
            <rect x="40" y="11" width="7" height="48" fill="#FFFFFF" />
            <circle cx="32" cy="33" r="11" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.6" />
            <text x="32" y="36.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">CHIVAS</text>
          </g>
          <path d="M12,11 H52 V35 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,35 Z" fill="none" stroke="#1E3A8A" strokeWidth="2.4" />
        </>
      );

    case 'pum_wor2':
      return (
        <>
          <path d="M12,10 H52 V35 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,35 Z" fill="#1E3A8A" stroke="#D4AF37" strokeWidth="2.6" />
          <path d="M21,25 Q32,16 43,25 L41,38 L32,46 L23,38 Z" fill="#D4AF37" />
          <circle cx="27" cy="28" r="2.2" fill="#1E3A8A" />
          <circle cx="37" cy="28" r="2.2" fill="#1E3A8A" />
          <polygon points="32,31 29,36 35,36" fill="#1E3A8A" />
        </>
      );

    case 'ura_jpn':
      return (
        <>
          <polygon points="32,7 54,32 32,57 10,32" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.4" />
          <polygon points="32,14 47,32 32,50 17,32" fill="#FFFFFF" />
          <polygon points="32,20 41,32 32,44 23,32" fill="#111111" />
          <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">URAWA</text>
        </>
      );

    case 'orl_wor2':
      return (
        <>
          <circle cx="32" cy="32" r="25" fill="#111111" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="32" cy="28" r="8" fill="#FFFFFF" />
          <line x1="20" y1="44" x2="44" y2="33" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <line x1="44" y1="44" x2="20" y2="33" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="29" cy="27" r="1.5" fill="#111111" />
          <circle cx="35" cy="27" r="1.5" fill="#111111" />
        </>
      );

    default:
      return null;
  }
}

type WSpec = {
  shape: 'shield' | 'round';
  pattern: 'stripes' | 'hoops' | 'sash' | 'halves' | 'solid';
  bg: string;
  sec: string;
  acc: string;
  code: string;
  stars?: number;
};

const SPECS: Record<string, WSpec> = {
  wyd_mar: { shape: 'shield', pattern: 'solid', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'WAC', stars: 2 },
  esp_tun: { shape: 'shield', pattern: 'stripes', bg: '#FACC15', sec: '#DC2626', acc: '#111111', code: 'EST', stars: 3 },
  mam_rsa: { shape: 'round', pattern: 'solid', bg: '#FACC15', sec: '#15803D', acc: '#1E3A8A', code: 'MSFC', stars: 1 },
  pach_mex: { shape: 'shield', pattern: 'stripes', bg: '#FFFFFF', sec: '#1E3A8A', acc: '#60A5FA', code: 'TUZOS', stars: 5 },
  tol_mex: { shape: 'shield', pattern: 'solid', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'TOL', stars: 5 },
  leon_mex: { shape: 'shield', pattern: 'halves', bg: '#15803D', sec: '#FFFFFF', acc: '#FACC15', code: 'LEON', stars: 5 },
  kobe_jpn: { shape: 'shield', pattern: 'halves', bg: '#991B1B', sec: '#FFFFFF', acc: '#111111', code: 'KOBE' },
  mar_jpn: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'YFM' },
  uls_kor: { shape: 'shield', pattern: 'stripes', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'ULSAN' },
  ain_uae: { shape: 'shield', pattern: 'sash', bg: '#6D28D9', sec: '#FFFFFF', acc: '#D4AF37', code: 'AL AIN', stars: 2 },
  als_qat: { shape: 'shield', pattern: 'halves', bg: '#FFFFFF', sec: '#111111', acc: '#D4AF37', code: 'SADD', stars: 2 },
  auk_nzl: { shape: 'shield', pattern: 'hoops', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'ACFC' },
  kaw_wor2: { shape: 'shield', pattern: 'halves', bg: '#38BDF8', sec: '#111111', acc: '#FFFFFF', code: 'KAW' },
  yok_wor2: { shape: 'shield', pattern: 'sash', bg: '#7E22CE', sec: '#FFFFFF', acc: '#111111', code: 'SAN' },
  jeo_wor2: { shape: 'shield', pattern: 'solid', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'JEO', stars: 3 },
  poh_wor2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'POH' },
  nec_wor2: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'NEC', stars: 3 },
  raj_wor2: { shape: 'round', pattern: 'solid', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'RCA', stars: 3 },
  pyr_wor2: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'PYR' },
  kai_wor2: { shape: 'shield', pattern: 'solid', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'KCFC' },
  duha_wor2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#64748B', acc: '#FFFFFF', code: 'DUH' },
  shab_wor2: { shape: 'round', pattern: 'halves', bg: '#DC2626', sec: '#16A34A', acc: '#FFFFFF', code: 'SAA' },
  syd_wor2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#1E3A8A', acc: '#FFFFFF', code: 'SYD' },
  mel_wor2: { shape: 'shield', pattern: 'sash', bg: '#1E3A8A', sec: '#FFFFFF', acc: '#111111', code: 'MVFC' },
  lou_usa2: { shape: 'shield', pattern: 'hoops', bg: '#7E22CE', sec: '#FFFFFF', acc: '#FACC15', code: 'LOU', stars: 2 },
  sac_usa2: { shape: 'shield', pattern: 'sash', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#111111', code: 'SAC' },
  phx_usa2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'PHX' },
  sa_usa2: { shape: 'shield', pattern: 'stripes', bg: '#111111', sec: '#DC2626', acc: '#FFFFFF', code: 'SAFC' },
  tam_usa2: { shape: 'round', pattern: 'hoops', bg: '#16A34A', sec: '#FACC15', acc: '#FFFFFF', code: 'TBR' },
  ind_usa2: { shape: 'shield', pattern: 'halves', bg: '#1E3A8A', sec: '#DC2626', acc: '#FFFFFF', code: 'IND' },
  chs_usa2: { shape: 'shield', pattern: 'stripes', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'CHS' },
  nm_usa2: { shape: 'round', pattern: 'solid', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'NMU' },
  oc_usa2: { shape: 'shield', pattern: 'sash', bg: '#F97316', sec: '#111111', acc: '#FFFFFF', code: 'OCSC' },
  el_usa2: { shape: 'shield', pattern: 'stripes', bg: '#1E3A8A', sec: '#38BDF8', acc: '#FFFFFF', code: 'ELP' },
  col_usa2: { shape: 'shield', pattern: 'sash', bg: '#111111', sec: '#38BDF8', acc: '#FFFFFF', code: 'COS' },
  det_usa2: { shape: 'shield', pattern: 'solid', bg: '#7F1D1D', sec: '#D4AF37', acc: '#FFFFFF', code: 'DCFC' },
  tai_ksa2: { shape: 'round', pattern: 'solid', bg: '#64748B', sec: '#FFFFFF', acc: '#111111', code: 'TAI' },
  ada_ksa2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#1D4ED8', acc: '#FFFFFF', code: 'ADA' },
  bat_ksa2: { shape: 'round', pattern: 'sash', bg: '#38BDF8', sec: '#111111', acc: '#FFFFFF', code: 'BAT' },
  ara_ksa2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'ARB' },
  ain_ksa2: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#1E3A8A', acc: '#FFFFFF', code: 'AIN' },
  jab_ksa2: { shape: 'shield', pattern: 'sash', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#111111', code: 'JAB' },
  naj_ksa2: { shape: 'round', pattern: 'solid', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'NAJ' },
  oha_ksa2: { shape: 'shield', pattern: 'sash', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'OHO' },
  jed_ksa2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'JED' },
};

export function renderWorldCrest(clubId: string, uid: string): React.ReactNode | null {
  const special = renderWorldSpecial(clubId, uid);
  if (special) return special;

  const s = SPECS[clubId];
  if (!s) return null;

  const starsHeader = s.stars ? (
    <g fill="#FACC15">
      {Array.from({ length: Math.min(5, s.stars) }).map((_, i) => {
        const dx = (i - (Math.min(5, s.stars!) - 1) / 2) * 7.2;
        return <polygon key={i} points={STAR_5} transform={`translate(${32 + dx},7.5) scale(0.68)`} />;
      })}
    </g>
  ) : null;

  const clipD =
    s.shape === 'round'
      ? 'M32,9 A24.5,24.5 0 1,1 31.9,9 Z'
      : 'M12,11 H52 V34.5 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,34.5 Z';

  return (
    <>
      {starsHeader}
      <defs>
        <clipPath id={`cw_${uid}`}>
          <path d={clipD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#cw_${uid})`}>
        <rect x="0" y="0" width="64" height="64" fill={s.bg} />
        {s.pattern === 'stripes' && (
          <>
            <rect x="15" y="0" width="6.5" height="64" fill={s.sec} />
            <rect x="28.7" y="0" width="6.5" height="64" fill={s.sec} />
            <rect x="42.5" y="0" width="6.5" height="64" fill={s.sec} />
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
        <rect x="13" y="27" width="38" height="12" rx="2" fill={s.bg} stroke={s.sec} strokeWidth="1.2" />
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill={s.sec === s.bg ? '#FFFFFF' : s.sec}
          fontSize={s.code.length >= 5 ? '6.2' : '8'}
          fontWeight="900"
        >
          {s.code}
        </text>
      </g>
      <path d={clipD} fill="none" stroke={s.sec === '#FFFFFF' ? '#FFFFFF' : s.acc} strokeWidth="2.3" />
    </>
  );
}
