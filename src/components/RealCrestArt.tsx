import React from 'react';
import { EXTRA_REAL_CREST_IDS, renderExtraRealCrest } from './RealCrestArtExtra';
import { BRASIL_REST_CREST_IDS, renderBrasilRestCrest } from './RealCrestArtBrasilRest';
import { EUROPE2_CREST_IDS, renderEurope2Crest } from './RealCrestArtEurope2';
import { CONMEBOL_CREST_IDS, renderConmebolCrest } from './RealCrestArtConmebol';
import { WORLD_CREST_IDS, renderWorldCrest } from './RealCrestArtWorld';

interface RealCrestArtProps {
  clubId: string;
  size: number;
  className?: string;
}

const STAR_5 = '0,-4.5 1.15,-1.45 4.4,-1.45 1.75,0.55 2.75,3.7 0,1.75 -2.75,3.7 -1.75,0.55 -4.4,-1.45 -1.15,-1.45';

export const HAS_REAL_CREST_ID = new Set<string>([
  // Série A 2026 (20)
  'fla', 'pal', 'bot', 'cam', 'sao', 'cor', 'cru', 'bah', 'flu', 'gre',
  'int', 'san', 'vas', 'cap', 'cfc', 'rbb', 'mir', 'vit', 'cha', 'rem',
  // Série B 2026 (20)
  'for', 'cea', 'spo', 'juv', 'ame', 'cui', 'goi', 'acg', 'cri', 'nov',
  'vil', 'crb', 'ava', 'ope', 'bsp', 'ath', 'pon', 'nau', 'lon', 'sbe',
  // Série C 2026 (20)
  'pay', 'gua', 'sta', 'mar', 'fer', 'ama', 'vol', 'fig', 'itu', 'cax',
  'bru', 'bpb', 'ypi', 'con', 'flo', 'ana', 'ita_se', 'int_lim', 'bar_sc', 'mac_ma',
  // Internacionais & CONMEBOL 2026
  'rma', 'bar', 'atm', 'mci', 'ars', 'liv', 'che', 'mun', 'tot',
  'int_ita', 'mil', 'juv_ita', 'nap', 'rom',
  'bay', 'lev', 'bvb', 'rbl',
  'psg', 'om', 'aja', 'psv', 'gal_tur',
  'ben', 'scp', 'fcp', 'riv', 'boc', 'mia', 'lafc', 'aln', 'alh', 'ali_ksa', 'alah_ksa',
  'rac_arg', 'ind_arg', 'slo_arg', 'est_arg', 'vel_arg', 'ros_arg', 'nob_arg', 'lan_arg', 'arg_jrs', 'tal_arg',
  'nac_uru', 'pen_uru', 'def_uru', 'liv_uru', 'dan_uru',
  'atn_col', 'mil_col', 'ame_col', 'jun_col', 'sfe_col', 'dim_col', 'tol_col', 'cal_col', 'onc_col',
  'col_chi', 'uch_chi', 'uca_chi', 'coq_chi',
  'idv_ecu', 'ldu_ecu', 'bsc_ecu', 'eme_ecu',
  'oli_par', 'cer_par', 'lib_par', 'gua_par',
  'uni_per', 'cri_per', 'ali_per', 'mel_per',
  'bol_bol', 'str_bol', 'alw_bol',
  'tac_ven', 'ccs_ven', 'lag_ven', 'ucv_ven', 'car_ven',
  ...EXTRA_REAL_CREST_IDS,
  ...BRASIL_REST_CREST_IDS,
  ...EUROPE2_CREST_IDS,
  ...CONMEBOL_CREST_IDS,
  ...WORLD_CREST_IDS,
]);

export const RealCrestArt: React.FC<RealCrestArtProps> = React.memo(({ clubId, size, className = '' }) => {
  const uid = React.useId().replace(/:/g, '');

  const renderBadge = (): React.ReactNode => {
    switch (clubId) {
      // ================== SÉRIE A 2026 ==================
      case 'bot':
        return (
          <>
            <path
              d="M11,9 C17,12 24,12 32,8 C40,12 47,12 53,9 V33.5 C53,48 32,59.5 32,59.5 C32,59.5 11,48 11,33.5 Z"
              fill="#0B0B0B"
              stroke="#0B0B0B"
              strokeWidth="1.2"
            />
            <path
              d="M13.6,11.6 C19,14 25,14 32,10.5 C39,14 45,14 50.4,11.6 V33.2 C50.4,46 32,56.5 32,56.5 C32,56.5 13.6,46 13.6,33.2 Z"
              fill="#0B0B0B"
              stroke="#FFFFFF"
              strokeWidth="2.4"
            />
            <g fill="#FFFFFF" transform="translate(32,33.5) scale(2.75)">
              <polygon points={STAR_5} />
            </g>
          </>
        );

      case 'fla':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M11,9.5 H53 V34 C53,48.5 32,59.5 32,59.5 C32,59.5 11,48.5 11,34 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#0B0B0B" />
              <rect x="0" y="15.8" width="64" height="6.3" fill="#C8102E" />
              <rect x="0" y="28.4" width="64" height="6.3" fill="#C8102E" />
              <rect x="0" y="41" width="64" height="6.3" fill="#C8102E" />
              <rect x="0" y="53.6" width="64" height="6.5" fill="#C8102E" />
              {/* Red top-left canton with crisp intertwined white CRF */}
              <rect x="11" y="9.5" width="21" height="20.5" fill="#C8102E" />
              <path
                d="M21.2,13.5 C16.9,13.5 14.5,16.4 14.5,19.8 C14.5,23.2 16.9,26.1 21.2,26.1"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M19.4,13.5 V26.1 M19.4,13.8 H23.8 C25.7,13.8 25.7,19.1 23.8,19.1 H19.4 M22.7,19.1 L26.1,26.1"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M25.4,13.8 V25.8 M25.4,13.8 H29.5 M25.4,19.3 H28.7"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.45"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M11,9.5 H53 V34 C53,48.5 32,59.5 32,59.5 C32,59.5 11,48.5 11,34 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </>
        );

      case 'flu':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M11,10.5 C17,12.5 24,12.5 32,8.5 C40,12.5 47,12.5 53,10.5 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <polygon points="8,8 56,8 8,58" fill="#82192F" />
              <polygon points="56,8 56,60 8,60" fill="#006633" />
              <polygon points="4,52 50,6 60,15 14,61" fill="#FFFFFF" />
              <text
                x="32"
                y="37"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="14.5"
                fontWeight="900"
                fontFamily="serif"
                stroke="#82192F"
                strokeWidth="0.9"
              >
                FFC
              </text>
            </g>
            <path
              d="M11,10.5 C17,12.5 24,12.5 32,8.5 C40,12.5 47,12.5 53,10.5 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.1"
            />
          </>
        );

      case 'vas':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M11,10 C18,12 25,12 32,8.5 C39,12 46,12 53,10 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#0D0D0D" />
              <polygon points="3,56 56,3 64,11 11,64" fill="#FFFFFF" />
              {/* Caravela + Cruz de Malta */}
              <path d="M23,28 C25,16 37,16 41,28 L38,37 H25 Z" fill="#FFFFFF" stroke="#0D0D0D" strokeWidth="1" />
              <path d="M21,38 H42 L39,43 H24 Z" fill="#0D0D0D" stroke="#FFFFFF" strokeWidth="0.9" />
              <g transform="translate(32.5,28) scale(0.75)">
                <path
                  d="M-3,-9.5 L3,-9.5 L1.5,-1.5 L9.5,-3 L9.5,3 L1.5,1.5 L3,9.5 L-3,9.5 L-1.5,1.5 L-9.5,3 L-9.5,-3 L-1.5,-1.5 Z"
                  fill="#D91E2A"
                />
                <path d="M-1,-5.5 H1 V-1 H5.5 V1 H1 V5.5 H-1 V1 H-5.5 V-1 H-1 Z" fill="#FFFFFF" />
              </g>
            </g>
            <path
              d="M11,10 C18,12 25,12 32,8.5 C39,12 46,12 53,10 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.1"
            />
          </>
        );

      case 'cam':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M11.5,10 H52.5 V34 C52.5,48.5 32,59.5 32,59.5 C32,59.5 11.5,48.5 11.5,34 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#0D0D0D" />
              <rect x="13.8" y="23" width="5.5" height="37" fill="#FFFFFF" />
              <rect x="24.2" y="23" width="5.5" height="37" fill="#FFFFFF" />
              <rect x="34.3" y="23" width="5.5" height="37" fill="#FFFFFF" />
              <rect x="44.7" y="23" width="5.5" height="37" fill="#FFFFFF" />
              <rect x="11.5" y="10" width="41" height="13" fill="#0D0D0D" stroke="#FFFFFF" strokeWidth="1" />
              <text
                x="32"
                y="19.8"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9.8"
                fontWeight="900"
                letterSpacing="2.2"
              >
                CAM
              </text>
            </g>
            <path
              d="M11.5,10 H52.5 V34 C52.5,48.5 32,59.5 32,59.5 C32,59.5 11.5,48.5 11.5,34 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.1"
            />
          </>
        );

      case 'cru':
        return (
          <>
            <defs>
              <path id={`cru_t_${uid}`} d="M12,32 A20,20 0 1,1 52,32" />
              <path id={`cru_b_${uid}`} d="M11.5,32 A20.5,20.5 0 0,0 52.5,32" />
            </defs>
            <circle cx="32" cy="32" r="27" fill="#FFFFFF" stroke="#004691" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="18.2" fill="#004691" />
            <text fill="#004691" fontSize="6.1" fontWeight="900" letterSpacing="0.8">
              <textPath href={`#cru_t_${uid}`} startOffset="50%" textAnchor="middle">
                CRUZEIRO
              </textPath>
            </text>
            <text fill="#004691" fontSize="4.9" fontWeight="900" letterSpacing="0.45">
              <textPath href={`#cru_b_${uid}`} startOffset="50%" textAnchor="middle">
                ESPORTE CLUBE
              </textPath>
            </text>
            <g fill="#FFFFFF">
              <polygon points={STAR_5} transform="translate(32,20.5) scale(0.76)" />
              <polygon points={STAR_5} transform="translate(32,42) scale(0.76)" />
              <polygon points={STAR_5} transform="translate(22,31) scale(0.72)" />
              <polygon points={STAR_5} transform="translate(42,31) scale(0.72)" />
              <polygon points={STAR_5} transform="translate(36.8,36.2) scale(0.5)" />
            </g>
          </>
        );

      case 'cor':
        return (
          <>
            {/* Crossed red oars */}
            <line x1="11" y1="11" x2="53" y2="53" stroke="#D91E2A" strokeWidth="3" strokeLinecap="round" />
            <line x1="53" y1="11" x2="11" y2="53" stroke="#D91E2A" strokeWidth="3" strokeLinecap="round" />
            <polygon points="8,8 15.5,10 10,15.5" fill="#D91E2A" />
            <polygon points="56,8 48.5,10 54,15.5" fill="#D91E2A" />
            {/* Vertical red anchor */}
            <path
              d="M32,8.5 V55.5 M25,17 H39 M19.5,43 C19.5,52 44.5,52 44.5,43"
              fill="none"
              stroke="#D91E2A"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx="32" cy="8.8" r="2.2" fill="none" stroke="#D91E2A" strokeWidth="1.5" />
            {/* White outer rope ring + inner Paulista crest */}
            <circle cx="32" cy="32" r="20" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
            <circle cx="32" cy="32" r="17.4" fill="none" stroke="#D91E2A" strokeWidth="1.6" />
            <circle cx="32" cy="32" r="13.6" fill="#111111" stroke="#FFFFFF" strokeWidth="1.2" />
            <rect x="20" y="25.2" width="24" height="2.4" fill="#FFFFFF" />
            <rect x="20" y="30.6" width="24" height="2.4" fill="#FFFFFF" />
            <rect x="20" y="36" width="24" height="2.4" fill="#FFFFFF" />
            <rect x="20.5" y="21" width="11" height="7" fill="#D91E2A" />
            <circle cx="32" cy="32" r="6.3" fill="#111111" stroke="#D91E2A" strokeWidth="1.2" />
            <text x="32" y="34.7" textAnchor="middle" fill="#FFFFFF" fontSize="7.4" fontWeight="900" fontFamily="serif">
              CP
            </text>
          </>
        );

      case 'mir':
        return (
          <>
            {/* Round yellow crest with green MFC + green curved Mirassol lower banner */}
            <circle cx="32" cy="29.5" r="22.5" fill="#FACC15" stroke="#15803D" strokeWidth="2.4" />
            <text
              x="32"
              y="39"
              textAnchor="middle"
              fill="#15803D"
              fontSize="24"
              fontWeight="900"
              letterSpacing="-1.2"
              fontFamily="sans-serif"
            >
              MFC
            </text>
            <path
              d="M11,45 Q32,54.5 53,45 L50,55 Q32,62 14,55 Z"
              fill="#15803D"
              stroke="#FACC15"
              strokeWidth="1"
            />
            <text
              x="32"
              y="55.2"
              textAnchor="middle"
              fill="#FACC15"
              fontSize="7.2"
              fontWeight="900"
              letterSpacing="0.8"
            >
              MIRASSOL
            </text>
          </>
        );

      case 'pal':
        return (
          <>
            <defs>
              <path id={`pal_b_${uid}`} d="M12,32 A20,20 0 0,0 52,32" />
            </defs>
            <circle cx="32" cy="32" r="27" fill="#006437" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="32" cy="32" r="23.4" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.9" />
            {[
              [21.6, 11.8], [25.2, 10.2], [29.6, 9.3], [34.4, 9.3], [38.8, 10.2], [42.4, 11.8], [18.4, 14.5], [45.6, 14.5],
            ].map(([sx, sy], i) => (
              <g key={i} fill="#FFFFFF" transform={`translate(${sx},${sy}) scale(0.36)`}>
                <polygon points={STAR_5} />
              </g>
            ))}
            <circle cx="32" cy="31.5" r="14" fill="#FFFFFF" stroke="#006437" strokeWidth="1.2" />
            <circle cx="32" cy="31.5" r="12.2" fill="none" stroke="#006437" strokeWidth="0.9" />
            <text
              x="32"
              y="38.4"
              textAnchor="middle"
              fill="#006437"
              fontSize="20"
              fontWeight="900"
              fontStyle="italic"
              fontFamily="serif"
            >
              P
            </text>
            <text fill="#FFFFFF" fontSize="5.4" fontWeight="900" letterSpacing="1.1">
              <textPath href={`#pal_b_${uid}`} startOffset="50%" textAnchor="middle">
                PALMEIRAS
              </textPath>
            </text>
          </>
        );

      case 'rbb':
        return (
          <>
            <path
              d="M11.5,9 H52.5 V35 C52.5,48.5 32,59 32,59 C32,59 11.5,48.5 11.5,35 Z"
              fill="#FFFFFF"
              stroke="#1E3A8A"
              strokeWidth="2.3"
            />
            <text x="32" y="18.2" textAnchor="middle" fill="#D91E2A" fontSize="7.4" fontWeight="900">
              Red Bull
            </text>
            <circle cx="32" cy="31.5" r="9.5" fill="#FACC15" />
            <path d="M15,34.5 L23,28 L29.5,30.5 L27.5,35.5 L18.5,36.5 Z" fill="#D91E2A" />
            <path d="M49,34.5 L41,28 L34.5,30.5 L36.5,35.5 L45.5,36.5 Z" fill="#D91E2A" />
            <circle cx="32" cy="39.5" r="3.6" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.1" />
            <rect x="17" y="45" width="30" height="6.8" rx="1.2" fill="#D91E2A" />
            <text x="32" y="50.2" textAnchor="middle" fill="#FFFFFF" fontSize="4.6" fontWeight="900">
              BRAGANTINO
            </text>
          </>
        );

      case 'san':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M11,10.5 C19,12.5 25,12.5 32,9 C39,12.5 45,12.5 53,10.5 V34 C53,48.5 32,59 32,59 C32,59 11,48.5 11,34 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              {/* Lower-right vertical black/white stripes */}
              <rect x="19" y="34" width="4.8" height="28" fill="#111111" />
              <rect x="28.6" y="25" width="4.8" height="36" fill="#111111" />
              <rect x="38.2" y="18" width="4.8" height="42" fill="#111111" />
              <rect x="47.8" y="11" width="4.8" height="44" fill="#111111" />
              {/* Diagonal black sash */}
              <polygon points="7,50 48,9 58,18 17,59" fill="#111111" />
              {/* Top-left canton with crown & globe */}
              <rect x="11" y="10" width="21" height="19.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.1" />
              <path d="M17.5,15 L19.5,12.4 L21.5,14 L23.5,12.4 L25.5,15 Z" fill="#D4AF37" stroke="#111111" strokeWidth="0.6" />
              <circle cx="21.5" cy="22" r="5.5" fill="#D4AF37" stroke="#111111" strokeWidth="1" />
              <path d="M16.5,22 H26.5 M21.5,17 V27" stroke="#FFFFFF" strokeWidth="0.85" />
              <text
                x="33"
                y="37"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="8.8"
                fontWeight="900"
                transform="rotate(-43 33 34)"
              >
                S.F.C.
              </text>
            </g>
            <path
              d="M11,10.5 C19,12.5 25,12.5 32,9 C39,12.5 45,12.5 53,10.5 V34 C53,48.5 32,59 32,59 C32,59 11,48.5 11,34 Z"
              fill="none"
              stroke="#111111"
              strokeWidth="2.2"
            />
          </>
        );

      case 'sao':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M9.5,10 H54.5 V24 L32,58.5 L9.5,24 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="9.5" y="10" width="45" height="13.5" fill="#0B0B0B" />
              <polygon points="13.5,26.2 30.2,26.2 30.2,50.5" fill="#D91E2A" />
              <polygon points="33.8,26.2 50.5,26.2 33.8,50.5" fill="#0B0B0B" />
              <text x="32" y="20.2" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900" letterSpacing="1.3">
                SPFC
              </text>
            </g>
            <path d="M9.5,10 H54.5 V24 L32,58.5 L9.5,24 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.3" />
            <path d="M10.5,11 H53.5 V24 L32,57.2 L10.5,24 Z" fill="none" stroke="#0B0B0B" strokeWidth="1.2" />
          </>
        );

      case 'bah':
        return (
          <>
            <defs>
              <path id={`bah_t_${uid}`} d="M12,32 A20,20 0 1,1 52,32" />
            </defs>
            <circle cx="32" cy="32" r="27" fill="#00529B" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="32" cy="32" r="16.2" fill="#FFFFFF" />
            <text fill="#FFFFFF" fontSize="4.6" fontWeight="900" letterSpacing="0.35">
              <textPath href={`#bah_t_${uid}`} startOffset="50%" textAnchor="middle">
                ESPORTE CLUBE BAHIA
              </textPath>
            </text>
            <text x="32" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">
              1931
            </text>
            {/* Inner waving Bahia flag shield */}
            <path d="M23,22 H41 V35 C41,41 32,45 32,45 C32,45 23,41 23,35 Z" fill="#FFFFFF" stroke="#00529B" strokeWidth="1.2" />
            <rect x="24" y="23" width="8.5" height="9" fill="#00529B" />
            <polygon points="28.2,24.5 31,30 25.5,30" fill="#FFFFFF" />
            <rect x="32.5" y="23" width="7.5" height="4.5" fill="#DC2626" />
            <rect x="24" y="34" width="16" height="4" fill="#DC2626" />
          </>
        );

      case 'vit':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M32,12 L52,22 L46,45 L32,58.5 L18,45 L12,22 Z" />
              </clipPath>
            </defs>
            <g fill="#FACC15" transform="translate(32,6.2) scale(0.86)">
              <polygon points={STAR_5} />
            </g>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#DC2626" />
              <rect x="0" y="12" width="64" height="10" fill="#0D0D0D" />
              <rect x="0" y="29" width="64" height="8" fill="#0D0D0D" />
              <rect x="0" y="44" width="64" height="8" fill="#0D0D0D" />
              {/* Bold white ECV monogram across center */}
              <text
                x="32"
                y="38.5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="14.5"
                fontWeight="900"
                stroke="#0D0D0D"
                strokeWidth="0.9"
              >
                ECV
              </text>
            </g>
            <path
              d="M32,12 L52,22 L46,45 L32,58.5 L18,45 L12,22 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.9"
            />
          </>
        );

      case 'cap':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M16,13 L51,8 L49,40 L31,59 L14,42 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#0B0B0B" />
              {/* 4 bold diagonal red stripes rising up-right */}
              <polygon points="10,43 54,18 54,23.5 10,48.5" fill="#D91E2A" />
              <polygon points="10,50 54,25 54,30.5 10,55.5" fill="#D91E2A" />
              <polygon points="14,56 54,33 54,38.5 14,61.5" fill="#D91E2A" />
              <polygon points="21,60 54,41 54,46.5 21,65.5" fill="#D91E2A" />
              {/* Slanted CAP letters top-left */}
              <text
                x="27"
                y="24"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10.5"
                fontWeight="900"
                fontStyle="italic"
                transform="rotate(-14 27 22)"
              >
                CAP
              </text>
            </g>
            <path
              d="M16,13 L51,8 L49,40 L31,59 L14,42 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.8"
            />
          </>
        );

      case 'cfc':
        return (
          <>
            <defs>
              <path id={`cfc_t_${uid}`} d="M11.5,32 A20.5,20.5 0 1,1 52.5,32" />
              <path id={`cfc_b_${uid}`} d="M11.5,32 A20.5,20.5 0 0,0 52.5,32" />
            </defs>
            <circle cx="32" cy="32" r="27" fill="#006437" stroke="#FFFFFF" strokeWidth="2.1" />
            <circle cx="32" cy="32" r="23.5" fill="none" stroke="#FFFFFF" strokeWidth="0.9" />
            <circle cx="32" cy="32" r="14.2" fill="#FFFFFF" stroke="#006437" strokeWidth="1.2" />
            <ellipse cx="32" cy="32" rx="7.2" ry="14" fill="none" stroke="#006437" strokeWidth="1" />
            <line x1="18" y1="32" x2="46" y2="32" stroke="#006437" strokeWidth="1" />
            <rect x="20" y="27.5" width="24" height="9" rx="1.5" fill="#006437" />
            <text x="32" y="34.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900" letterSpacing="0.8">
              CFC
            </text>
            <text fill="#FFFFFF" fontSize="4.6" fontWeight="900" letterSpacing="0.35">
              <textPath href={`#cfc_t_${uid}`} startOffset="50%" textAnchor="middle">
                CORITIBA FOOT BALL
              </textPath>
            </text>
            <text fill="#FFFFFF" fontSize="4.8" fontWeight="900" letterSpacing="0.8">
              <textPath href={`#cfc_b_${uid}`} startOffset="50%" textAnchor="middle">
                PARANÁ
              </textPath>
            </text>
          </>
        );

      case 'gre':
        return (
          <>
            <circle cx="32" cy="32" r="26.5" fill="#0D80BF" stroke="#FFFFFF" strokeWidth="2.1" />
            <defs>
              <clipPath id={`c_${uid}`}>
                <circle cx="32" cy="32" r="24.5" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="6" width="64" height="14" fill="#0D80BF" />
              <rect x="0" y="20" width="64" height="24" fill="#FFFFFF" />
              <rect x="0" y="25.5" width="64" height="13" fill="#0B0B0B" />
              <rect x="0" y="44" width="64" height="16" fill="#0D80BF" />
              <text x="32" y="24" textAnchor="middle" fill="#0B0B0B" fontSize="5.2" fontWeight="900">
                1903
              </text>
              <text x="32" y="34.8" textAnchor="middle" fill="#FFFFFF" fontSize="8.6" fontWeight="900" letterSpacing="0.9">
                GRÊMIO
              </text>
              <text x="32" y="42.8" textAnchor="middle" fill="#0B0B0B" fontSize="5.1" fontWeight="900">
                FBPA
              </text>
            </g>
            <circle cx="32" cy="32" r="26.5" fill="none" stroke="#0B0B0B" strokeWidth="1.1" />
          </>
        );

      case 'int':
        return (
          <>
            <defs>
              <path id={`int_t_${uid}`} d="M11.5,32 A20.5,20.5 0 1,1 52.5,32" />
            </defs>
            <circle cx="32" cy="32" r="27" fill="#FFFFFF" stroke="#D91E2A" strokeWidth="2.2" />
            <circle cx="32" cy="32" r="18.2" fill="#D91E2A" />
            <text fill="#D91E2A" fontSize="4.6" fontWeight="900" letterSpacing="0.35">
              <textPath href={`#int_t_${uid}`} startOffset="50%" textAnchor="middle">
                S.C. INTERNACIONAL
              </textPath>
            </text>
            <text x="32" y="55.2" textAnchor="middle" fill="#D91E2A" fontSize="5.5" fontWeight="900">
              1909
            </text>
            <text
              x="32"
              y="37.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="15.5"
              fontWeight="900"
              fontFamily="serif"
              letterSpacing="0.4"
            >
              SCI
            </text>
          </>
        );

      case 'cha':
        return (
          <>
            <defs>
              <path id={`cha_t_${uid}`} d="M12,34 A20,20 0 1,1 52,34" />
            </defs>
            <g fill="#CBD5E1" transform="translate(32,5.8) scale(0.76)">
              <polygon points={STAR_5} />
            </g>
            <circle cx="32" cy="35" r="23.5" fill="#047857" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="32" cy="35" r="16.5" fill="none" stroke="#FFFFFF" strokeWidth="1.1" />
            <text fill="#FFFFFF" fontSize="3.7" fontWeight="800" letterSpacing="0.25">
              <textPath href={`#cha_t_${uid}`} startOffset="50%" textAnchor="middle">
                CHAPECOENSE FUTEBOL
              </textPath>
            </text>
            <text x="32" y="40.2" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
              ACF
            </text>
          </>
        );

      case 'rem':
        return (
          <>
            {/* Dark navy/black shield with double white border & intertwined white CR */}
            <path
              d="M12,10 C19,12.5 25,12.5 32,8.5 C39,12.5 45,12.5 52,10 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z"
              fill="#0A1324"
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
            <path
              d="M14.8,12.5 C20.5,14.5 25.8,14.5 32,11 C38.2,14.5 43.5,14.5 49.2,12.5 V33.8 C49.2,45.5 32,55.5 32,55.5 C32,55.5 14.8,45.5 14.8,33.8 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1"
              opacity="0.85"
            />
            {/* Sleek intertwined white CR */}
            <path
              d="M36,24.5 C32,21 23,22 22.5,32 C22,42 32,43 36,39.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M29.5,24.5 V43 M29.5,25 H36.5 C40.5,25 40.5,33.5 36.5,33.5 H29.5 M35,33.5 L41.5,43"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      // ================== SÉRIE B 2026 (20) ==================
      case 'for':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M10,12 H54 V27 L32,60 L10,27 Z" />
              </clipPath>
            </defs>
            <g fill="#FACC15" transform="translate(32,7) scale(0.75)"><polygon points={STAR_5} /></g>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="10" y="12" width="44" height="9.5" fill="#1D4ED8" />
              <polygon points="12,24 31,24 31,55" fill="#1D4ED8" />
              <polygon points="33,24 52,24 33,55" fill="#DC2626" />
              <text x="32" y="18.8" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">
                FORTALEZA
              </text>
            </g>
            <path d="M10,12 H54 V27 L32,60 L10,27 Z" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
          </>
        );

      case 'cea':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M11,10 H53 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="17" y="27" width="6" height="35" fill="#FFFFFF" />
              <rect x="29" y="27" width="6" height="35" fill="#FFFFFF" />
              <rect x="41" y="27" width="6" height="35" fill="#FFFFFF" />
              <polygon points="11,10 53,10 53,21 11,29" fill="#111111" />
              {[20, 26, 32, 38, 44].map((sx, i) => (
                <g key={i} fill="#FFFFFF" transform={`translate(${sx},14.5) scale(0.38)`}>
                  <polygon points={STAR_5} />
                </g>
              ))}
              <text x="32" y="24.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900" transform="rotate(-7 32 23)">
                CEARÁ
              </text>
            </g>
            <path d="M11,10 H53 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
          </>
        );

      case 'spo':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M12,12 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" />
              </clipPath>
            </defs>
            <g fill="#FACC15">
              <polygon points={STAR_5} transform="translate(22,7) scale(0.65)" />
              <polygon points={STAR_5} transform="translate(32,6) scale(0.55)" fill="#CBD5E1" />
              <polygon points={STAR_5} transform="translate(42,7) scale(0.65)" />
            </g>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#DC2626" />
              <rect x="0" y="20" width="64" height="8" fill="#111111" />
              <rect x="0" y="36" width="64" height="8" fill="#111111" />
              <path d="M26,45 L28,27 C30,22 36,22 37,26 L35,32 L38,37 L34,45 Z" fill="#FACC15" stroke="#111111" strokeWidth="1" />
            </g>
            <path d="M12,12 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FACC15" strokeWidth="2.1" />
          </>
        );

      case 'juv':
        return (
          <>
            <g fill="#FACC15">
              <polygon points={STAR_5} transform="translate(27,6) scale(0.6)" />
              <polygon points={STAR_5} transform="translate(37,6) scale(0.6)" />
            </g>
            <circle cx="32" cy="34" r="23.5" fill="#009640" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="32" cy="34" r="16.5" fill="#FFFFFF" />
            <path d="M32,17.5 L37,30 L27,30 Z M32,50.5 L37,38 L27,38 Z M15.5,34 L28,29 L28,39 Z M48.5,34 L36,29 L36,39 Z" fill="#009640" />
            <circle cx="32" cy="34" r="8.5" fill="#009640" stroke="#FFFFFF" strokeWidth="1.2" />
            <text x="32" y="36.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">ECJ</text>
          </>
        );

      case 'ame':
        return (
          <>
            <path d="M12,9 C22,12 42,12 52,9 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#FFFFFF" stroke="#006837" strokeWidth="2.5" />
            <path d="M15,12.5 C24,15 40,15 49,12.5 V33.5 C49,45 32,55 32,55 C32,55 15,45 15,33.5 Z" fill="#006837" />
            <circle cx="32" cy="32" r="11" fill="#FFFFFF" />
            <text x="32" y="36" textAnchor="middle" fill="#006837" fontSize="10.5" fontWeight="900">AFC</text>
          </>
        );

      case 'cui':
        return (
          <>
            <g fill="#15803D">
              <polygon points={STAR_5} transform="translate(27,6.2) scale(0.55)" />
              <polygon points={STAR_5} transform="translate(37,6.2) scale(0.55)" />
            </g>
            <path d="M12,11 C22,13 42,13 52,11 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#046A38" stroke="#FACC15" strokeWidth="2.4" />
            <polygon points="14,13 50,13 50,27 32,19 14,27" fill="#FACC15" />
            <polygon points="32,16 39,28 32,31 25,28" fill="#046A38" />
            <rect x="14" y="29" width="36" height="9" fill="#046A38" stroke="#FACC15" strokeWidth="1" />
            <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900">CUIABÁ</text>
          </>
        );

      case 'goi':
        return (
          <>
            <circle cx="32" cy="32" r="26" fill="#006837" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="32" cy="32" r="18.5" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
            <text x="32" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="900" fontFamily="sans-serif">G</text>
          </>
        );

      case 'acg':
        return (
          <>
            <g fill="#FACC15">
              <polygon points={STAR_5} transform="translate(23,7.5) scale(0.55)" />
              <polygon points={STAR_5} transform="translate(32,6) scale(0.7)" fill="#E2E8F0" />
              <polygon points={STAR_5} transform="translate(41,7.5) scale(0.55)" />
            </g>
            <defs><clipPath id={`c_${uid}`}><path d="M12,12 H52 V35 L32,59 L12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#DC2626" />
              <rect x="20" y="10" width="7" height="50" fill="#111111" />
              <rect x="37" y="10" width="7" height="50" fill="#111111" />
              <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="900" stroke="#111111" strokeWidth="1.1">ACG</text>
            </g>
            <path d="M12,12 H52 V35 L32,59 L12,35 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case 'cri':
        return (
          <>
            {/* 3 yellow chevron blocks + 3 gold stars above matching Criciúma E.C. */}
            <g fill="#FACC15">
              <polygon points={STAR_5} transform="translate(22,12) scale(0.58)" />
              <polygon points={STAR_5} transform="translate(32,9) scale(0.68)" />
              <polygon points={STAR_5} transform="translate(42,12) scale(0.58)" />
              {/* Left, center, right upward yellow chevrons */}
              <polygon points="8,36 22,22 28,28 14,42" />
              <polygon points="24,33 32,20 40,33 32,45" />
              <polygon points="56,36 42,22 36,28 50,42" />
            </g>
            <text x="32" y="54" textAnchor="middle" fill="#FACC15" fontSize="6.8" fontWeight="900">CRICIÚMA</text>
          </>
        );

      case 'nov':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FACC15" />
              <rect x="17" y="10" width="6" height="50" fill="#111111" />
              <rect x="29" y="10" width="6" height="50" fill="#111111" />
              <rect x="41" y="10" width="6" height="50" fill="#111111" />
              <polygon points="8,44 48,14 56,22 16,52" fill="#111111" />
              <text x="32" y="34.5" textAnchor="middle" fill="#FACC15" fontSize="6.4" fontWeight="900" transform="rotate(-37 32 32)">NOVO</text>
            </g>
            <path d="M12,10 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
          </>
        );

      case 'vil':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#E30613" />
              <polygon points="8,48 48,10 56,18 16,56" fill="#FFFFFF" />
              <text x="32" y="35" textAnchor="middle" fill="#E30613" fontSize="6.2" fontWeight="900" transform="rotate(-43 32 33)">VILA NOVA</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.3" />
          </>
        );

      case 'crb':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#DC2626" />
              <rect x="12" y="10" width="40" height="19" fill="#FFFFFF" />
              <rect x="29" y="10" width="6" height="24" fill="#DC2626" />
              <rect x="12" y="17" width="40" height="5" fill="#DC2626" />
              <text x="32" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">CRB</text>
            </g>
            <path d="M12,10 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case 'ava':
        return (
          <>
            <g fill="#FACC15" transform="translate(32,6.5) scale(0.7)"><polygon points={STAR_5} /></g>
            <defs><clipPath id={`c_${uid}`}><path d="M12,11 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#0073CF" />
              <rect x="18" y="22" width="6.5" height="39" fill="#FFFFFF" />
              <rect x="29" y="22" width="6.5" height="39" fill="#FFFFFF" />
              <rect x="40" y="22" width="6.5" height="39" fill="#FFFFFF" />
              <rect x="12" y="11" width="40" height="11" fill="#0055A4" />
              <text x="32" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="7.2" fontWeight="900">AVAÍ F.C.</text>
            </g>
            <path d="M12,11 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case 'ope':
        return (
          <>
            <g fill="#CBD5E1">
              <polygon points={STAR_5} transform="translate(17,9) scale(0.48)" />
              <polygon points={STAR_5} transform="translate(27,6.5) scale(0.58)" fill="#FACC15" />
              <polygon points={STAR_5} transform="translate(37,6.5) scale(0.48)" />
              <polygon points={STAR_5} transform="translate(47,9) scale(0.48)" />
            </g>
            <circle cx="32" cy="36" r="22.5" fill="#111111" stroke="#FFFFFF" strokeWidth="2.1" />
            <circle cx="32" cy="36" r="15.5" fill="#FFFFFF" />
            <rect x="21" y="22" width="5" height="28" fill="#111111" />
            <rect x="29.5" y="20.5" width="5" height="31" fill="#111111" />
            <rect x="38" y="22" width="5" height="28" fill="#111111" />
            <ellipse cx="32" cy="36" rx="12" ry="6.2" fill="#FFFFFF" stroke="#111111" strokeWidth="1.4" />
            <text x="32" y="38.5" textAnchor="middle" fill="#111111" fontSize="7" fontWeight="900">OFEC</text>
          </>
        );

      case 'ath':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><circle cx="32" cy="32" r="25" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="0" y="13" width="64" height="7" fill="#FFFFFF" />
              <rect x="0" y="27" width="64" height="7" fill="#FFFFFF" />
              <rect x="0" y="41" width="64" height="7" fill="#FFFFFF" />
              <circle cx="23" cy="23" r="11" fill="#111111" stroke="#FFFFFF" strokeWidth="2" />
              <text x="23" y="27.5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">AC</text>
            </g>
            <circle cx="32" cy="32" r="25" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          </>
        );

      case 'bsp':
        return (
          <>
            <g fill="#FACC15" transform="translate(32,6.5) scale(0.7)"><polygon points={STAR_5} /></g>
            <defs><clipPath id={`c_${uid}`}><path d="M12,11 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="12" y="22" width="13" height="38" fill="#DC2626" />
              <rect x="26" y="22" width="12" height="38" fill="#111111" />
              <rect x="39" y="22" width="13" height="38" fill="#DC2626" />
              <rect x="12" y="11" width="40" height="11" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
              <text x="32" y="19" textAnchor="middle" fill="#111111" fontSize="8" fontWeight="900">B.F.C.</text>
            </g>
            <path d="M12,11 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#111111" strokeWidth="2.2" />
          </>
        );

      case 'pon':
        return (
          <>
            <g fill="#FACC15" transform="translate(32,6.5) scale(0.7)"><polygon points={STAR_5} /></g>
            <defs><clipPath id={`c_${uid}`}><path d="M11,11 H53 V35 C53,48 32,59 32,59 C32,59 11,48 11,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <polygon points="8,52 48,12 58,22 18,62" fill="#111111" />
              <circle cx="32" cy="33" r="10.5" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">AAPP</text>
            </g>
            <path d="M11,11 H53 V35 C53,48 32,59 32,59 C32,59 11,48 11,35 Z" fill="none" stroke="#111111" strokeWidth="2.3" />
          </>
        );

      case 'nau':
        return (
          <>
            <circle cx="32" cy="32" r="25.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.5" />
            <defs><clipPath id={`c_${uid}`}><circle cx="32" cy="32" r="19" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="13" y="13" width="38" height="38" fill="#FFFFFF" />
              <rect x="32" y="17" width="19" height="5" fill="#DC2626" />
              <rect x="32" y="27" width="19" height="5" fill="#DC2626" />
              <rect x="32" y="37" width="19" height="5" fill="#DC2626" />
              <line x1="17" y1="20" x2="31" y2="44" stroke="#DC2626" strokeWidth="2" />
              <line x1="31" y1="20" x2="17" y2="44" stroke="#DC2626" strokeWidth="2" />
            </g>
            <circle cx="32" cy="32" r="20" fill="none" stroke="#DC2626" strokeWidth="1.2" />
            <text x="23.5" y="35" textAnchor="middle" fill="#DC2626" fontSize="8" fontWeight="900">CNC</text>
          </>
        );

      case 'lon':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#008FD5" stroke="#FFFFFF" strokeWidth="2.2" />
            <text x="32" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="6.4" fontWeight="900">LONDRINA</text>
            <circle cx="32" cy="36" r="12.5" fill="#FFFFFF" />
            {/* Coffee branch with green leaves & red berries */}
            <path d="M23,41 Q32,34 40,28" fill="none" stroke="#15803D" strokeWidth="2.2" />
            <ellipse cx="28" cy="33" rx="3.2" ry="1.8" transform="rotate(-30 28 33)" fill="#15803D" />
            <ellipse cx="36" cy="37" rx="3.2" ry="1.8" transform="rotate(20 36 37)" fill="#15803D" />
            <circle cx="33" cy="31" r="2" fill="#DC2626" />
            <circle cx="29" cy="38" r="2" fill="#DC2626" />
            <circle cx="36" cy="33" r="1.8" fill="#DC2626" />
          </>
        );

      case 'sbe':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M12,9 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FACC15" />
              <rect x="19" y="21" width="6" height="40" fill="#111111" />
              <rect x="29" y="21" width="6" height="40" fill="#111111" />
              <rect x="39" y="21" width="6" height="40" fill="#111111" />
              <rect x="12" y="9" width="40" height="12" fill="#111111" />
              <text x="32" y="17.5" textAnchor="middle" fill="#FACC15" fontSize="6" fontWeight="900">SÃO BERNARDO</text>
              <circle cx="32" cy="37" r="9.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.4" />
              <polygon points="32,31.5 36.5,35 34.8,40.5 29.2,40.5 27.5,35" fill="#111111" />
            </g>
            <path d="M12,9 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#111111" strokeWidth="2.3" />
          </>
        );

      // ================== SÉRIE C 2026 (ALL 20) ==================
      case 'pay':
        return (
          <>
            <g fill="#FACC15">
              <polygon points={STAR_5} transform="translate(26,6.5) scale(0.55)" />
              <polygon points={STAR_5} transform="translate(38,6.5) scale(0.55)" />
            </g>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M12,11 C22,13 42,13 52,11 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#009FE3" />
              <rect x="12" y="11" width="40" height="10" fill="#FFFFFF" />
              <rect x="20" y="21" width="6" height="39" fill="#FFFFFF" />
              <rect x="38" y="21" width="6" height="39" fill="#FFFFFF" />
              {/* Pé-de-Asa winged boot emblem */}
              <path d="M22,38 Q30,29 42,32 L38,38 L42,41 L25,44 Z" fill="#FFFFFF" stroke="#0066B2" strokeWidth="1" />
              <text x="32" y="18.8" textAnchor="middle" fill="#0073CF" fontSize="8" fontWeight="900">PSC</text>
            </g>
            <path d="M12,11 C22,13 42,13 52,11 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
          </>
        );

      case 'gua':
        return (
          <>
            <defs>
              <path id={`gua_t_${uid}`} d="M14,34 A18,18 0 1,1 50,34" />
            </defs>
            <g fill="#FACC15" transform="translate(32,6) scale(0.75)"><polygon points={STAR_5} /></g>
            <ellipse cx="32" cy="34.5" rx="22" ry="24.5" fill="#00843D" stroke="#FFFFFF" strokeWidth="2.3" />
            <ellipse cx="32" cy="34.5" rx="18" ry="20.5" fill="none" stroke="#FFFFFF" strokeWidth="1" />
            <ellipse cx="32" cy="35" rx="12" ry="13.5" fill="#FFFFFF" stroke="#00843D" strokeWidth="1" />
            <text fill="#FFFFFF" fontSize="4.6" fontWeight="900" letterSpacing="0.3">
              <textPath href={`#gua_t_${uid}`} startOffset="50%" textAnchor="middle">
                GUARANI F.C.
              </textPath>
            </text>
            <text x="32" y="39" textAnchor="middle" fill="#00843D" fontSize="11.5" fontWeight="900" fontFamily="serif">
              GFC
            </text>
          </>
        );

      case 'sta':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="23" fill="#DC2626" />
              <rect x="0" y="23" width="64" height="14" fill="#FFFFFF" />
              <rect x="0" y="37" width="64" height="27" fill="#111111" />
              <circle cx="32" cy="30" r="10" fill="#111111" stroke="#FFFFFF" strokeWidth="1.4" />
              <text x="32" y="33.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">SCFC</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case 'mar':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#111111" stroke="#FFFFFF" strokeWidth="2.3" />
            <path d="M19,40 V20 L32,33 L45,20 V40" fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round" />
            <text x="32" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="900">MARINGÁ</text>
          </>
        );

      case 'fer':
        return (
          <>
            <circle cx="32" cy="32" r="25.5" fill="#7A1C33" stroke="#FFFFFF" strokeWidth="2.4" />
            <circle cx="32" cy="32" r="20.5" fill="none" stroke="#D4AF37" strokeWidth="1" />
            <text x="32" y="37.5" textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="900" fontFamily="serif">AFE</text>
          </>
        );

      case 'ama':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#111111" stroke="#FACC15" strokeWidth="2.4" />
            <text x="32" y="18.5" textAnchor="middle" fill="#FACC15" fontSize="5.6" fontWeight="900">AMAZONAS</text>
            <polygon points="21,26 26,22 32,26 38,22 43,26 40,42 32,47 24,42" fill="#FACC15" />
            <polygon points="26,31 29,33 26,35" fill="#111111" />
            <polygon points="38,31 35,33 38,35" fill="#111111" />
          </>
        );

      case 'vol':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FACC15" />
              <rect x="0" y="21" width="64" height="7" fill="#111111" />
              <rect x="0" y="35" width="64" height="7" fill="#111111" />
              <rect x="12" y="9" width="40" height="10" fill="#111111" />
              <text x="32" y="16.5" textAnchor="middle" fill="#FACC15" fontSize="7" fontWeight="900">VRFC</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#111111" strokeWidth="2.2" />
          </>
        );

      case 'fig':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="20" y="9" width="7" height="52" fill="#FFFFFF" />
              <rect x="37" y="9" width="7" height="52" fill="#FFFFFF" />
              <circle cx="32" cy="31" r="10.5" fill="#15803D" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="32" y="34.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">FFC</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case 'itu':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#DC2626" />
              <rect x="0" y="19" width="64" height="8" fill="#111111" />
              <rect x="0" y="35" width="64" height="8" fill="#111111" />
              <polygon points="8,48 48,12 56,20 16,56" fill="#FFFFFF" />
              <text x="32" y="35" textAnchor="middle" fill="#111111" fontSize="6.5" fontWeight="900" transform="rotate(-42 32 33)">ITUANO</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case 'cax':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M12,10 C22,12 42,12 52,10 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="32" height="64" fill="#6D1D3A" />
              <rect x="32" y="0" width="32" height="64" fill="#1D4ED8" />
              <rect x="12" y="10" width="40" height="10" fill="#FFFFFF" />
              <text x="32" y="17.5" textAnchor="middle" fill="#6D1D3A" fontSize="6.5" fontWeight="900">CAXIAS</text>
              <circle cx="32" cy="36" r="10.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
              <text x="32" y="39.5" textAnchor="middle" fill="#1D4ED8" fontSize="8" fontWeight="900">SER</text>
            </g>
            <path d="M12,10 C22,12 42,12 52,10 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          </>
        );

      case 'bru':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FACC15" />
              <rect x="12" y="9" width="40" height="13" fill="#15803D" />
              <rect x="12" y="25" width="40" height="10" fill="#DC2626" />
              <text x="32" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">BFC</text>
              <text x="32" y="32.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900">BRUSQUE</text>
              <circle cx="32" cy="44" r="5.5" fill="#FFFFFF" stroke="#15803D" strokeWidth="1.2" />
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#15803D" strokeWidth="2.3" />
          </>
        );

      case 'bpb':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="12" y="24" width="40" height="36" fill="#111111" />
              <circle cx="32" cy="36" r="11" fill="#DC2626" />
              <g fill="#111111" transform="translate(32,36) scale(1.6)"><polygon points={STAR_5} /></g>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#111111" strokeWidth="2.3" />
          </>
        );

      case 'ypi':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FACC15" />
              <rect x="19" y="20" width="7" height="40" fill="#15803D" />
              <rect x="38" y="20" width="7" height="40" fill="#15803D" />
              <rect x="12" y="10" width="40" height="10" fill="#15803D" />
              <text x="32" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">YFC</text>
            </g>
            <path d="M12,10 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#15803D" strokeWidth="2.2" />
          </>
        );

      case 'con':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#0066CC" />
              <rect x="12" y="26" width="40" height="10" fill="#FFFFFF" />
              <text x="32" y="33.5" textAnchor="middle" fill="#0066CC" fontSize="8" fontWeight="900">CONFIANÇA</text>
              <path d="M24,22 L32,14 L40,22 L36,24 H28 Z" fill="#FACC15" />
              <circle cx="32" cy="45" r="5" fill="#FFFFFF" stroke="#0066CC" strokeWidth="1" />
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          </>
        );

      case 'flo':
        return (
          <>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.3" />
            <path d="M24,42 V20 H40 M24,31 H36" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <text x="32" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="900">FLORESTA</text>
          </>
        );

      case 'ana':
        return (
          <>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#111111" stroke="#FFFFFF" strokeWidth="2.2" />
            <polygon points="12,35 52,18 52,34 32,59 12,35" fill="#FFFFFF" />
            <text x="32" y="32" textAnchor="middle" fill="#DC2626" fontSize="9.5" fontWeight="900">AFC</text>
          </>
        );

      case 'ita_se':
        return (
          <>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#FFFFFF" stroke="#0055A4" strokeWidth="2.3" />
            <polygon points="32,16 47,43 17,43" fill="none" stroke="#DC2626" strokeWidth="2.5" />
            <text x="32" y="38" textAnchor="middle" fill="#0055A4" fontSize="9" fontWeight="900">AOI</text>
          </>
        );

      case 'int_lim':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="20" y="9" width="7" height="52" fill="#111111" />
              <rect x="37" y="9" width="7" height="52" fill="#111111" />
              <polygon points="8,48 48,12 56,20 16,56" fill="#111111" />
              <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900" transform="rotate(-42 32 33)">INTER</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#111111" strokeWidth="2.2" />
          </>
        );

      case 'bar_sc':
        return (
          <>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#0055A4" stroke="#FFFFFF" strokeWidth="2.3" />
            <path d="M14,34 Q24,28 32,34 Q40,40 50,34" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <text x="32" y="23" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">BARRA</text>
          </>
        );

      case 'mac_ma':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="32" height="64" fill="#DC2626" />
              <rect x="32" y="0" width="32" height="64" fill="#1D4ED8" />
              <polygon points="8,48 48,12 56,20 16,56" fill="#FFFFFF" />
              <text x="32" y="35" textAnchor="middle" fill="#111111" fontSize="8" fontWeight="900" transform="rotate(-42 32 33)">MAC</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      // ================== INTERNACIONAIS ==================
      case 'rma':
        return (
          <>
            {/* Royal Spanish Crown */}
            <path d="M21,13 C21,7 26,5.5 32,5.5 C38,5.5 43,7 43,13 Z" fill="#FEBE10" stroke="#111111" strokeWidth="0.9" />
            <path d="M30,3 H34 M32,1.2 V6" stroke="#FEBE10" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="21" y="11.5" width="22" height="2.6" fill="#CB3524" stroke="#111111" strokeWidth="0.6" />
            <circle cx="25.5" cy="9.2" r="1" fill="#00529F" />
            <circle cx="32" cy="8.5" r="1.2" fill="#00529F" />
            <circle cx="38.5" cy="9.2" r="1" fill="#00529F" />
            <circle cx="32" cy="36.5" r="22.5" fill="#FFFFFF" stroke="#FEBE10" strokeWidth="3.2" />
            <circle cx="32" cy="36.5" r="18" fill="none" stroke="#FEBE10" strokeWidth="1.4" />
            <defs><clipPath id={`c_${uid}`}><circle cx="32" cy="36.5" r="17.8" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <polygon points="12,50 42,17 48,22 18,55" fill="#00529F" />
              {/* Intertwined M-C-F */}
              <path d="M38,26 C29,22 21,28 21,36.5 C21,45 29,51 38,47" fill="none" stroke="#FEBE10" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M25,44 V28 L32,37 L39,28 V44" fill="none" stroke="#111111" strokeWidth="3.2" strokeLinejoin="round" />
              <path d="M25,44 V28 L32,37 L39,28 V44" fill="none" stroke="#FEBE10" strokeWidth="2.1" strokeLinejoin="round" />
              <path d="M31,24 V49 M31,24 H39 M31,35 H37" fill="none" stroke="#FEBE10" strokeWidth="2.3" strokeLinecap="round" />
            </g>
          </>
        );

      case 'bar':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M11,10 Q32,6 53,10 L55,30 C55,46 32,59 32,59 C32,59 9,46 9,30 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="9" y="8" width="23" height="20" fill="#FFFFFF" />
              <rect x="18.5" y="8" width="4" height="20" fill="#DC2626" />
              <rect x="9" y="16" width="23" height="4" fill="#DC2626" />
              <rect x="32" y="8" width="23" height="20" fill="#EDBB00" />
              <rect x="35" y="8" width="3" height="20" fill="#DC2626" />
              <rect x="41" y="8" width="3" height="20" fill="#DC2626" />
              <rect x="47" y="8" width="3" height="20" fill="#DC2626" />
              <rect x="9" y="28" width="46" height="7" fill="#EDBB00" />
              <rect x="9" y="35" width="46" height="26" fill="#004D98" />
              <rect x="18" y="35" width="7" height="26" fill="#A50044" />
              <rect x="39" y="35" width="7" height="26" fill="#A50044" />
              <circle cx="32" cy="48" r="5.6" fill="#D97706" stroke="#111111" strokeWidth="0.9" />
              <path d="M27,48 H37 M32,42.5 V53.5" stroke="#FFFFFF" strokeWidth="0.8" />
              <text x="32" y="34" textAnchor="middle" fill="#111111" fontSize="7" fontWeight="900">
                FCB
              </text>
            </g>
            <path d="M11,10 Q32,6 53,10 L55,30 C55,46 32,59 32,59 C32,59 9,46 9,30 Z" fill="none" stroke="#111111" strokeWidth="2" />
            <path d="M12.5,11.5 Q32,7.8 51.5,11.5 L53,30 C53,44.5 32,57 32,57 C32,57 11,44.5 11,30 Z" fill="none" stroke="#EDBB00" strokeWidth="1.6" />
          </>
        );

      case 'atm':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M11,9 H53 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="14" y="25" width="7" height="36" fill="#CB3524" />
              <rect x="28.5" y="25" width="7" height="36" fill="#CB3524" />
              <rect x="43" y="25" width="7" height="36" fill="#CB3524" />
              <polygon points="11,9 46,9 11,37" fill="#272E61" />
              {/* 7 white stars + strawberry tree & bear */}
              <g fill="#FFFFFF">
                <circle cx="15" cy="14" r="1" />
                <circle cx="19" cy="12.5" r="1" />
                <circle cx="24" cy="12.5" r="1" />
                <circle cx="29" cy="12.5" r="1" />
                <circle cx="15" cy="19" r="1" />
                <circle cx="34" cy="13" r="1" />
              </g>
              <circle cx="23" cy="20" r="4.8" fill="#15803D" />
              <rect x="22" y="24" width="2" height="5" fill="#78350F" />
              <path d="M16,29 L19,23 L22,26 L20,30 Z" fill="#111111" />
            </g>
            <path d="M11,9 H53 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z" fill="none" stroke="#272E61" strokeWidth="2.4" />
          </>
        );

      case 'mci':
        return (
          <>
            <circle cx="32" cy="32" r="27" fill="#6CABDD" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="19" fill="#FFFFFF" stroke="#1C2C5B" strokeWidth="1.5" />
            <defs>
              <clipPath id={`c_${uid}`}>
                <path d="M19,27 H45 L42,42 C38,48 32,50 32,50 C32,50 26,48 22,42 Z" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="18" y="27" width="28" height="25" fill="#6CABDD" />
              <polygon points="18,45 45,30 47,34 20,49" fill="#FFFFFF" />
              <polygon points="22,50 46,37 48,41 24,54" fill="#FFFFFF" />
            </g>
            <path d="M19,27 H45 L42,42 C38,48 32,50 32,50 C32,50 26,48 22,42 Z" fill="none" stroke="#1C2C5B" strokeWidth="1.4" />
            {/* Golden 3-mast ship */}
            <path d="M23,25 H41 L38,29 H26 Z" fill="#D4AF37" />
            <polygon points="27,25 27,18 31,24" fill="#D4AF37" />
            <polygon points="32,25 32,16 37,24" fill="#D4AF37" />
            {/* Red Lancashire rose */}
            <circle cx="32" cy="41.5" r="3.4" fill="#E11D48" stroke="#FFFFFF" strokeWidth="0.9" />
            <text x="32" y="10.8" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="900">MAN CITY</text>
          </>
        );

      case 'ars':
        return (
          <>
            <path d="M11,9 H53 V34 C53,48 32,59 32,59 C32,59 11,48 11,34 Z" fill="#EF0107" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M14,12 H50 V34 C50,45.5 32,55.5 32,55.5 C32,55.5 14,45.5 14,34 Z" fill="none" stroke="#063672" strokeWidth="2" />
            <rect x="20" y="31" width="25" height="5.2" rx="1.6" fill="#D4AF37" />
            <circle cx="26" cy="39" r="4.5" fill="none" stroke="#D4AF37" strokeWidth="2.2" />
            <circle cx="26" cy="39" r="1.4" fill="#D4AF37" />
            <text x="32" y="23.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" letterSpacing="0.5">ARSENAL</text>
          </>
        );

      case 'liv':
        return (
          <>
            <circle cx="32" cy="32" r="27" fill="#C8102E" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M29,14 C32,12 36,13 35,16 C37,17 40,21 38,27 C41,28 42,32 39,35 C36,36 33,39 34,42 L26,42 C27,37 24,33 23,28 C22,23 26,18 29,14 Z" fill="#FFFFFF" />
            <path d="M24,25 C20,21 21,16 25,17 C27,18 28,21 27,25 Z" fill="#FFFFFF" />
            <path d="M35,15 L40,14 L37,18 Z" fill="#FFFFFF" />
            <text x="32" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="8.8" fontWeight="900" fontFamily="serif" letterSpacing="0.8">L.F.C.</text>
          </>
        );

      case 'che':
        return (
          <>
            <circle cx="32" cy="32" r="26.5" fill="#034694" stroke="#FFFFFF" strokeWidth="2.4" />
            <circle cx="32" cy="32" r="18.2" fill="#FFFFFF" stroke="#DBA111" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="15.8" fill="#034694" />
            {/* Royal Lion Rampant Regardant with Staff */}
            <path d="M25,40 L27,27 C27,23 32,20 35,23 C37,25 35,28 38,31 L36,39 Z" fill="#FFFFFF" />
            <path d="M35,24 L39,21 L38,26 Z" fill="#FFFFFF" />
            <path d="M23,31 L40,22" stroke="#DBA111" strokeWidth="2" strokeLinecap="round" />
            <circle cx="17" cy="32" r="2" fill="#DC2626" />
            <circle cx="47" cy="32" r="2" fill="#DC2626" />
            <text x="32" y="11" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="800">CHELSEA</text>
          </>
        );

      case 'mun':
        return (
          <>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#DA291C" stroke="#FBE122" strokeWidth="2.6" />
            <rect x="15" y="13" width="34" height="7.5" fill="#111111" />
            <text x="32" y="18.8" textAnchor="middle" fill="#FBE122" fontSize="5.4" fontWeight="900">MANCHESTER</text>
            <path d="M18,22 H46 V35 C46,44 32,52 32,52 C32,52 18,44 18,35 Z" fill="#FBE122" stroke="#111111" strokeWidth="1" />
            {/* Ship */}
            <path d="M25,27 H39 L37,30 H27 Z" fill="#DA291C" />
            <polygon points="29,27 29,23 33,26" fill="#DA291C" />
            {/* Red Devil silhouette + trident */}
            <path d="M29,34 L35,34 L34,44 L30,44 Z" fill="#DA291C" />
            <line x1="36" y1="32" x2="36" y2="45" stroke="#111111" strokeWidth="1.3" />
            <rect x="17" y="45" width="30" height="7" fill="#111111" />
            <text x="32" y="50.5" textAnchor="middle" fill="#FBE122" fontSize="5.8" fontWeight="900">UNITED</text>
          </>
        );

      case 'tot':
        return (
          <>
            <path d="M16,10 H48 V35 C48,47 32,58 32,58 C32,58 16,47 16,35 Z" fill="#FFFFFF" stroke="#132257" strokeWidth="2.5" />
            {/* Cockerel standing on classic football */}
            <circle cx="32" cy="43" r="6.8" fill="#132257" />
            <path d="M27,43 H37 M32,37 V49" stroke="#FFFFFF" strokeWidth="1" />
            <path d="M29,36 L30,22 C30,18 35,17 36,21 L34,26 C37,28 36,34 33,36 Z" fill="#132257" />
            <circle cx="33" cy="20" r="1.1" fill="#FFFFFF" />
            <text x="32" y="16" textAnchor="middle" fill="#132257" fontSize="6" fontWeight="800">SPURS</text>
          </>
        );

      case 'int_ita':
        return (
          <>
            <circle cx="32" cy="32" r="26.5" fill="#010E80" stroke="#D4AF37" strokeWidth="2.4" />
            <circle cx="32" cy="32" r="21" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="16.5" fill="none" stroke="#010E80" strokeWidth="2" />
            <path d="M23,22 V42 M30,42 V22 L35,34 L40,22 V42" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'mil':
        return (
          <>
            <ellipse cx="32" cy="32" rx="20" ry="26" fill="#FFFFFF" stroke="#111111" strokeWidth="2.5" />
            <rect x="16" y="14" width="16" height="36" fill="#FB090B" />
            <rect x="21" y="14" width="5" height="36" fill="#111111" />
            <rect x="40" y="14" width="4" height="36" fill="#FB090B" />
            <rect x="33" y="29" width="16" height="4" fill="#FB090B" />
            <text x="32" y="12" textAnchor="middle" fill="#111111" fontSize="6.5" fontWeight="800">ACM</text>
          </>
        );

      case 'juv_ita':
        return (
          <>
            <path d="M15,10 H49 V35 C49,47 32,58 32,58 C32,58 15,47 15,35 Z" fill="#111111" stroke="#FFFFFF" strokeWidth="2.4" />
            {/* Modern minimalist double-band J emblem */}
            <path d="M24,18 H37 V36 C37,43 31,47 23,48" fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M24,25 H30 V35 C30,39 27,41 22,42" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          </>
        );

      case 'nap':
        return (
          <>
            <circle cx="32" cy="32" r="26.5" fill="#003DA5" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="32" cy="32" r="21.5" fill="#12A0D7" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="32" y="40.5" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="serif">
              N
            </text>
          </>
        );

      case 'rom':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#8E1F2F" stroke="#F0BC42" strokeWidth="2.5" />
            <rect x="13" y="11" width="38" height="21" fill="#F0BC42" />
            {/* Capitoline Wolf silhouette */}
            <path d="M22,25 L24,20 H36 L40,18 L41,22 L38,24 V29 H35 V26 H26 V29 H23 Z" fill="#111111" />
            <text x="32" y="47" textAnchor="middle" fill="#F0BC42" fontSize="11" fontWeight="900" fontFamily="serif">ASR</text>
          </>
        );

      case 'bay':
        return (
          <>
            <circle cx="32" cy="32" r="27" fill="#DC052D" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="19" fill="#FFFFFF" stroke="#0066B2" strokeWidth="1.6" />
            <defs>
              <clipPath id={`c_${uid}`}>
                <circle cx="32" cy="32" r="17.5" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="14" y="14" width="36" height="36" fill="#0066B2" />
              <polygon points="32,12 42,22 32,32 22,22" fill="#FFFFFF" />
              <polygon points="22,22 32,32 22,42 12,32" fill="#FFFFFF" />
              <polygon points="42,22 52,32 42,42 32,32" fill="#FFFFFF" />
              <polygon points="32,32 42,42 32,52 22,42" fill="#FFFFFF" />
            </g>
            <text x="32" y="10.8" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="800">FC BAYERN</text>
          </>
        );

      case 'lev':
        return (
          <>
            <circle cx="32" cy="32" r="26" fill="#E32221" stroke="#111111" strokeWidth="2.5" />
            <path d="M12,26 L18,21 L20,38 L13,38 Z" fill="#111111" />
            <path d="M52,26 L46,21 L44,38 L51,38 Z" fill="#111111" />
            <circle cx="32" cy="32" r="13.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.3" />
            <text x="32" y="30" textAnchor="middle" fill="#E32221" fontSize="6.4" fontWeight="900">BAYER</text>
            <text x="32" y="39" textAnchor="middle" fill="#E32221" fontSize="7.5" fontWeight="900">04</text>
          </>
        );

      case 'rbl':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FFFFFF" stroke="#DD0741" strokeWidth="2.5" />
            <circle cx="32" cy="33" r="9" fill="#FACC15" />
            <path d="M14,32 L25,26 L30,30 L27,36 L16,35 Z" fill="#DD0741" />
            <path d="M50,32 L39,26 L34,30 L37,36 L48,35 Z" fill="#DD0741" />
            <circle cx="32" cy="40" r="3.4" fill="#FFFFFF" stroke="#001F47" strokeWidth="1.1" />
            <text x="32" y="19" textAnchor="middle" fill="#001F47" fontSize="7" fontWeight="900">RB LEIPZIG</text>
          </>
        );

      case 'bvb':
        return (
          <>
            <circle cx="32" cy="32" r="26" fill="#FDE100" stroke="#111111" strokeWidth="3" />
            <circle cx="32" cy="32" r="20.5" fill="none" stroke="#111111" strokeWidth="1.4" />
            <text x="32" y="35" textAnchor="middle" fill="#111111" fontSize="14.5" fontWeight="900">BVB</text>
            <text x="32" y="47" textAnchor="middle" fill="#111111" fontSize="9.5" fontWeight="900">09</text>
          </>
        );

      case 'psg':
        return (
          <>
            <circle cx="32" cy="32" r="27" fill="#004170" stroke="#FFFFFF" strokeWidth="2.4" />
            <circle cx="32" cy="32" r="18.5" fill="none" stroke="#FFFFFF" strokeWidth="1.3" />
            <path d="M32,16 L36,35 L40,44 H35 L32,37 L29,44 H24 L28,35 Z" fill="#DA291C" stroke="#FFFFFF" strokeWidth="1" />
            <polygon points="32,45 34,48 32,50 30,48" fill="#D4AF37" />
            <text x="32" y="11.5" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="800" letterSpacing="0.8">PARIS</text>
          </>
        );

      case 'om':
        return (
          <>
            <g fill="#D4AF37" transform="translate(32,7) scale(0.85)"><polygon points={STAR_5} /></g>
            <circle cx="32" cy="34" r="23.5" fill="#FFFFFF" stroke="#009FE3" strokeWidth="2.4" />
            {/* Intertwined O & M */}
            <circle cx="32" cy="32" r="14.5" fill="none" stroke="#009FE3" strokeWidth="3.2" />
            <path d="M21,42 V24 L32,36 L43,24 V42" fill="none" stroke="#009FE3" strokeWidth="3.2" strokeLinejoin="round" />
            <rect x="17" y="47" width="30" height="6" rx="1" fill="#D4AF37" />
            <text x="32" y="51.8" textAnchor="middle" fill="#111111" fontSize="4.6" fontWeight="900">DROIT AU BUT</text>
          </>
        );

      case 'aja':
        return (
          <>
            <g fill="#111111">
              <polygon points={STAR_5} transform="translate(22,6.5) scale(0.5)" />
              <polygon points={STAR_5} transform="translate(32,5.5) scale(0.55)" />
              <polygon points={STAR_5} transform="translate(42,6.5) scale(0.5)" />
            </g>
            <circle cx="32" cy="34" r="24" fill="#FFFFFF" stroke="#D2122E" strokeWidth="3" />
            <circle cx="32" cy="34" r="17.5" fill="none" stroke="#111111" strokeWidth="1.2" />
            {/* Classic 11-stroke Ajax warrior profile */}
            <path d="M25,22 H37 L40,28 L36,34 L38,40 L31,46 L25,41 L27,32 Z" fill="none" stroke="#111111" strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M28,26 H34 M27,31 H35 M29,36 H34" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
            <text x="32" y="14.5" textAnchor="middle" fill="#111111" fontSize="5" fontWeight="900">AJAX</text>
          </>
        );

      case 'psv':
        return (
          <>
            <defs>
              <clipPath id={`c_${uid}`}>
                <ellipse cx="32" cy="32" rx="25" ry="20" />
              </clipPath>
            </defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="10" width="64" height="7" fill="#DC2626" />
              <rect x="0" y="17" width="64" height="7" fill="#FFFFFF" />
              <rect x="0" y="24" width="64" height="8" fill="#DC2626" />
              <rect x="0" y="32" width="64" height="8" fill="#FFFFFF" />
              <rect x="0" y="40" width="64" height="7" fill="#DC2626" />
              <rect x="0" y="47" width="64" height="7" fill="#FFFFFF" />
              <rect x="14" y="24" width="36" height="16" fill="#111111" stroke="#FFFFFF" strokeWidth="1.4" />
              <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">PSV</text>
            </g>
            <ellipse cx="32" cy="32" rx="25" ry="20" fill="none" stroke="#D4AF37" strokeWidth="2.2" />
          </>
        );

      case 'gal_tur':
        return (
          <>
            <ellipse cx="32" cy="32" rx="22" ry="26" fill="#A90432" stroke="#FDB912" strokeWidth="2.4" />
            <path d="M32,6 A22,26 0 0 1 32,58 Z" fill="#FDB912" />
            <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" stroke="#111111" strokeWidth="0.8" fontSize="16" fontWeight="900" fontFamily="serif">
              GS
            </text>
          </>
        );

      case 'ben':
        return (
          <>
            {/* Eagle perched above crest */}
            <path d="M10,16 L24,11 L32,16 L40,11 L54,16 L40,21 L32,18 L24,21 Z" fill="#8C6239" stroke="#111111" strokeWidth="0.8" />
            <circle cx="32" cy="37" r="19.5" fill="none" stroke="#D4AF37" strokeWidth="2.4" />
            <circle cx="32" cy="37" r="16" fill="none" stroke="#111111" strokeWidth="1.1" />
            <path d="M16,23 H48 V37 C48,47 32,55 32,55 C32,55 16,47 16,37 Z" fill="#E30613" stroke="#D4AF37" strokeWidth="2" />
            <polygon points="18,24 46,51 40,53 16,29" fill="#FFFFFF" />
            <rect x="17" y="33" width="30" height="7" fill="#15803D" />
            <text x="32" y="38.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900">SLB</text>
          </>
        );

      case 'scp':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#008057" stroke="#D4AF37" strokeWidth="2.5" />
            <rect x="15" y="13" width="34" height="7" fill="#111111" />
            <text x="32" y="18.8" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">SPORTING</text>
            <path d="M26,42 L28,25 C31,21 37,22 38,26 L36,33 L39,37 L34,43 Z" fill="#D4AF37" />
            <rect x="19" y="45" width="26" height="4" fill="#FFFFFF" />
          </>
        );

      case 'fcp':
        return (
          <>
            {/* Dragon perched atop crown */}
            <path d="M23,13 L28,6 L32,10 L36,6 L41,13 Z" fill="#D4AF37" stroke="#003893" strokeWidth="0.9" />
            <circle cx="32" cy="37" r="20" fill="#FFFFFF" stroke="#003893" strokeWidth="2.6" />
            <circle cx="32" cy="37" r="14" fill="#003893" />
            <rect x="26" y="25" width="4" height="24" fill="#FFFFFF" />
            <rect x="34" y="25" width="4" height="24" fill="#FFFFFF" />
            <rect x="26" y="31" width="12" height="12" fill="#D91E2A" stroke="#D4AF37" strokeWidth="1" />
            <text x="32" y="39.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900">FCP</text>
          </>
        );

      case 'riv':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <polygon points="6,52 48,10 58,20 16,62" fill="#D91E2A" />
              <circle cx="32" cy="32" r="10.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
              <text x="32" y="35" textAnchor="middle" fill="#D91E2A" fontSize="7.5" fontWeight="900" fontFamily="serif">CARP</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#111111" strokeWidth="2.4" />
          </>
        );

      case 'boc':
        return (
          <>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#003DA5" stroke="#F3B229" strokeWidth="2.5" />
            <g fill="#F3B229">
              <polygon points={STAR_5} transform="translate(22,16.5) scale(0.45)" />
              <polygon points={STAR_5} transform="translate(32,15.5) scale(0.45)" />
              <polygon points={STAR_5} transform="translate(42,16.5) scale(0.45)" />
              <polygon points={STAR_5} transform="translate(27,46) scale(0.42)" />
              <polygon points={STAR_5} transform="translate(37,46) scale(0.42)" />
            </g>
            <rect x="13" y="24" width="38" height="13" fill="#F3B229" />
            <text x="32" y="33.8" textAnchor="middle" fill="#003DA5" fontSize="9.5" fontWeight="900">CABJ</text>
          </>
        );

      case 'mia':
        return (
          <>
            <circle cx="32" cy="32" r="26.5" fill="#F472B6" stroke="#111111" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="20" fill="#111111" stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M22,40 C26,33 27,24 23,20 M42,40 C38,33 37,24 41,20" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <circle cx="32" cy="25" r="3" fill="#F472B6" />
            <text x="32" y="45" textAnchor="middle" fill="#F472B6" fontSize="7.2" fontWeight="800">MIAMI</text>
          </>
        );

      case 'lafc':
        return (
          <>
            <path d="M13,10 H51 V35 C51,48 32,59 32,59 C32,59 13,48 13,35 Z" fill="#111111" stroke="#C39E5E" strokeWidth="2.6" />
            <path d="M20,25 L44,25 L38,34 L26,34 Z" fill="#C39E5E" />
            <path d="M23,36 L41,36 L36,42 L28,42 Z" fill="#C39E5E" opacity="0.7" />
            <text x="32" y="21" textAnchor="middle" fill="#C39E5E" fontSize="8" fontWeight="900">LAFC</text>
          </>
        );

      case 'aln':
        return (
          <>
            <circle cx="32" cy="32" r="26.5" fill="#FACC15" stroke="#1D4ED8" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="19" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M25,11 L28,7 L32,9.5 L36,7 L39,11 Z" fill="#FACC15" stroke="#1D4ED8" strokeWidth="0.7" />
            <polygon points="24,25 40,28 37,40 25,36" fill="#FACC15" opacity="0.9" />
            <text x="32" y="36" textAnchor="middle" fill="#1D4ED8" fontSize="8.5" fontWeight="900">NASR</text>
          </>
        );

      case 'alh':
        return (
          <>
            <path d="M13,10 H51 V35 C51,48 32,59 32,59 C32,59 13,48 13,35 Z" fill="#0046AD" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M19,28 A13,13 0 0 1 45,28" fill="none" stroke="#60A5FA" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M24,33 C28,29 36,29 40,33" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
            <text x="32" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">AL-HILAL</text>
          </>
        );

      case 'ali_ksa':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M13,10 H51 V35 C51,48 32,59 32,59 C32,59 13,48 13,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="18" y="0" width="9" height="64" fill="#FACC15" />
              <rect x="37" y="0" width="9" height="64" fill="#FACC15" />
              <circle cx="32" cy="33" r="10.5" fill="#111111" stroke="#FACC15" strokeWidth="1.5" />
              <text x="32" y="36.5" textAnchor="middle" fill="#FACC15" fontSize="8.5" fontWeight="900">ITT</text>
            </g>
            <path d="M13,10 H51 V35 C51,48 32,59 32,59 C32,59 13,48 13,35 Z" fill="none" stroke="#FACC15" strokeWidth="2.4" />
          </>
        );

      case 'alah_ksa':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#15803D" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M32,16 V42 M26,22 C29,18 35,18 38,22 M23,28 L41,28" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
            <text x="32" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">AL-AHLI</text>
          </>
        );

      // ================== CONMEBOL 2026 ==================
      case 'rac_arg':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="12" y="18" width="8" height="44" fill="#6CB4EE" />
              <rect x="28" y="18" width="8" height="44" fill="#6CB4EE" />
              <rect x="44" y="18" width="8" height="44" fill="#6CB4EE" />
              <rect x="11" y="9" width="42" height="10" fill="#0073CF" />
              <text x="32" y="16.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="800">RACING</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#005B9F" strokeWidth="2.3" />
          </>
        );

      case 'ind_arg':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#C8102E" />
              <rect x="12" y="9" width="20" height="20" fill="#FFFFFF" />
              <text x="22" y="22.5" textAnchor="middle" fill="#C8102E" fontSize="8.5" fontWeight="900">IFC</text>
              <text x="34" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">C.A.I.</text>
            </g>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.3" />
          </>
        );

      case 'slo_arg':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><circle cx="32" cy="32" r="25" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#002B5C" />
              <rect x="12" y="0" width="8" height="64" fill="#D21034" />
              <rect x="28" y="0" width="8" height="64" fill="#D21034" />
              <rect x="44" y="0" width="8" height="64" fill="#D21034" />
              <circle cx="32" cy="32" r="11" fill="#FFFFFF" stroke="#002B5C" strokeWidth="1.6" />
              <text x="32" y="35.5" textAnchor="middle" fill="#002B5C" fontSize="8.5" fontWeight="900">CASLA</text>
            </g>
            <circle cx="32" cy="32" r="25" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          </>
        );

      case 'est_arg':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M13,11 C25,8 39,8 51,11 L49,42 C46,52 32,59 32,59 C32,59 18,52 15,42 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="14" y="8" width="9" height="54" fill="#C8102E" />
              <rect x="28" y="8" width="8" height="54" fill="#C8102E" />
              <rect x="41" y="8" width="9" height="54" fill="#C8102E" />
              <circle cx="32" cy="32" r="9.5" fill="#111111" stroke="#FACC15" strokeWidth="1.2" />
              <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800">EDLP</text>
            </g>
            <path d="M13,11 C25,8 39,8 51,11 L49,42 C46,52 32,59 32,59 C32,59 18,52 15,42 Z" fill="none" stroke="#D4AF37" strokeWidth="2.3" />
          </>
        );

      case 'vel_arg':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FFFFFF" stroke="#0055A4" strokeWidth="2.5" />
            <polygon points="13,16 32,37 51,16 51,26 32,47 13,26" fill="#0055A4" />
            <text x="32" y="21" textAnchor="middle" fill="#0055A4" fontSize="8" fontWeight="900">CAVS</text>
          </>
        );

      case 'ros_arg':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#003DA5" />
              <rect x="19" y="0" width="8" height="64" fill="#FACC15" />
              <rect x="37" y="0" width="8" height="64" fill="#FACC15" />
              <circle cx="32" cy="33" r="10" fill="#003DA5" stroke="#FACC15" strokeWidth="1.5" />
              <text x="32" y="36.5" textAnchor="middle" fill="#FACC15" fontSize="8.5" fontWeight="900">CARC</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FACC15" strokeWidth="2.3" />
          </>
        );

      case 'nob_arg':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#111111" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M12,10 H32 V59 C32,59 12,48 12,35 Z" fill="#C8102E" />
            <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">NOB</text>
          </>
        );

      case 'lan_arg':
        return (
          <>
            <path d="M13,10 H51 V35 C51,48 32,59 32,59 C32,59 13,48 13,35 Z" fill="#7D1D3F" stroke="#FFFFFF" strokeWidth="2.3" />
            <circle cx="32" cy="33" r="11" fill="#FFFFFF" />
            <text x="32" y="36.5" textAnchor="middle" fill="#7D1D3F" fontSize="9.5" fontWeight="900">CAL</text>
          </>
        );

      case 'arg_jrs':
        return (
          <>
            <circle cx="32" cy="32" r="25" fill="#C8102E" stroke="#FFFFFF" strokeWidth="2.4" />
            <polygon points="11,42 42,11 53,22 22,53" fill="#FFFFFF" />
            <text x="32" y="35.5" textAnchor="middle" fill="#C8102E" fontSize="8.5" fontWeight="900">AAAJ</text>
          </>
        );

      case 'tal_arg':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="18" y="0" width="8" height="64" fill="#002B5C" />
              <rect x="38" y="0" width="8" height="64" fill="#002B5C" />
              <circle cx="32" cy="32" r="10" fill="#002B5C" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="32" y="35.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">CAT</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#002B5C" strokeWidth="2.3" />
          </>
        );

      case 'nac_uru':
        return (
          <>
            <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#FFFFFF" stroke="#003DA5" strokeWidth="2.5" />
            <path d="M14,11 H50 V22 H14 Z" fill="#D21034" />
            <polygon points="14,50 48,14 50,18 18,52" fill="#003DA5" />
            <text x="32" y="37" textAnchor="middle" fill="#003DA5" fontSize="11" fontWeight="900">CNdeF</text>
          </>
        );

      case 'pen_uru':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="18" y="18" width="7" height="44" fill="#FACC15" />
              <rect x="29" y="18" width="7" height="44" fill="#FACC15" />
              <rect x="40" y="18" width="7" height="44" fill="#FACC15" />
              <rect x="11" y="9" width="42" height="10" fill="#111111" />
              <text x="32" y="16.5" textAnchor="middle" fill="#FACC15" fontSize="6.5" fontWeight="800">CAP</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FACC15" strokeWidth="2.4" />
          </>
        );

      case 'def_uru':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#6D28D9" />
              <polygon points="10,48 48,10 56,18 18,56" fill="#FFFFFF" opacity="0.22" />
              <circle cx="32" cy="32" r="11.5" fill="#4C1D95" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">DSC</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          </>
        );

      case 'liv_uru':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#003DA5" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="12" y="28" width="40" height="8" fill="#111111" />
            <text x="32" y="34.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">LFC</text>
          </>
        );

      case 'dan_uru':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="2.4" />
            <polygon points="12,18 46,52 38,56 12,30" fill="#111111" />
            <text x="35" y="32" textAnchor="middle" fill="#111111" fontSize="9.5" fontWeight="900">DFC</text>
          </>
        );

      case 'atn_col':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="14" y="0" width="8" height="64" fill="#00843D" />
              <rect x="28" y="0" width="8" height="64" fill="#00843D" />
              <rect x="42" y="0" width="8" height="64" fill="#00843D" />
              <rect x="12" y="24" width="40" height="12" fill="#00843D" />
              <text x="32" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">NAL</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#00843D" strokeWidth="2.4" />
          </>
        );

      case 'mil_col':
        return (
          <>
            <circle cx="32" cy="32" r="25.5" fill="#0033A0" stroke="#D4AF37" strokeWidth="2.6" />
            <circle cx="32" cy="32" r="19" fill="#FFFFFF" stroke="#0033A0" strokeWidth="1.4" />
            <circle cx="32" cy="32" r="14" fill="#0033A0" />
            <text x="32" y="36.5" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">MFC</text>
          </>
        );

      case 'ame_col':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#C8102E" stroke="#FFFFFF" strokeWidth="2.4" />
            <circle cx="32" cy="33" r="11" fill="#FFFFFF" />
            <text x="32" y="36.5" textAnchor="middle" fill="#C8102E" fontSize="10" fontWeight="900">AMÉ</text>
          </>
        );

      case 'jun_col':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="18" y="0" width="8" height="64" fill="#D21034" />
              <rect x="38" y="0" width="8" height="64" fill="#D21034" />
              <rect x="12" y="9" width="40" height="12" fill="#0033A0" />
              <text x="32" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="800">JUNIOR</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#0033A0" strokeWidth="2.2" />
          </>
        );

      case 'sfe_col':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#D21034" stroke="#FFFFFF" strokeWidth="2.4" />
            <polygon points="32,16 37,29 50,32 37,35 32,48 27,35 14,32 27,29" fill="#FFFFFF" />
            <text x="32" y="35" textAnchor="middle" fill="#D21034" fontSize="8" fontWeight="900">ISFE</text>
          </>
        );

      case 'dim_col':
        return (
          <>
            <circle cx="32" cy="32" r="25" fill="#0033A0" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M32,7 A25,25 0 0 1 32,57 Z" fill="#D21034" />
            <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">DIM</text>
          </>
        );

      case 'tol_col':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#7D1D3F" stroke="#FACC15" strokeWidth="2.4" />
            <rect x="13" y="27" width="38" height="10" fill="#FACC15" />
            <text x="32" y="35" textAnchor="middle" fill="#7D1D3F" fontSize="8.5" fontWeight="900">CDT</text>
          </>
        );

      case 'cal_col':
        return (
          <>
            <circle cx="32" cy="32" r="25.5" fill="#007A33" stroke="#FFFFFF" strokeWidth="2.4" />
            <circle cx="32" cy="32" r="18" fill="#FFFFFF" />
            <path d="M21,21 H43 V35 C43,43 32,48 32,48 C32,48 21,43 21,35 Z" fill="#007A33" />
            <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">CALI</text>
          </>
        );

      case 'onc_col':
        return (
          <>
            <circle cx="32" cy="32" r="25" fill="#FFFFFF" stroke="#00843D" strokeWidth="2.6" />
            <rect x="10" y="25" width="44" height="14" fill="#00843D" />
            <text x="32" y="35.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">ONCE</text>
          </>
        );

      case 'col_chi':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="2.5" />
            <rect x="13" y="10" width="38" height="10" fill="#D21034" />
            <circle cx="32" cy="37" r="11" fill="#111111" />
            <text x="32" y="40.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">CC</text>
          </>
        );

      case 'uch_chi':
        return (
          <>
            <circle cx="32" cy="32" r="25" fill="#003DA5" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M22,19 V36 C22,43 42,43 42,36 V19" fill="none" stroke="#D21034" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M22,19 V36 C22,43 42,43 42,36 V19" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'uca_chi':
        return (
          <>
            <polygon points="32,7 55,26 46,56 18,56 9,26" fill="#FFFFFF" stroke="#0055A4" strokeWidth="2.6" />
            <rect x="28" y="13" width="8" height="38" fill="#0055A4" />
            <rect x="14" y="28" width="36" height="8" fill="#0055A4" />
          </>
        );

      case 'coq_chi':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FACC15" stroke="#111111" strokeWidth="2.5" />
            <circle cx="32" cy="29" r="9.5" fill="#111111" />
            <circle cx="29" cy="28" r="1.8" fill="#FACC15" />
            <circle cx="35" cy="28" r="1.8" fill="#FACC15" />
            <path d="M22,43 L42,37 M42,43 L22,37" stroke="#111111" strokeWidth="2.4" strokeLinecap="round" />
            <text x="32" y="51" textAnchor="middle" fill="#111111" fontSize="6" fontWeight="900">COQUIMBO</text>
          </>
        );

      case 'idv_ecu':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#111111" stroke="#38BDF8" strokeWidth="2.4" />
            <polygon points="14,48 48,14 50,20 18,52" fill="#EC4899" />
            <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">IDV</text>
          </>
        );

      case 'ldu_ecu':
        return (
          <>
            <polygon points="32,8 55,20 48,54 32,60 16,54 9,20" fill="#FFFFFF" stroke="#D21034" strokeWidth="2.6" />
            <polygon points="32,14 48,23 42,48 32,53 22,48 16,23" fill="#003DA5" />
            <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">LDU</text>
          </>
        );

      case 'bsc_ecu':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FACC15" stroke="#111111" strokeWidth="2.5" />
            <rect x="13" y="25" width="38" height="12" fill="#D21034" />
            <text x="32" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">BSC</text>
          </>
        );

      case 'eme_ecu':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#004B87" stroke="#9CA3AF" strokeWidth="2.3" />
            <polygon points="14,50 48,14 50,20 18,54" fill="#9CA3AF" />
            <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">CSE</text>
          </>
        );

      case 'oli_par':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="2.5" />
            <rect x="13" y="26" width="38" height="12" fill="#111111" />
            <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">OLIMPIA</text>
          </>
        );

      case 'cer_par':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#0033A0" />
              <rect x="12" y="0" width="8" height="64" fill="#D21034" />
              <rect x="28" y="0" width="8" height="64" fill="#D21034" />
              <rect x="44" y="0" width="8" height="64" fill="#D21034" />
              <circle cx="32" cy="33" r="10" fill="#FFFFFF" />
              <text x="32" y="36.5" textAnchor="middle" fill="#D21034" fontSize="9.5" fontWeight="900">CCP</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          </>
        );

      case 'lib_par':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="16" y="0" width="8" height="64" fill="#111111" />
              <rect x="32" y="0" width="8" height="64" fill="#111111" />
              <rect x="48" y="0" width="8" height="64" fill="#111111" />
              <circle cx="32" cy="33" r="10" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="32" y="36.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">LIB</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#111111" strokeWidth="2.4" />
          </>
        );

      case 'gua_par':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="18" y="0" width="10" height="64" fill="#FACC15" />
              <rect x="36" y="0" width="10" height="64" fill="#FACC15" />
              <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">CG</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FACC15" strokeWidth="2.4" />
          </>
        );

      case 'uni_per':
        return (
          <>
            <circle cx="32" cy="32" r="25" fill="#F5F0DC" stroke="#8C1D18" strokeWidth="2.6" />
            <text x="32" y="40" textAnchor="middle" fill="#8C1D18" fontSize="22" fontWeight="900" fontFamily="serif">U</text>
          </>
        );

      case 'cri_per':
        return (
          <>
            <g fill="#FACC15">
              <polygon points={STAR_5} transform="translate(22,7) scale(0.55)" />
              <polygon points={STAR_5} transform="translate(32,5.5) scale(0.65)" />
              <polygon points={STAR_5} transform="translate(42,7) scale(0.55)" />
            </g>
            <path d="M12,11 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.3" />
            <circle cx="32" cy="33" r="11" fill="#FFFFFF" />
            <text x="32" y="37" textAnchor="middle" fill="#0EA5E9" fontSize="11" fontWeight="900">SC</text>
          </>
        );

      case 'ali_per':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#FFFFFF" />
              <rect x="16" y="0" width="8" height="64" fill="#002B5C" />
              <rect x="32" y="0" width="8" height="64" fill="#002B5C" />
              <rect x="48" y="0" width="8" height="64" fill="#002B5C" />
              <circle cx="32" cy="33" r="10" fill="#002B5C" stroke="#D4AF37" strokeWidth="1.4" />
              <text x="32" y="36.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">AL</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#002B5C" strokeWidth="2.4" />
          </>
        );

      case 'mel_per':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#111111" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M12,10 H32 V59 C32,59 12,48 12,35 Z" fill="#C8102E" />
            <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">FBCM</text>
          </>
        );

      case 'bol_bol':
        return (
          <>
            <circle cx="32" cy="32" r="25.5" fill="#0080C9" stroke="#D4AF37" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="17" fill="#FFFFFF" stroke="#0080C9" strokeWidth="1.4" />
            <polygon points="32,18 35,27 29,27" fill="#D4AF37" />
            <text x="32" y="38.5" textAnchor="middle" fill="#0080C9" fontSize="9.5" fontWeight="900">BOLÍVAR</text>
          </>
        );

      case 'str_bol':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="18" y="0" width="9" height="64" fill="#FACC15" />
              <rect x="37" y="0" width="9" height="64" fill="#FACC15" />
              <circle cx="32" cy="33" r="9.5" fill="#111111" stroke="#FACC15" strokeWidth="1.5" />
              <text x="32" y="36" textAnchor="middle" fill="#FACC15" fontSize="9" fontWeight="900">TS</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FACC15" strokeWidth="2.4" />
          </>
        );

      case 'alw_bol':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#FFFFFF" stroke="#D21034" strokeWidth="2.4" />
            <polygon points="14,50 48,14 50,20 18,54" fill="#D21034" />
            <text x="32" y="36" textAnchor="middle" fill="#111111" fontSize="9.5" fontWeight="900">CAR</text>
          </>
        );

      case 'tac_ven':
        return (
          <>
            <defs><clipPath id={`c_${uid}`}><path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" /></clipPath></defs>
            <g clipPath={`url(#c_${uid})`}>
              <rect x="0" y="0" width="64" height="64" fill="#111111" />
              <rect x="18" y="0" width="9" height="64" fill="#FACC15" />
              <rect x="37" y="0" width="9" height="64" fill="#FACC15" />
              <circle cx="32" cy="33" r="9.5" fill="#111111" stroke="#FACC15" strokeWidth="1.4" />
              <text x="32" y="36" textAnchor="middle" fill="#FACC15" fontSize="9" fontWeight="900">DT</text>
            </g>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="none" stroke="#FACC15" strokeWidth="2.4" />
          </>
        );

      case 'ccs_ven':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#C8102E" stroke="#111111" strokeWidth="2.4" />
            <polygon points="18,32 32,20 46,32 32,44" fill="#111111" stroke="#FFFFFF" strokeWidth="1.2" />
            <text x="32" y="35.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">CFC</text>
          </>
        );

      case 'lag_ven':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#F97316" stroke="#111111" strokeWidth="2.4" />
            <path d="M15,40 Q24,33 32,40 Q40,47 49,40" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x="32" y="29" textAnchor="middle" fill="#111111" fontSize="9.5" fontWeight="900">DLG</text>
          </>
        );

      case 'ucv_ven':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#003DA5" stroke="#FACC15" strokeWidth="2.4" />
            <rect x="13" y="25" width="38" height="10" fill="#DC2626" />
            <text x="32" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">UCV</text>
          </>
        );

      case 'car_ven':
        return (
          <>
            <path d="M12,10 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#7D1D3F" stroke="#FFFFFF" strokeWidth="2.4" />
            <polygon points="14,13 50,13 32,27" fill="#FFFFFF" opacity="0.2" />
            <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">CBB</text>
          </>
        );

      default:
        return (
          renderExtraRealCrest(clubId, uid) ??
          renderBrasilRestCrest(clubId, uid) ??
          renderEurope2Crest(clubId, uid) ??
          renderConmebolCrest(clubId, uid) ??
          renderWorldCrest(clubId, uid)
        );
    }
  };

  const specific = renderBadge();
  if (!specific) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 drop-shadow-sm ${className}`}
      aria-label={`Escudo ${clubId}`}
    >
      {specific}
    </svg>
  );
});

