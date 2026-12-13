import React from 'react';

const STAR_5 =
  '0,-4.5 1.15,-1.45 4.4,-1.45 1.75,0.55 2.75,3.7 0,1.75 -2.75,3.7 -1.75,0.55 -4.4,-1.45 -1.15,-1.45';

export const EXTRA_REAL_CREST_IDS: string[] = [
  // Premier League + Championship (17)
  'avl', 'new', 'bha', 'whu', 'nfo', 'bre', 'ful', 'bou', 'cry', 'eve',
  'wol', 'lei', 'ips', 'sou', 'lee', 'sun', 'bur_eng2',
  // LaLiga + Segunda (22)
  'ath_esp', 'vil_esp', 'bet_esp', 'rso_esp', 'gir_esp', 'sev_esp', 'cel_esp',
  'osa_esp', 'mal_esp', 'val_esp', 'ray_esp', 'get_esp', 'esp_esp', 'ala_esp',
  'lpa_esp', 'leg_esp', 'vll_esp', 'dep', 'elc_esp2', 'lev_esp2', 'rac_esp2', 'mal_esp2',
  // Serie A + Serie B Italy (18)
  'ata', 'laz', 'fio', 'bol_ita', 'tor_ita', 'udi_ita', 'gen_ita', 'com_ita',
  'cag_ita', 'par_ita', 'lec_ita', 'ver_ita', 'mon_ita', 'emp_ita', 'ven_ita',
  'cre_ita2', 'pis_ita2', 'sas_ita2',
  // Bundesliga (14)
  'stu', 'ein', 'fre', 'mai', 'wol_ger', 'bmg', 'uni_ger', 'wer_ger',
  'aug_ger', 'hof_ger', 'hei_ger', 'stp_ger', 'kol_ger', 'hsv_ger',
  // Ligue 1 + Ligue 2 (19)
  'mon', 'lil', 'lyo', 'nic', 'len', 'str', 'ren', 'bre_fra', 'tou', 'aux',
  'rei', 'nan', 'ang', 'leh', 'ase', 'mtp', 'pfc', 'lor_fra2', 'met_fra2',
  // Liga Portugal + Liga 2 (19)
  'bra_por', 'vit_por', 'fam_por', 'mor_por', 'stc_por', 'est_por', 'cas_por',
  'rio_por', 'gil_por', 'aro_por', 'ama_por', 'nac_por', 'avs_por', 'boa_por',
  'far_por', 'mar_por', 'aca_por2', 'alv_por2', 'tor_por2',
  // Saudi Pro League (17)
  'alq_ksa', 'alsh_ksa', 'alet_ksa', 'alta_ksa', 'neom_ksa', 'alfa_ksa',
  'alkh_ksa', 'alfh_ksa', 'alry_ksa', 'dam_ksa', 'alko_ksa', 'alok_ksa',
  'alor_ksa', 'alwe_ksa', 'haz_ksa2', 'abh_ksa2', 'fai_ksa2',
  // MLS (18)
  'lag', 'clb', 'cin', 'sea', 'atl_usa', 'nycfc', 'nyrb', 'orl', 'phi',
  'char', 'hou', 'dal', 'min_usa', 'por_usa', 'rsl', 'van_usa', 'nas_usa', 'sdc_usa',
  // Argentina + CONMEBOL + Europe (41)
  'hur_arg', 'dyj_arg', 'bel_arg', 'uni_arg', 'ban_arg', 'tig_arg', 'pla_arg',
  'irv_arg', 'ins_arg', 'atu_arg', 'cco_arg', 'bar_arg', 'sar_arg', 'rie_arg',
  'ald_arg', 'gim_arg', 'gme_arg', 'erc_arg',
  'fer_arg', 'col_arg2', 'atl_arg2', 'nch_arg2', 'cha_arg2', 'qui_arg2',
  'smt_arg2', 'tem_arg2', 'alm_arg2', 'mor_arg2', 'pat_arg2', 'gju_arg2',
  'ars_arg2', 'est_ba_arg2', 'mad_arg2', 'san_sj_arg2',
  '2ma_par', 'nac_par', 'cus_per', 'hua_chi', 'ohi_chi', 'juv_uru', 'uca_ecu', 'buc_col',
  'fey', 'az', 'cbru', 'and', 'cel_sco', 'ran_sco', 'fen_tur', 'bes_tur', 'oly_gre',
  // Série D (24)
  'd_abc', 'd_america_rn', 'd_csa', 'd_ferroviario', 'd_sampaiocorrea',
  'd_brasil_pelotas', 'd_joinville', 'd_portuguesa_sp', 'd_portuguesa_rj',
  'd_america_rj', 'd_brasiliense', 'd_gama', 'd_tombense', 'd_retro',
  'd_treze', 'd_asa', 'd_manaus', 'd_sergipe', 'd_madureira', 'd_xv_piracicaba',
  'd_agua_santa', 'd_nova_iguacu', 'd_marcilio_dias', 'd_sao_jose_rs',
];

function ShieldBase({
  bg,
  border,
  children,
}: {
  bg: string;
  border: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <path
        d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z"
        fill={bg}
        stroke={border}
        strokeWidth="2.3"
      />
      {children}
    </>
  );
}

function StripedShield({
  uid,
  bg,
  stripe,
  border,
  count = 3,
  children,
}: {
  uid: string;
  bg: string;
  stripe: string;
  border: string;
  count?: 2 | 3;
  children?: React.ReactNode;
}) {
  return (
    <>
      <defs>
        <clipPath id={`cx_${uid}`}>
          <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#cx_${uid})`}>
        <rect x="0" y="0" width="64" height="64" fill={bg} />
        {count === 2 ? (
          <>
            <rect x="19" y="0" width="7.5" height="64" fill={stripe} />
            <rect x="37.5" y="0" width="7.5" height="64" fill={stripe} />
          </>
        ) : (
          <>
            <rect x="14" y="0" width="7.5" height="64" fill={stripe} />
            <rect x="28.2" y="0" width="7.5" height="64" fill={stripe} />
            <rect x="42.5" y="0" width="7.5" height="64" fill={stripe} />
          </>
        )}
        {children}
      </g>
      <path
        d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z"
        fill="none"
        stroke={border}
        strokeWidth="2.3"
      />
    </>
  );
}

export function renderExtraRealCrest(clubId: string, uid: string): React.ReactNode | null {
  switch (clubId) {
    // ================== PREMIER LEAGUE & CHAMPIONSHIP ==================
    case 'avl':
      return (
        <>
          <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="#670E36" stroke="#95BFE5" strokeWidth="2.5" />
          <path d="M15.5,12.5 H48.5 V33.5 C48.5,45.5 32,55.2 32,55.2 C32,55.2 15.5,45.5 15.5,33.5 Z" fill="#670E36" stroke="#FACC15" strokeWidth="1" />
          <rect x="16" y="13" width="32" height="7" fill="#95BFE5" />
          <text x="32" y="18.3" textAnchor="middle" fill="#670E36" fontSize="6" fontWeight="900">AVFC</text>
          {/* Yellow rampant lion */}
          <path d="M27,45 L28,36 L24,33 L27,29 L25,24 L29,21 L34,21 L37,24 L35,28 L39,30 L37,35 L33,35 L35,45 Z" fill="#FDE047" />
          <circle cx="24" cy="24" r="1.4" fill="#FDE047" />
          <polygon points={STAR_5} transform="translate(20,25.5) scale(0.62)" fill="#95BFE5" />
        </>
      );

    case 'new':
      return (
        <>
          <polygon points="10,20 20,24 20,44 10,48 13,34" fill="#CBD5E1" stroke="#111111" strokeWidth="0.9" />
          <polygon points="54,20 44,24 44,44 54,48 51,34" fill="#CBD5E1" stroke="#111111" strokeWidth="0.9" />
          <StripedShield uid={uid} bg="#111111" stripe="#FFFFFF" border="#D4AF37" count={3}>
            <rect x="24" y="11" width="16" height="9" fill="#0F172A" stroke="#D4AF37" strokeWidth="0.9" />
            <rect x="25" y="9" width="3" height="3" fill="#0F172A" />
            <rect x="30.5" y="9" width="3" height="3" fill="#0F172A" />
            <rect x="36" y="9" width="3" height="3" fill="#0F172A" />
            <rect x="14" y="42" width="36" height="9.5" fill="#0F172A" stroke="#D4AF37" strokeWidth="0.8" />
            <text x="32" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="900">NEWCASTLE</text>
          </StripedShield>
        </>
      );

    case 'bha':
      return (
        <>
          <circle cx="32" cy="32" r="26.5" fill="#FFFFFF" stroke="#0057B8" strokeWidth="3.2" />
          <circle cx="32" cy="32" r="20" fill="#0057B8" />
          <path d="M20,31 Q28,25 33,30 Q39,26 45,30 Q38,34 32,33 Q26,35 20,31 Z" fill="#FFFFFF" />
          <text x="32" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">BHAFC</text>
        </>
      );

    case 'whu':
      return (
        <ShieldBase bg="#7A263A" border="#1BB1E7">
          <rect x="14" y="11" width="36" height="10" fill="#5A1828" />
          <text x="32" y="18.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="900">WEST HAM</text>
          <line x1="21" y1="45" x2="43" y2="25" stroke="#F3B229" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="43" y1="45" x2="21" y2="25" stroke="#F3B229" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="38" y="21" width="8" height="4.5" transform="rotate(42 42 23)" fill="#F3B229" />
          <rect x="18" y="21" width="8" height="4.5" transform="rotate(-42 22 23)" fill="#F3B229" />
        </ShieldBase>
      );

    case 'nfo':
      return (
        <ShieldBase bg="#DD0000" border="#FFFFFF">
          <g fill="#FFFFFF">
            <polygon points={STAR_5} transform="translate(27,13) scale(0.5)" />
            <polygon points={STAR_5} transform="translate(37,13) scale(0.5)" />
          </g>
          <circle cx="32" cy="25.5" r="7.2" fill="#FFFFFF" />
          <rect x="30.5" y="31" width="3" height="9" fill="#FFFFFF" />
          <path d="M22,38 Q27,35 32,38 Q37,35 42,38" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <text x="32" y="48.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900">FOREST</text>
        </ShieldBase>
      );

    case 'bre':
      return (
        <>
          <circle cx="32" cy="32" r="26.5" fill="#E30613" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="18.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.4" />
          <ellipse cx="32" cy="34" rx="5.5" ry="7.5" fill="#FACC15" stroke="#111111" strokeWidth="1.2" />
          <line x1="27" y1="32" x2="37" y2="32" stroke="#111111" strokeWidth="1.8" />
          <line x1="27" y1="36" x2="37" y2="36" stroke="#111111" strokeWidth="1.8" />
          <ellipse cx="25" cy="29" rx="5" ry="2.5" fill="#CBD5E1" stroke="#111111" strokeWidth="0.9" />
          <ellipse cx="39" cy="29" rx="5" ry="2.5" fill="#CBD5E1" stroke="#111111" strokeWidth="0.9" />
        </>
      );

    case 'ful':
      return (
        <ShieldBase bg="#FFFFFF" border="#111111">
          <path d="M32,9 H52 V34 C52,48 32,59 32,59 Z" fill="#111111" opacity="0.1" />
          <text x="32" y="41" textAnchor="middle" fill="#CC0000" fontSize="19" fontWeight="900" fontFamily="serif">
            FFC
          </text>
        </ShieldBase>
      );

    case 'bou':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#DA291C" border="#D4AF37" count={2}>
          <circle cx="38" cy="24" r="6" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
          <path d="M18,52 L28,31 L36,36 L34,54 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
          <rect x="13" y="10" width="38" height="8" fill="#111111" />
          <text x="32" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="5.6" fontWeight="900">AFCB</text>
        </StripedShield>
      );

    case 'cry':
      return (
        <ShieldBase bg="#1B458F" border="#FFFFFF">
          <rect x="26" y="11" width="12" height="44" fill="#C4122E" />
          <path d="M17,22 L32,16 L47,22 L38,34 L32,30 L26,34 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="32" cy="36" r="5" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
          <rect x="15" y="42" width="34" height="7" fill="#111111" />
          <text x="32" y="47.5" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="900">CPFC</text>
        </ShieldBase>
      );

    case 'eve':
      return (
        <ShieldBase bg="#003399" border="#FFFFFF">
          <polygon points="27,40 30,22 34,22 37,40" fill="#FFFFFF" />
          <polygon points="29,22 32,16 35,22" fill="#FFFFFF" />
          <rect x="16" y="41" width="32" height="7" fill="#FFFFFF" />
          <text x="32" y="46.5" textAnchor="middle" fill="#003399" fontSize="5.8" fontWeight="900">EVERTON</text>
        </ShieldBase>
      );

    case 'wol':
      return (
        <>
          <polygon points="18,12 46,12 58,32 46,52 18,52 6,32" fill="#FDB913" stroke="#111111" strokeWidth="3.2" />
          <polygon points="18,22 26,30 32,26 38,30 46,22 44,38 32,46 20,38" fill="#111111" />
          <polygon points="24,31 28,33 25,35" fill="#FDB913" />
          <polygon points="40,31 36,33 39,35" fill="#FDB913" />
        </>
      );

    case 'lei':
      return (
        <>
          <circle cx="32" cy="32" r="26" fill="#003090" stroke="#FDBE11" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="17" fill="#FFFFFF" />
          <polygon points="22,22 28,28 36,28 42,22 40,38 32,44 24,38" fill="#EA580C" />
          <text x="32" y="12" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="900">LCFC</text>
        </>
      );

    case 'ips':
      return (
        <ShieldBase bg="#0044AA" border="#FFFFFF">
          <rect x="14" y="11" width="36" height="8" fill="#DE1A22" />
          <path d="M24,42 L26,27 L35,24 L38,30 L32,33 L36,42 Z" fill="#FFFFFF" />
          <text x="32" y="17" textAnchor="middle" fill="#FFFFFF" fontSize="5.6" fontWeight="900">ITFC</text>
        </ShieldBase>
      );

    case 'sou':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#D71920" border="#111111" count={3}>
          <circle cx="32" cy="24" r="7" fill="#FACC15" stroke="#111111" strokeWidth="1.2" />
          <rect x="14" y="38" width="36" height="9" fill="#111111" />
          <text x="32" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">SAINTS</text>
        </StripedShield>
      );

    case 'lee':
      return (
        <ShieldBase bg="#FFCD00" border="#1D428A">
          <path d="M16,12 H48 V34 C48,45 32,54 32,54 C32,54 16,45 16,34 Z" fill="#1D428A" />
          <circle cx="32" cy="22" r="6" fill="#FFFFFF" />
          <text x="32" y="42" textAnchor="middle" fill="#FFCD00" fontSize="9" fontWeight="900">LUFC</text>
        </ShieldBase>
      );

    case 'sun':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#EB172B" border="#111111" count={3}>
          <rect x="14" y="10" width="36" height="11" fill="#111111" />
          <text x="32" y="18" textAnchor="middle" fill="#D4AF37" fontSize="6.5" fontWeight="900">SAFC</text>
        </StripedShield>
      );

    case 'bur_eng2':
      return (
        <ShieldBase bg="#6C1D45" border="#99D6EA">
          <path d="M13,22 L32,14 L51,22 V28 L32,20 L13,28 Z" fill="#99D6EA" />
          <path d="M26,31 C26,27 38,27 38,31 C38,35 32,40 32,40 C32,40 26,35 26,31 Z" fill="#FACC15" />
          <rect x="16" y="42" width="32" height="8" rx="1.5" fill="#99D6EA" />
          <text x="32" y="48.2" textAnchor="middle" fill="#6C1D45" fontSize="6" fontWeight="900">BURNLEY</text>
        </ShieldBase>
      );

    // ================== LALIGA & SEGUNDA ==================
    case 'ath_esp':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#EE2523" border="#111111" count={3}>
          <polygon points="12,9 34,9 12,33" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
          <circle cx="20" cy="18" r="4" fill="#15803D" />
          <rect x="14" y="41" width="36" height="8" fill="#111111" />
          <text x="32" y="47.5" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">ATHLETIC</text>
        </StripedShield>
      );

    case 'vil_esp':
      return (
        <>
          <path d="M23,11 L27,6 L32,9 L37,6 L41,11 Z" fill="#D4AF37" />
          <circle cx="32" cy="34" r="24" fill="#FFE667" stroke="#005187" strokeWidth="3" />
          <path d="M12,41 Q32,46 52,41 L46,53 Q32,59 18,53 Z" fill="#005187" />
          <text x="32" y="36" textAnchor="middle" fill="#005187" fontSize="13.5" fontWeight="900">CVF</text>
        </>
      );

    case 'bet_esp':
      return (
        <>
          <path d="M23,11 L27,6 L32,9 L37,6 L41,11 Z" fill="#D4AF37" />
          <polygon points="10,16 54,16 32,57" fill="#00954C" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="21" y="17" width="4.5" height="25" fill="#FFFFFF" />
          <rect x="30" y="17" width="4.5" height="33" fill="#FFFFFF" />
          <rect x="39" y="17" width="4.5" height="25" fill="#FFFFFF" />
          <circle cx="32" cy="30" r="8.5" fill="#FFFFFF" stroke="#00954C" strokeWidth="1.5" />
          <text x="32" y="33.5" textAnchor="middle" fill="#00954C" fontSize="8.5" fontWeight="900">B</text>
        </>
      );

    case 'rso_esp':
      return (
        <>
          <path d="M24,11 L28,6 L32,9 L36,6 L40,11 Z" fill="#D4AF37" />
          <circle cx="32" cy="36" r="21" fill="#0067B1" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="20" y="20" width="7" height="32" fill="#FFFFFF" />
          <rect x="37" y="20" width="7" height="32" fill="#FFFFFF" />
          <circle cx="32" cy="36" r="8" fill="#D4AF37" stroke="#111111" strokeWidth="1" />
          <text x="32" y="39" textAnchor="middle" fill="#0067B1" fontSize="7" fontWeight="900">RSO</text>
        </>
      );

    case 'gir_esp':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#CD2534" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="18" fill="#FFFFFF" />
          <rect x="21" y="16" width="5.5" height="32" fill="#CD2534" />
          <rect x="32" y="16" width="5.5" height="32" fill="#CD2534" />
          <text x="32" y="12.5" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="900">GIRONA</text>
        </>
      );

    case 'sev_esp':
      return (
        <ShieldBase bg="#FFFFFF" border="#D41C24">
          <rect x="13" y="11" width="18" height="19" fill="#FFFFFF" stroke="#D41C24" strokeWidth="1" />
          <rect x="33" y="11" width="18" height="19" fill="#D41C24" />
          <text x="22" y="23" textAnchor="middle" fill="#D41C24" fontSize="8" fontWeight="900">SFC</text>
          <rect x="15" y="32" width="34" height="20" fill="#D41C24" />
          <rect x="21" y="32" width="5" height="20" fill="#FFFFFF" />
          <rect x="30" y="32" width="5" height="20" fill="#FFFFFF" />
          <rect x="39" y="32" width="5" height="20" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'cel_esp':
      return (
        <>
          <path d="M24,11 L28,6 L32,9 L36,6 L40,11 Z" fill="#D4AF37" />
          <rect x="29.5" y="13" width="5" height="44" fill="#DC2626" />
          <rect x="20" y="21" width="24" height="4.5" fill="#DC2626" />
          <ellipse cx="32" cy="33" rx="11" ry="15" fill="#8AC3EE" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="32" y="36.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">RC</text>
        </>
      );

    case 'osa_esp':
      return (
        <>
          <path d="M23,11 L27,6 L32,9 L37,6 L41,11 Z" fill="#D4AF37" />
          <ShieldBase bg="#D91A21" border="#0A346F">
            <circle cx="32" cy="29" r="9" fill="#D4AF37" />
            <text x="32" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">CAO</text>
          </ShieldBase>
        </>
      );

    case 'mal_esp':
      return (
        <ShieldBase bg="#E20613" border="#D4AF37">
          <rect x="14" y="12" width="36" height="9" fill="#111111" />
          <text x="32" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">RCDM</text>
          <circle cx="32" cy="35" r="10" fill="#111111" stroke="#D4AF37" strokeWidth="1.3" />
          <text x="32" y="38.5" textAnchor="middle" fill="#FACC15" fontSize="8" fontWeight="900">M</text>
        </ShieldBase>
      );

    case 'val_esp':
      return (
        <>
          <path d="M16,12 Q32,4 48,12 L40,17 L32,12 L24,17 Z" fill="#111111" />
          <ShieldBase bg="#FACC15" border="#111111">
            <rect x="20" y="23" width="6" height="31" fill="#EE2523" />
            <rect x="30" y="23" width="6" height="34" fill="#EE2523" />
            <rect x="40" y="23" width="6" height="29" fill="#EE2523" />
            <rect x="13" y="13" width="38" height="9" fill="#111111" />
            <text x="32" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">VALENCIA</text>
          </ShieldBase>
        </>
      );

    case 'ray_esp':
      return (
        <ShieldBase bg="#FFFFFF" border="#D4AF37">
          <polygon points="14,50 48,14 51,18 17,54" fill="#E53027" />
          <text x="23" y="25" textAnchor="middle" fill="#111111" fontSize="7" fontWeight="900">R</text>
          <text x="41" y="42" textAnchor="middle" fill="#111111" fontSize="7" fontWeight="900">VM</text>
        </ShieldBase>
      );

    case 'get_esp':
      return (
        <>
          <circle cx="32" cy="33" r="25" fill="#005999" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="33" r="16" fill="#D91E2A" />
          <rect x="32" y="17" width="16" height="32" fill="#15803D" />
          <circle cx="32" cy="14" r="5" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
          <text x="32" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="900">GETAFE</text>
        </>
      );

    case 'esp_esp':
      return (
        <>
          <path d="M24,11 L28,6 L32,9 L36,6 L40,11 Z" fill="#D4AF37" />
          <circle cx="32" cy="35" r="22" fill="#FFFFFF" stroke="#D91E2A" strokeWidth="4" />
          <circle cx="32" cy="35" r="16" fill="#007FC8" />
          <polygon points="18,45 44,21 48,25 22,49" fill="#FFFFFF" />
          <text x="32" y="38.5" textAnchor="middle" fill="#007FC8" fontSize="7.5" fontWeight="900">RCDE</text>
        </>
      );

    case 'ala_esp':
      return (
        <>
          <circle cx="32" cy="32" r="26" fill="#003D99" stroke="#FFFFFF" strokeWidth="2.4" />
          <polygon points="15,24 49,21 47,36 17,39" fill="#FFFFFF" />
          <text x="32" y="33" textAnchor="middle" fill="#003D99" fontSize="8.5" fontWeight="900">DA</text>
          <text x="32" y="13" textAnchor="middle" fill="#FFFFFF" fontSize="5.2" fontWeight="900">ALAVÉS</text>
        </>
      );

    case 'lpa_esp':
      return (
        <ShieldBase bg="#FDE047" border="#0055A4">
          <rect x="13" y="32" width="38" height="24" fill="#0055A4" />
          <text x="32" y="26" textAnchor="middle" fill="#0055A4" fontSize="8" fontWeight="900">UDLP</text>
        </ShieldBase>
      );

    case 'leg_esp':
      return (
        <ShieldBase bg="#FFFFFF" border="#00529F">
          <rect x="20" y="12" width="7" height="40" fill="#00529F" />
          <rect x="37" y="12" width="7" height="40" fill="#00529F" />
          <text x="32" y="34" textAnchor="middle" fill="#111111" fontSize="8" fontWeight="900" stroke="#FFFFFF" strokeWidth="0.6">CDL</text>
        </ShieldBase>
      );

    case 'vll_esp':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#5A2D82" border="#D4AF37" count={3}>
          <circle cx="32" cy="32" r="9" fill="#D4AF37" />
          <text x="32" y="35.5" textAnchor="middle" fill="#5A2D82" fontSize="8" fontWeight="900">RV</text>
        </StripedShield>
      );

    case 'dep':
      return (
        <>
          <path d="M24,11 L28,6 L32,9 L36,6 L40,11 Z" fill="#D4AF37" />
          <circle cx="32" cy="35" r="22" fill="#FFFFFF" stroke="#00529F" strokeWidth="3.2" />
          <rect x="20" y="18" width="24" height="34" fill="#00529F" opacity="0.16" />
          <polygon points="18,45 45,21 48,24 21,48" fill="#00529F" />
          <text x="32" y="38.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">RCD</text>
        </>
      );

    case 'elc_esp2':
      return (
        <ShieldBase bg="#FACC15" border="#15803D">
          <rect x="13" y="25" width="38" height="10" fill="#15803D" />
          <rect x="13" y="35" width="38" height="20" fill="#DC2626" />
          <text x="32" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">ELCHE</text>
        </ShieldBase>
      );

    case 'lev_esp2':
      return (
        <StripedShield uid={uid} bg="#004D98" stripe="#A50044" border="#D4AF37" count={3}>
          <rect x="13" y="25" width="38" height="9" fill="#111111" />
          <text x="32" y="32" textAnchor="middle" fill="#FACC15" fontSize="7" fontWeight="900">LEVANTE</text>
        </StripedShield>
      );

    case 'rac_esp2':
      return (
        <>
          <path d="M24,11 L28,6 L32,9 L36,6 L40,11 Z" fill="#D4AF37" />
          <circle cx="32" cy="35" r="22" fill="#FFFFFF" stroke="#15803D" strokeWidth="3" />
          <rect x="17" y="23" width="30" height="20" fill="#15803D" />
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">RRC</text>
        </>
      );

    case 'mal_esp2':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#0073CF" border="#D4AF37" count={3}>
          <polygon points="14,34 50,20 50,28 14,42" fill="#FACC15" />
          <text x="32" y="34" textAnchor="middle" fill="#003D7A" fontSize="6.5" fontWeight="900">MÁLAGA</text>
        </StripedShield>
      );

    // ================== SERIE A & SERIE B ITALY ==================
    case 'ata':
      return (
        <>
          <ellipse cx="32" cy="32" rx="19" ry="26" fill="#0071BC" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M32,6 A19,26 0 0 1 32,58 Z" fill="#111111" />
          <circle cx="32" cy="30" r="10.5" fill="#FFFFFF" />
          <path d="M27,25 C31,21 37,23 36,30 C35,34 30,36 27,36 Z" fill="#111111" />
          <text x="32" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="5.5" fontWeight="900">1907</text>
        </>
      );

    case 'laz':
      return (
        <>
          <polygon points="8,18 32,12 56,18 46,24 32,20 18,24" fill="#D4AF37" />
          <path d="M16,22 H48 V38 C48,49 32,58 32,58 C32,58 16,49 16,38 Z" fill="#87D8F7" stroke="#FFFFFF" strokeWidth="2.4" />
          <rect x="20" y="25" width="24" height="7" fill="#FFFFFF" />
          <text x="32" y="30.8" textAnchor="middle" fill="#0F172A" fontSize="5.8" fontWeight="900">SS LAZIO</text>
        </>
      );

    case 'fio':
      return (
        <>
          <polygon points="32,6 56,32 32,58 8,32" fill="#4C2C92" stroke="#FFFFFF" strokeWidth="2.5" />
          <polygon points="32,12 50,32 32,52 14,32" fill="#FFFFFF" />
          <path d="M32,18 L36,28 L42,27 L35,34 L38,44 L32,39 L26,44 L29,34 L22,27 L28,28 Z" fill="#DC2626" />
        </>
      );

    case 'bol_ita':
      return (
        <>
          <ellipse cx="32" cy="32" rx="19" ry="26" fill="#1A2B56" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M16,18 V46 C22,53 28,55 32,56 V10 C28,11 22,13 16,18 Z" fill="#A51E22" />
          <rect x="33" y="27" width="16" height="6" fill="#A51E22" />
          <rect x="38" y="16" width="6" height="29" fill="#A51E22" />
          <text x="32" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">BFC</text>
        </>
      );

    case 'tor_ita':
      return (
        <ShieldBase bg="#8A1E03" border="#D4AF37">
          <rect x="13" y="10" width="38" height="9" fill="#FFFFFF" />
          <text x="32" y="17" textAnchor="middle" fill="#8A1E03" fontSize="6.5" fontWeight="900">TORINO</text>
          <path d="M23,43 L27,29 L38,26 L41,32 L36,34 L39,43 Z" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'udi_ita':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#111111" stroke="#D4AF37" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="18" fill="#FFFFFF" />
          <polygon points="32,16 44,44 20,44" fill="#111111" />
          <polygon points="32,26 38,44 26,44" fill="#FFFFFF" />
        </>
      );

    case 'gen_ita':
      return (
        <ShieldBase bg="#A81822" border="#D4AF37">
          <rect x="32" y="21" width="19" height="35" fill="#002D5A" />
          <rect x="13" y="10" width="38" height="11" fill="#FFFFFF" />
          <line x1="13" y1="15.5" x2="51" y2="15.5" stroke="#D91E2A" strokeWidth="3.2" />
          <line x1="32" y1="10" x2="32" y2="21" stroke="#D91E2A" strokeWidth="3.2" />
          <path d="M25,44 L29,28 L37,26 L40,33 L34,37 L37,44 Z" fill="#FACC15" />
        </ShieldBase>
      );

    case 'com_ita':
      return (
        <ShieldBase bg="#0055A4" border="#FFFFFF">
          <rect x="14" y="18" width="36" height="9" fill="#FFFFFF" />
          <text x="32" y="25" textAnchor="middle" fill="#0055A4" fontSize="7.2" fontWeight="900">COMO</text>
          <path d="M18,36 Q25,32 32,36 Q39,40 46,36" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
          <path d="M20,44 Q26,40 32,44 Q38,48 44,44" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
        </ShieldBase>
      );

    case 'cag_ita':
      return (
        <ShieldBase bg="#002350" border="#FFFFFF">
          <rect x="14" y="18" width="36" height="35" fill="#FFFFFF" />
          <rect x="29" y="18" width="6" height="35" fill="#A51E22" />
          <rect x="14" y="31" width="36" height="6" fill="#A51E22" />
          <rect x="13" y="10" width="38" height="9" fill="#A51E22" />
          <text x="32" y="17" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">CAGLIARI</text>
        </ShieldBase>
      );

    case 'par_ita':
      return (
        <ShieldBase bg="#FFFFFF" border="#111111">
          <rect x="32" y="17" width="19" height="38" fill="#FACC15" />
          <rect x="37" y="17" width="5" height="38" fill="#003D99" />
          <rect x="20" y="17" width="5" height="38" fill="#111111" />
          <rect x="13" y="30" width="20" height="5" fill="#111111" />
          <rect x="13" y="10" width="38" height="8" fill="#FACC15" />
          <text x="32" y="16" textAnchor="middle" fill="#111111" fontSize="5.8" fontWeight="900">PARMA</text>
        </ShieldBase>
      );

    case 'lec_ita':
      return (
        <StripedShield uid={uid} bg="#FACC15" stripe="#DA291C" border="#004D98" count={3}>
          <rect x="13" y="10" width="38" height="11" fill="#004D98" />
          <text x="32" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900">LECCE</text>
        </StripedShield>
      );

    case 'ver_ita':
      return (
        <>
          <path d="M12,15 L26,20 L26,48 L12,35 Z" fill="#FACC15" stroke="#003087" strokeWidth="1.8" />
          <path d="M52,15 L38,20 L38,48 L52,35 Z" fill="#FACC15" stroke="#003087" strokeWidth="1.8" />
          <rect x="28" y="22" width="8" height="34" fill="#FACC15" stroke="#003087" strokeWidth="1.8" />
        </>
      );

    case 'mon_ita':
      return (
        <ShieldBase bg="#E30613" border="#FFFFFF">
          <rect x="28" y="10" width="8" height="46" fill="#FFFFFF" />
          <text x="32" y="35" textAnchor="middle" fill="#111111" fontSize="8" fontWeight="900">MON</text>
        </ShieldBase>
      );

    case 'emp_ita':
      return (
        <>
          <defs>
            <clipPath id={`cx_${uid}`}>
              <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#cx_${uid})`}>
            <rect x="0" y="0" width="64" height="64" fill="#0057A6" />
            <polygon points="8,49 48,9 56,17 16,57" fill="#FFFFFF" />
            <rect x="12" y="10" width="40" height="8.5" fill="#003974" />
            <text x="32" y="16.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="900">EMPOLI</text>
          </g>
          <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.3" />
          <text x="32" y="40" textAnchor="middle" fill="#D4AF37" fontSize="11" fontWeight="900">EFC</text>
        </>
      );

    case 'ven_ita':
      return (
        <>
          <circle cx="32" cy="32" r="25" fill="#111111" stroke="#F97316" strokeWidth="2.5" />
          <path d="M18,28 L32,18 L46,28 L42,38 H22 Z" fill="#15803D" />
          <text x="32" y="45" textAnchor="middle" fill="#F97316" fontSize="9.5" fontWeight="900">VFC</text>
        </>
      );

    case 'cre_ita2':
      return (
        <StripedShield uid={uid} bg="#A51E22" stripe="#CBD5E1" border="#D4AF37" count={3}>
          <circle cx="32" cy="32" r="12" fill="#FFFFFF" stroke="#A51E22" strokeWidth="1.5" />
          <text x="32" y="36" textAnchor="middle" fill="#A51E22" fontSize="10" fontWeight="900">USC</text>
        </StripedShield>
      );

    case 'pis_ita2':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#0055A4" border="#FFFFFF" count={2}>
          <circle cx="24" cy="34" r="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1" />
          <rect x="35" y="25" width="7" height="19" fill="#FFFFFF" />
          <text x="32" y="17" textAnchor="middle" fill="#FFFFFF" fontSize="6.8" fontWeight="900">PISA</text>
        </StripedShield>
      );

    case 'sas_ita2':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#009E49" border="#FFFFFF" count={2}>
          <rect x="13" y="10" width="38" height="11" fill="#009E49" />
          <text x="32" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">SASSUOLO</text>
        </StripedShield>
      );

    // ================== BUNDESLIGA ==================
    case 'stu':
      return (
        <ShieldBase bg="#FFFFFF" border="#E32219">
          <rect x="14" y="23" width="36" height="8" fill="#E32219" />
          <text x="32" y="20" textAnchor="middle" fill="#111111" fontSize="8" fontWeight="900">VfB</text>
          <polygon points="22,35 42,35 32,50" fill="#FACC15" stroke="#111111" strokeWidth="1" />
        </ShieldBase>
      );

    case 'ein':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#E1000F" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="20" fill="#FFFFFF" />
          <path d="M16,25 L32,16 L48,25 L41,38 L32,46 L23,38 Z" fill="#E1000F" />
          <text x="32" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">SGE</text>
        </>
      );

    case 'fre':
      return (
        <>
          <ellipse cx="32" cy="32" rx="19" ry="26" fill="#111111" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M32,6 A19,26 0 0 0 32,58 Z" fill="#FFFFFF" />
          <path d="M22,22 L31,18 L31,32 L22,28 Z" fill="#111111" />
          <text x="41" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">SCF</text>
        </>
      );

    case 'mai':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#C3141E" stroke="#FFFFFF" strokeWidth="2.4" />
          <text x="32" y="38.5" textAnchor="middle" fill="#FFFFFF" fontSize="15.5" fontWeight="900">05</text>
        </>
      );

    case 'wol_ger':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#65B32E" stroke="#FFFFFF" strokeWidth="2.6" />
          <circle cx="32" cy="32" r="21" fill="#FFFFFF" />
          <path
            d="M17,21 L24,44 L32,27 L40,44 L47,21"
            fill="none"
            stroke="#65B32E"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="17.5" fill="none" stroke="#65B32E" strokeWidth="1.2" opacity="0.5" />
        </>
      );

    case 'bmg':
      return (
        <>
          <polygon points="32,6 52,32 32,58 12,32" fill="#111111" stroke="#FFFFFF" strokeWidth="2.4" />
          <polygon points="32,14 45,32 32,50 19,32" fill="#FFFFFF" />
          <text x="32" y="38" textAnchor="middle" fill="#111111" fontSize="17" fontWeight="900">B</text>
        </>
      );

    case 'uni_ger':
      return (
        <>
          <rect x="8" y="23" width="48" height="18" rx="3" fill="#EB1923" stroke="#FACC15" strokeWidth="2.2" />
          <text x="32" y="35.5" textAnchor="middle" fill="#FACC15" fontSize="9.5" fontWeight="900">UNION</text>
        </>
      );

    case 'wer_ger':
      return (
        <>
          <polygon points="32,6 54,32 32,58 10,32" fill="#1D9053" stroke="#FFFFFF" strokeWidth="2.4" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="serif">W</text>
        </>
      );

    case 'aug_ger':
      return (
        <ShieldBase bg="#FFFFFF" border="#BA3733">
          <rect x="13" y="10" width="38" height="10" fill="#BA3733" />
          <text x="32" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">FCA</text>
          <ellipse cx="32" cy="33" rx="6.5" ry="9" fill="#006633" />
          <rect x="29" y="41" width="6" height="8" fill="#FACC15" />
        </ShieldBase>
      );

    case 'hof_ger':
      return (
        <ShieldBase bg="#1C63B7" border="#FFFFFF">
          <polygon points="14,34 50,24 50,32 14,42" fill="#FFFFFF" opacity="0.25" />
          <text x="32" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">TSG</text>
          <text x="32" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">1899</text>
        </ShieldBase>
      );

    case 'hei_ger':
      return (
        <ShieldBase bg="#003D7A" border="#FFFFFF">
          <rect x="13" y="10" width="38" height="10" fill="#003D7A" />
          <circle cx="32" cy="36" r="13.5" fill="#E30613" stroke="#FFFFFF" strokeWidth="1.6" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">FCH</text>
        </ShieldBase>
      );

    case 'stp_ger':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#FFFFFF" stroke="#624234" strokeWidth="3" />
          <circle cx="32" cy="32" r="15" fill="#624234" />
          <rect x="27" y="23" width="10" height="14" fill="#FFFFFF" />
          <text x="32" y="13" textAnchor="middle" fill="#624234" fontSize="5" fontWeight="900">ST. PAULI</text>
        </>
      );

    case 'kol_ger':
      return (
        <>
          <circle cx="32" cy="35" r="22" fill="#ED1C24" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M26,22 L32,10 L41,17 L36,26 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">KÖLN</text>
        </>
      );

    case 'hsv_ger':
      return (
        <>
          <rect x="10" y="14" width="44" height="36" fill="#005CA9" stroke="#FFFFFF" strokeWidth="2" />
          <polygon points="32,17 50,32 32,47 14,32" fill="#FFFFFF" />
          <polygon points="32,24 41,32 32,40 23,32" fill="#111111" />
        </>
      );

    // ================== LIGUE 1 & LIGUE 2 ==================
    case 'mon':
      return (
        <>
          <path d="M24,11 L28,6 L32,9 L36,6 L40,11 Z" fill="#D4AF37" />
          <ShieldBase bg="#FFFFFF" border="#D4AF37">
            <polygon points="12,9 52,9 12,48" fill="#E51B22" />
            <rect x="13" y="13" width="38" height="7" fill="#E51B22" />
            <text x="32" y="18.5" textAnchor="middle" fill="#FFFFFF" fontSize="5" fontWeight="900">ASM</text>
          </ShieldBase>
        </>
      );

    case 'lil':
      return (
        <>
          <polygon points="32,7 55,23 47,54 17,54 9,23" fill="#E01E13" stroke="#1C284C" strokeWidth="3" />
          <path d="M22,34 L27,20 L38,22 L42,30 L33,36 Z" fill="#FFFFFF" />
          <rect x="18" y="40" width="28" height="9" fill="#1C284C" />
          <text x="32" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">LOSC</text>
        </>
      );

    case 'lyo':
      return (
        <>
          <defs>
            <clipPath id={`cx_${uid}`}>
              <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#cx_${uid})`}>
            <rect x="0" y="0" width="32" height="64" fill="#DA291C" />
            <rect x="32" y="0" width="32" height="64" fill="#14387F" />
            <rect x="12" y="9" width="40" height="10" fill="#FFFFFF" />
            <text x="32" y="16.5" textAnchor="middle" fill="#14387F" fontSize="8" fontWeight="900">OL</text>
            {/* Gold Lion rampant inside OL badge */}
            <path d="M27,48 L28,36 L24,31 L27,26 L34,25 L38,29 L35,34 L39,38 L34,48 Z" fill="#FACC15" stroke="#111111" strokeWidth="0.6" />
          </g>
          <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#D4AF37" strokeWidth="2.4" />
        </>
      );

    case 'nic':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#D71920" border="#D4AF37" count={3}>
          <rect x="16" y="17" width="32" height="11" fill="#111111" />
          <text x="32" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">NICE</text>
        </StripedShield>
      );

    case 'len':
      return (
        <ShieldBase bg="#FACC15" border="#111111">
          <path d="M12,20 H32 V59 C32,59 12,48 12,34 Z" fill="#EC1C24" />
          <rect x="12" y="9" width="40" height="11" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
          <text x="32" y="17" textAnchor="middle" fill="#111111" fontSize="7" fontWeight="900">RCL</text>
        </ShieldBase>
      );

    case 'str':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#009FE3" stroke="#FFFFFF" strokeWidth="2.4" />
          <polygon points="32,15 44,44 20,44" fill="#FFFFFF" />
          <text x="32" y="39" textAnchor="middle" fill="#009FE3" fontSize="8" fontWeight="900">RCS</text>
        </>
      );

    case 'ren':
      return (
        <ShieldBase bg="#E30613" border="#111111">
          <rect x="21" y="11" width="6" height="43" fill="#111111" />
          <rect x="37" y="11" width="6" height="43" fill="#111111" />
          <circle cx="32" cy="32" r="9.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
          <text x="32" y="35.5" textAnchor="middle" fill="#E30613" fontSize="8.5" fontWeight="900">SR</text>
        </ShieldBase>
      );

    case 'bre_fra':
      return (
        <>
          <defs>
            <clipPath id={`cx_${uid}`}>
              <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#cx_${uid})`}>
            <rect x="0" y="0" width="64" height="64" fill="#EA1B26" />
            <polygon points="10,48 48,10 55,17 17,55" fill="#FFFFFF" />
            <rect x="12" y="9" width="20" height="12" fill="#FFFFFF" />
            <circle cx="18" cy="14" r="1.4" fill="#111111" />
            <circle cx="25" cy="14" r="1.4" fill="#111111" />
            <text x="36" y="41" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">29</text>
          </g>
          <path d="M12,9 H52 V34 C52,48 32,59 32,59 C32,59 12,48 12,34 Z" fill="none" stroke="#FFFFFF" strokeWidth="2.3" />
        </>
      );

    case 'tou':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#6D28D9" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="20.5" fill="none" stroke="#FACC15" strokeWidth="1.2" />
          <path d="M29,16 H35 V29 H48 V35 H35 V48 H29 V35 H16 V29 H29 Z" fill="#FFFFFF" opacity="0.24" />
          <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="900">TFC</text>
        </>
      );

    case 'aux':
      return (
        <ShieldBase bg="#005596" border="#FFFFFF">
          <polygon points="32,18 39,29 50,32 39,35 32,46 25,35 14,32 25,29" fill="#FFFFFF" />
          <text x="32" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">AJA</text>
        </ShieldBase>
      );

    case 'rei':
      return (
        <ShieldBase bg="#DC2626" border="#FFFFFF">
          <polygon points="22,20 26,13 32,17 38,13 42,20" fill="#FACC15" />
          <rect x="15" y="25" width="34" height="12" fill="#FFFFFF" />
          <text x="32" y="34" textAnchor="middle" fill="#DC2626" fontSize="8.5" fontWeight="900">REIMS</text>
          <text x="32" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">1931</text>
        </ShieldBase>
      );

    case 'nan':
      return (
        <ShieldBase bg="#FFFFFF" border="#009E49">
          <text x="32" y="40" textAnchor="middle" fill="#009E49" fontSize="22" fontWeight="900">N</text>
          <text x="32" y="17" textAnchor="middle" fill="#009E49" fontSize="5.5" fontWeight="900">FC NANTES</text>
        </ShieldBase>
      );

    case 'ang':
      return (
        <ShieldBase bg="#111111" border="#D4AF37">
          <rect x="20" y="25" width="24" height="28" fill="#FFFFFF" />
          <rect x="29" y="25" width="6" height="28" fill="#111111" />
          <text x="32" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">SCO</text>
        </ShieldBase>
      );

    case 'leh':
      return (
        <ShieldBase bg="#162955" border="#87CEFA">
          <rect x="32" y="10" width="20" height="47" fill="#0A1B3D" />
          <circle cx="32" cy="36" r="10" fill="#87CEFA" />
          <text x="32" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">HAC</text>
        </ShieldBase>
      );

    case 'ase':
      return (
        <>
          <polygon points={STAR_5} transform="translate(32,9) scale(0.95)" fill="#FACC15" />
          <path d="M12,15 H52 V35 C52,48 32,59 32,59 C32,59 12,48 12,35 Z" fill="#009246" stroke="#FFFFFF" strokeWidth="2.4" />
          <rect x="24" y="17" width="5" height="6" fill="#0055A4" />
          <rect x="29.5" y="17" width="5" height="6" fill="#FFFFFF" />
          <rect x="35" y="17" width="5" height="6" fill="#EF4444" />
          <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">ASSE</text>
        </>
      );

    case 'mtp':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#0B2241" stroke="#F36E21" strokeWidth="3" />
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">MHSC</text>
        </>
      );

    case 'pfc':
      return (
        <ShieldBase bg="#11224D" border="#CBD5E1">
          <path d="M32,16 L38,44 H33 L32,37 L31,44 H26 Z" fill="#FFFFFF" />
          <text x="32" y="17" textAnchor="middle" fill="#FFFFFF" fontSize="5.6" fontWeight="900">PARIS FC</text>
        </ShieldBase>
      );

    case 'lor_fra2':
      return (
        <ShieldBase bg="#F47920" border="#111111">
          <rect x="13" y="18" width="38" height="10" fill="#111111" />
          <text x="32" y="25.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">LORIENT</text>
          <ellipse cx="32" cy="39" rx="9" ry="4" fill="#FFFFFF" stroke="#111111" strokeWidth="1" />
        </ShieldBase>
      );

    case 'met_fra2':
      return (
        <ShieldBase bg="#FFFFFF" border="#6D1D3A">
          <rect x="29" y="14" width="6" height="36" fill="#6D1D3A" />
          <rect x="21" y="20" width="22" height="5" fill="#6D1D3A" />
          <rect x="18" y="30" width="28" height="5" fill="#6D1D3A" />
        </ShieldBase>
      );

    // ================== LIGA PORTUGAL & LIGA 2 ==================
    case 'bra_por':
      return (
        <ShieldBase bg="#E30613" border="#FFFFFF">
          <rect x="14" y="10" width="36" height="9" fill="#CBD5E1" />
          <rect x="25" y="22" width="14" height="22" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#E30613" fontSize="8" fontWeight="900">SCB</text>
        </ShieldBase>
      );

    case 'vit_por':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <rect x="32" y="10" width="20" height="47" fill="#FFFFFF" />
          <text x="32" y="37" textAnchor="middle" fill="#111111" stroke="#FFFFFF" strokeWidth="0.7" fontSize="11.5" fontWeight="900">VSC</text>
        </ShieldBase>
      );

    case 'fam_por':
      return (
        <ShieldBase bg="#0D2D6C" border="#D4AF37">
          <rect x="32" y="19" width="19" height="36" fill="#FFFFFF" />
          <rect x="13" y="10" width="38" height="9" fill="#D4AF37" />
          <text x="32" y="17" textAnchor="middle" fill="#0D2D6C" fontSize="6.8" fontWeight="900">FCF</text>
        </ShieldBase>
      );

    case 'mor_por':
      return (
        <>
          <polygon points="8,24 56,24 44,32 20,32" fill="#D4AF37" />
          <ShieldBase bg="#15803D" border="#FFFFFF">
            <polygon points="14,12 50,12 14,50" fill="#FFFFFF" opacity="0.25" />
            <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">MFC</text>
          </ShieldBase>
        </>
      );

    case 'stc_por':
      return (
        <ShieldBase bg="#D21034" border="#FFFFFF">
          <path d="M21,39 C26,29 36,24 44,29 C38,34 35,38 38,44 Z" fill="#FFFFFF" />
          <text x="32" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">AÇORES</text>
        </ShieldBase>
      );

    case 'est_por':
      return (
        <>
          <polygon points="10,12 54,12 32,58" fill="#FACC15" stroke="#003D99" strokeWidth="2.5" />
          <text x="32" y="31" textAnchor="middle" fill="#003D99" fontSize="8" fontWeight="900">GDEP</text>
        </>
      );

    case 'cas_por':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <rect x="29" y="16" width="6" height="32" fill="#DC2626" />
          <rect x="18" y="27" width="28" height="6" fill="#DC2626" />
          <text x="20" y="21" fill="#FFFFFF" fontSize="6" fontWeight="900">C</text>
          <text x="41" y="21" fill="#FFFFFF" fontSize="6" fontWeight="900">P</text>
        </ShieldBase>
      );

    case 'rio_por':
      return (
        <ShieldBase bg="#15803D" border="#FACC15">
          <path d="M22,36 L42,36 L38,43 H26 Z" fill="#FACC15" />
          <polygon points="32,16 39,34 25,34" fill="#FFFFFF" />
          <text x="32" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="5.8" fontWeight="900">RAFC</text>
        </ShieldBase>
      );

    case 'gil_por':
      return (
        <ShieldBase bg="#0044AA" border="#FFFFFF">
          <polygon points="12,9 52,9 52,32 12,18" fill="#D91E2A" />
          <rect x="23" y="26" width="18" height="16" fill="#FFFFFF" />
          <text x="32" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">GVFC</text>
        </ShieldBase>
      );

    case 'aro_por':
      return (
        <>
          <circle cx="32" cy="34" r="23" fill="#FACC15" stroke="#0055A4" strokeWidth="2.4" />
          <rect x="21" y="18" width="22" height="24" fill="#0055A4" />
          <text x="32" y="34" textAnchor="middle" fill="#FACC15" fontSize="8" fontWeight="900">FCA</text>
        </>
      );

    case 'ama_por':
      return (
        <ShieldBase bg="#D91E2A" border="#FFFFFF">
          <rect x="32" y="10" width="20" height="47" fill="#15803D" />
          <polygon points={STAR_5} transform="translate(32,33) scale(2.1)" fill="#FACC15" />
        </ShieldBase>
      );

    case 'nac_por':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#FACC15" stroke="#6D28D9" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="14" fill="#111111" stroke="#FFFFFF" strokeWidth="1.4" />
          <rect x="27" y="20" width="4" height="24" fill="#FFFFFF" />
          <rect x="33" y="20" width="4" height="24" fill="#FFFFFF" />
        </>
      );

    case 'avs_por':
      return (
        <ShieldBase bg="#DC2626" border="#FFFFFF">
          <rect x="32" y="10" width="19" height="47" fill="#111111" />
          <polygon points="18,41 32,20 46,41 39,41 32,29 25,41" fill="#FACC15" />
          <rect x="16" y="42" width="32" height="8" fill="#111111" stroke="#FFFFFF" strokeWidth="0.9" />
          <text x="32" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">AVS</text>
        </ShieldBase>
      );

    case 'boa_por':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <rect x="16" y="15" width="16" height="16" fill="#FFFFFF" />
          <rect x="32" y="31" width="16" height="16" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#D4AF37" fontSize="9.5" fontWeight="900">BFC</text>
        </ShieldBase>
      );

    case 'far_por':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <rect x="32" y="10" width="20" height="47" fill="#FFFFFF" />
          <text x="32" y="37" textAnchor="middle" fill="#111111" stroke="#FFFFFF" strokeWidth="0.6" fontSize="10" fontWeight="900">SCF</text>
        </ShieldBase>
      );

    case 'mar_por':
      return (
        <>
          <circle cx="32" cy="32" r="25" fill="#15803D" stroke="#D21034" strokeWidth="3" />
          <circle cx="32" cy="32" r="14" fill="#FACC15" />
          <text x="32" y="36" textAnchor="middle" fill="#15803D" fontSize="9.5" fontWeight="900">CSM</text>
        </>
      );

    case 'aca_por2':
      return (
        <ShieldBase bg="#111111" border="#FACC15">
          <polygon points="24,19 40,19 44,30 32,46 20,30" fill="#FFFFFF" stroke="#FACC15" strokeWidth="1.4" />
          <rect x="29" y="21" width="6" height="22" fill="#111111" />
          <rect x="22" y="27" width="20" height="5" fill="#111111" />
          <text x="32" y="53" textAnchor="middle" fill="#FACC15" fontSize="5.8" fontWeight="900">VISEU</text>
        </ShieldBase>
      );

    case 'alv_por2':
      return (
        <>
          <circle cx="32" cy="33" r="24" fill="#FFFFFF" stroke="#FACC15" strokeWidth="3" />
          <polygon points="18,18 32,28 44,44 20,34" fill="#0055A4" />
          <text x="32" y="48" textAnchor="middle" fill="#111111" fontSize="6.5" fontWeight="900">FCA</text>
        </>
      );

    case 'tor_por2':
      return (
        <ShieldBase bg="#003D99" border="#D4AF37">
          <rect x="20" y="19" width="24" height="18" fill="#D91E2A" />
          <text x="32" y="49" textAnchor="middle" fill="#FACC15" fontSize="7" fontWeight="900">SCUT</text>
        </ShieldBase>
      );

    // ================== SAUDI PRO LEAGUE ==================
    case 'alq_ksa':
      return (
        <ShieldBase bg="#B91C1C" border="#FACC15">
          <path d="M23,20 L23,44 M32,16 L32,46 M41,20 L41,38" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
        </ShieldBase>
      );

    case 'alsh_ksa':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#EA580C" strokeWidth="2.5" />
          <text x="32" y="36" textAnchor="middle" fill="#111111" fontSize="9.5" fontWeight="900">SHB</text>
        </>
      );

    case 'alet_ksa':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#15803D" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="16" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#15803D" fontSize="9.5" fontWeight="900">ETT</text>
        </>
      );

    case 'alta_ksa':
      return (
        <ShieldBase bg="#FACC15" border="#1E3A8A">
          <circle cx="32" cy="34" r="12" fill="#1E3A8A" />
          <text x="32" y="37.5" textAnchor="middle" fill="#FACC15" fontSize="8.5" fontWeight="900">TAA</text>
        </ShieldBase>
      );

    case 'neom_ksa':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#0F4C81" stroke="#38BDF8" strokeWidth="2.4" />
          <polygon points="32,13 48,38 16,38" fill="none" stroke="#F59E0B" strokeWidth="3" />
          <text x="32" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">NEOM</text>
        </>
      );

    case 'alfa_ksa':
      return (
        <ShieldBase bg="#003D99" border="#FFFFFF">
          <polygon points="20,22 44,16 40,26 20,32" fill="#22C55E" />
          <polygon points="20,34 42,28 38,38 20,44" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'alkh_ksa':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#006847" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M22,42 L32,18 L39,34 L44,31 L34,44 Z" fill="#FFFFFF" />
        </>
      );

    case 'alfh_ksa':
      return (
        <ShieldBase bg="#EA580C" border="#0055A4">
          <circle cx="32" cy="35" r="12" fill="#FFFFFF" stroke="#0055A4" strokeWidth="1.6" />
          <text x="32" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">FAYHA</text>
        </ShieldBase>
      );

    case 'alry_ksa':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#DC2626" border="#D4AF37" count={3}>
          <rect x="13" y="10" width="38" height="10" fill="#111111" />
          <text x="32" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">RIYADH</text>
        </StripedShield>
      );

    case 'dam_ksa':
      return (
        <ShieldBase bg="#B91C1C" border="#FACC15">
          <polygon points="14,13 50,13 32,27" fill="#FACC15" />
          <circle cx="32" cy="37" r="10.5" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="1.2" />
          <text x="32" y="40.5" textAnchor="middle" fill="#B91C1C" fontSize="7.5" fontWeight="900">DAMAC</text>
        </ShieldBase>
      );

    case 'alko_ksa':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="19" fill="#15803D" stroke="#FACC15" strokeWidth="1.4" />
          <path d="M24,25 L32,17 L40,25 L36,41 H28 Z" fill="#FFFFFF" opacity="0.25" />
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">KHO</text>
        </>
      );

    case 'alok_ksa':
      return (
        <ShieldBase bg="#2563EB" border="#FFFFFF">
          <polygon points="14,47 50,17 50,25 14,55" fill="#FFFFFF" opacity="0.25" />
          <circle cx="32" cy="31" r="11.5" fill="#111111" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="32" y="34.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">OKH</text>
        </ShieldBase>
      );

    case 'alor_ksa':
      return (
        <ShieldBase bg="#FACC15" border="#1E3A8A">
          <rect x="13" y="25" width="38" height="11" fill="#1E3A8A" />
          <text x="32" y="33.5" textAnchor="middle" fill="#FACC15" fontSize="7.5" fontWeight="900">OROBAH</text>
          <polygon points={STAR_5} transform="translate(32,17) scale(0.95)" fill="#1E3A8A" />
        </ShieldBase>
      );

    case 'alwe_ksa':
      return (
        <ShieldBase bg="#DC2626" border="#FFFFFF">
          <path d="M18,22 L32,14 L46,22 V36 L32,48 L18,36 Z" fill="#991B1B" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">WEHDA</text>
        </ShieldBase>
      );

    case 'haz_ksa2':
      return (
        <ShieldBase bg="#FACC15" border="#1E3A8A">
          <path d="M22,22 H42 L22,38 H42" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        </ShieldBase>
      );

    case 'abh_ksa2':
      return (
        <ShieldBase bg="#FFFFFF" border="#1E3A8A">
          <rect x="29" y="25" width="6" height="24" fill="#DC2626" />
          <text x="32" y="21" textAnchor="middle" fill="#1E3A8A" fontSize="7.5" fontWeight="900">ABHA</text>
        </ShieldBase>
      );

    case 'fai_ksa2':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#7F1D1D" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="15" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#7F1D1D" fontSize="9.5" fontWeight="900">FAI</text>
        </>
      );

    // ================== MLS (USA_1) ==================
    case 'lag':
      return (
        <ShieldBase bg="#00245D" border="#FFD200">
          <polygon points="15,24 32,12 49,24 32,48" fill="#0065A4" />
          <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">LA</text>
        </ShieldBase>
      );

    case 'clb':
      return (
        <>
          <polygon points="13,12 51,12 51,38 32,57 13,38" fill="#111111" stroke="#FEDD00" strokeWidth="2.6" />
          <path d="M22,19 H44 V26 H29 V38 H44 V45 H22 Z" fill="#FEDD00" />
          <text x="36" y="35" textAnchor="middle" fill="#FEDD00" fontSize="7" fontWeight="900">96</text>
        </>
      );

    case 'cin':
      return (
        <ShieldBase bg="#003087" border="#FE5000">
          <polygon points="13,34 51,26 51,48 32,57 13,48" fill="#FE5000" />
          <text x="32" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">FCC</text>
        </ShieldBase>
      );

    case 'sea':
      return (
        <ShieldBase bg="#5D9732" border="#005595">
          <rect x="29.5" y="14" width="5" height="32" fill="#FFFFFF" />
          <path d="M22,26 H42 L38,22 H26 Z" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'atl_usa':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#111111" stroke="#A19060" strokeWidth="2.8" />
          <rect x="20" y="14" width="5" height="36" fill="#80000A" />
          <rect x="29.5" y="14" width="5" height="36" fill="#80000A" />
          <rect x="39" y="14" width="5" height="36" fill="#80000A" />
          <circle cx="32" cy="32" r="18" fill="none" stroke="#A19060" strokeWidth="1.5" />
          <path d="M23,44 L32,16 L41,44 M26,35 H38" fill="none" stroke="#A19060" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );

    case 'nycfc':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#041E42" stroke="#6CADDF" strokeWidth="2.8" />
          <circle cx="32" cy="32" r="16" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#041E42" fontSize="10" fontWeight="900">NYC</text>
        </>
      );

    case 'nyrb':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#FFFFFF" stroke="#002F65" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="8" fill="#FACC15" />
          <polygon points="14,31 28,27 28,35" fill="#ED1E36" />
          <polygon points="50,31 36,27 36,35" fill="#ED1E36" />
          <text x="32" y="17" textAnchor="middle" fill="#002F65" fontSize="6" fontWeight="900">Red Bull</text>
        </>
      );

    case 'orl':
      return (
        <ShieldBase bg="#633492" border="#FDE192">
          <circle cx="32" cy="29" r="11" fill="#FDE192" />
          <text x="32" y="32.5" textAnchor="middle" fill="#633492" fontSize="8" fontWeight="900">ORL</text>
        </ShieldBase>
      );

    case 'phi':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#071B2C" stroke="#B19B69" strokeWidth="3" />
          <circle cx="32" cy="32" r="15" fill="#418FDE" />
          <text x="32" y="36.5" textAnchor="middle" fill="#B19B69" fontSize="9.5" fontWeight="900">DOOP</text>
        </>
      );

    case 'char':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#111111" stroke="#1A85C8" strokeWidth="2.6" />
          <polygon points="21,38 24,25 29,31 32,23 35,31 40,25 43,38" fill="#1A85C8" />
        </>
      );

    case 'hou':
      return (
        <>
          <polygon points="32,7 53,21 53,43 32,57 11,43 11,21" fill="#101820" stroke="#F36600" strokeWidth="2.6" />
          <text x="32" y="37" textAnchor="middle" fill="#F36600" fontSize="11.5" fontWeight="900">HD</text>
        </>
      );

    case 'dal':
      return (
        <ShieldBase bg="#00205B" border="#BF0D3E">
          <polygon points="13,26 51,26 32,57" fill="#BF0D3E" />
          <text x="32" y="21" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">FC DALLAS</text>
          <path d="M22,33 L32,38 L42,33 L38,40 L26,40 Z" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'min_usa':
      return (
        <ShieldBase bg="#111111" border="#9BCBEB">
          <polygon points="13,20 51,14 51,38 32,57 13,44" fill="#9BCBEB" opacity="0.3" />
          <polygon points="24,40 44,18 44,32 32,42" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'por_usa':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#004812" stroke="#D69A00" strokeWidth="2.6" />
          <rect x="29.5" y="20" width="5" height="24" fill="#FFFFFF" />
          <rect x="20" y="19" width="24" height="6" fill="#FFFFFF" />
        </>
      );

    case 'rsl':
      return (
        <ShieldBase bg="#013A81" border="#B30838">
          <circle cx="32" cy="33" r="12" fill="#B30838" stroke="#F1B300" strokeWidth="1.6" />
          <text x="32" y="37" textAnchor="middle" fill="#F1B300" fontSize="11" fontWeight="900">RSL</text>
        </ShieldBase>
      );

    case 'van_usa':
      return (
        <>
          <polygon points="32,6 54,32 32,58 10,32" fill="#00245E" stroke="#9DC2EA" strokeWidth="2.6" />
          <polygon points="16,28 32,14 48,28" fill="#FFFFFF" />
          <text x="32" y="40" textAnchor="middle" fill="#9DC2EA" fontSize="8" fontWeight="900">VWFC</text>
        </>
      );

    case 'nas_usa':
      return (
        <ShieldBase bg="#ECE83A" border="#1F1646">
          <rect x="23" y="18" width="3.5" height="24" fill="#1F1646" />
          <polygon points="26.5,18 37.5,42 40.5,42 29.5,18" fill="#1F1646" />
          <rect x="37.5" y="18" width="3.5" height="24" fill="#1F1646" />
        </ShieldBase>
      );

    case 'sdc_usa':
      return (
        <ShieldBase bg="#041E42" border="#98A4AE">
          <circle cx="32" cy="35" r="12" fill="#00A3E0" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="32" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="5.8" fontWeight="900">SAN DIEGO</text>
        </ShieldBase>
      );

    // ================== ARGENTINA & CONMEBOL ==================
    case 'hur_arg':
      return (
        <ShieldBase bg="#FFFFFF" border="#E30613">
          <circle cx="32" cy="31" r="14" fill="#E30613" />
          <circle cx="32" cy="31" r="10" fill="#FFFFFF" />
          <text x="32" y="34.5" textAnchor="middle" fill="#E30613" fontSize="8.5" fontWeight="900">CAH</text>
        </ShieldBase>
      );

    case 'dyj_arg':
      return (
        <ShieldBase bg="#007A33" border="#FACC15">
          <rect x="14" y="25" width="36" height="10" fill="#FACC15" />
          <text x="32" y="33" textAnchor="middle" fill="#007A33" fontSize="8.5" fontWeight="900">DyJ</text>
        </ShieldBase>
      );

    case 'bel_arg':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#009CDE" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="15" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#009CDE" fontSize="9.5" fontWeight="900">CAB</text>
        </>
      );

    case 'uni_arg':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#D91E2A" border="#D91E2A" count={3}>
          <rect x="15" y="26" width="34" height="9" fill="#FFFFFF" stroke="#D91E2A" strokeWidth="1" />
          <text x="32" y="33" textAnchor="middle" fill="#D91E2A" fontSize="7.5" fontWeight="900">CAU</text>
        </StripedShield>
      );

    case 'ban_arg':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#007A33" border="#007A33" count={2}>
          <rect x="14" y="10" width="36" height="10" fill="#007A33" />
          <text x="32" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">CAB</text>
        </StripedShield>
      );

    case 'tig_arg':
      return (
        <ShieldBase bg="#0044AA" border="#FFFFFF">
          <rect x="13" y="24" width="38" height="12" fill="#D91E2A" />
          <text x="32" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">TIGRE</text>
        </ShieldBase>
      );

    case 'pla_arg':
      return (
        <ShieldBase bg="#FFFFFF" border="#5C3A21">
          <polygon points="12,18 52,18 32,57" fill="#5C3A21" />
          <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">CAP</text>
        </ShieldBase>
      );

    case 'irv_arg':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#1D2B64" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="15" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#1D2B64" fontSize="9.5" fontWeight="900">CSIR</text>
        </>
      );

    case 'ins_arg':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#D91E2A" border="#D91E2A" count={3}>
          <rect x="13" y="10" width="38" height="9" fill="#D91E2A" />
          <text x="32" y="17" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900">IACC</text>
        </StripedShield>
      );

    case 'atu_arg':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#38BDF8" border="#0284C7" count={3}>
          <text x="32" y="35" textAnchor="middle" fill="#0F172A" fontSize="8.5" fontWeight="900">CAT</text>
        </StripedShield>
      );

    case 'cco_arg':
    case 'gme_arg':
    case 'alm_arg2':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#FFFFFF" border="#111111" count={3}>
          <circle cx="32" cy="32" r="9.5" fill="#111111" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="32" y="35.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">
            {clubId === 'cco_arg' ? 'CC' : clubId === 'gme_arg' ? 'GYE' : 'AB'}
          </text>
        </StripedShield>
      );

    case 'bar_arg':
    case 'est_ba_arg2':
    case 'smt_arg2':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#DC2626" border="#111111" count={3}>
          <circle cx="32" cy="32" r="9" fill="#111111" />
          <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">
            {clubId === 'bar_arg' ? 'BACC' : clubId === 'smt_arg2' ? 'SMT' : 'CAE'}
          </text>
        </StripedShield>
      );

    case 'sar_arg':
    case 'fer_arg':
      return (
        <ShieldBase bg="#15803D" border="#FFFFFF">
          <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">
            {clubId === 'sar_arg' ? 'CAS' : 'FCO'}
          </text>
        </ShieldBase>
      );

    case 'rie_arg':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <polygon points="14,48 48,14 51,18 17,52" fill="#FFFFFF" />
          <text x="32" y="35" textAnchor="middle" fill="#111111" fontSize="8" fontWeight="900">CDR</text>
        </ShieldBase>
      );

    case 'ald_arg':
      return (
        <StripedShield uid={uid} bg="#15803D" stripe="#FACC15" border="#FACC15" count={2}>
          <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">CAA</text>
        </StripedShield>
      );

    case 'gim_arg':
      return (
        <ShieldBase bg="#FFFFFF" border="#002B5C">
          <rect x="13" y="24" width="38" height="10" fill="#002B5C" />
          <text x="32" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">CGE</text>
        </ShieldBase>
      );

    case 'erc_arg':
    case 'tem_arg2':
    case 'mad_arg2':
    case 'gju_arg2':
      return (
        <ShieldBase bg="#38BDF8" border="#FFFFFF">
          <rect x="13" y="25" width="38" height="9" fill="#FFFFFF" />
          <text x="32" y="32" textAnchor="middle" fill="#0284C7" fontSize="8" fontWeight="900">
            {clubId === 'erc_arg' ? 'AAE' : clubId === 'tem_arg2' ? 'CAT' : clubId === 'mad_arg2' ? 'CDM' : 'GEJ'}
          </text>
        </ShieldBase>
      );

    case 'col_arg2':
      return (
        <ShieldBase bg="#DC2626" border="#FFFFFF">
          <rect x="32" y="10" width="20" height="47" fill="#111111" />
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">CAC</text>
        </ShieldBase>
      );

    case 'atl_arg2':
    case 'ars_arg2':
    case 'pat_arg2':
      return (
        <ShieldBase bg="#003DA5" border="#FACC15">
          <polygon points="14,48 48,14 51,18 17,52" fill="#FACC15" />
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">
            {clubId === 'atl_arg2' ? 'CAA' : clubId === 'ars_arg2' ? 'ARS' : 'CAP'}
          </text>
        </ShieldBase>
      );

    case 'nch_arg2':
    case 'cha_arg2':
    case 'san_sj_arg2':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#15803D" border="#FFFFFF" count={2}>
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">
            {clubId === 'nch_arg2' ? 'NCH' : clubId === 'cha_arg2' ? 'CHJ' : 'SMSJ'}
          </text>
        </StripedShield>
      );

    case 'qui_arg2':
    case 'mor_arg2':
      return (
        <ShieldBase bg="#FFFFFF" border="#003DA5">
          <rect x="13" y="25" width="38" height="10" fill="#003DA5" />
          <text x="32" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">
            {clubId === 'qui_arg2' ? 'QAC' : 'CDM'}
          </text>
        </ShieldBase>
      );

    case '2ma_par':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#003DA5" border="#003DA5" count={3}>
          <circle cx="32" cy="33" r="10.5" fill="#003DA5" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="32" y="37.5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">2</text>
        </StripedShield>
      );

    case 'nac_par':
      return (
        <ShieldBase bg="#FFFFFF" border="#D21034">
          <polygon points="14,50 48,14 51,18 17,54" fill="#003DA5" />
          <text x="32" y="36" textAnchor="middle" fill="#D21034" fontSize="9.5" fontWeight="900">CN</text>
        </ShieldBase>
      );

    case 'cus_per':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#111111" stroke="#C5A059" strokeWidth="2.8" />
          <polygon points="18,42 32,21 46,42" fill="#C5A059" />
          <text x="32" y="17" textAnchor="middle" fill="#C5A059" fontSize="6.5" fontWeight="900">CUSCO</text>
        </>
      );

    case 'hua_chi':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#0072CE" border="#FFFFFF" count={2}>
          <circle cx="32" cy="33" r="10" fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
          <text x="32" y="36.5" textAnchor="middle" fill="#0072CE" fontSize="7.5" fontWeight="900">CAP</text>
        </StripedShield>
      );

    case 'ohi_chi':
      return (
        <ShieldBase bg="#FFFFFF" border="#111111">
          <rect x="14" y="25" width="12" height="27" fill="#007A33" />
          <rect x="26" y="25" width="12" height="31" fill="#FACC15" />
          <rect x="38" y="25" width="12" height="27" fill="#0072CE" />
          <rect x="13" y="13" width="38" height="9" fill="#111111" />
          <text x="32" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="5.8" fontWeight="900">O'HIGGINS</text>
        </ShieldBase>
      );

    case 'juv_uru':
      return (
        <ShieldBase bg="#FFFFFF" border="#0055A4">
          <rect x="14" y="18" width="11" height="33" fill="#0055A4" />
          <rect x="39" y="18" width="11" height="33" fill="#0055A4" />
          <text x="32" y="16" textAnchor="middle" fill="#0055A4" fontSize="6.5" fontWeight="900">CAJ</text>
        </ShieldBase>
      );

    case 'uca_ecu':
      return (
        <ShieldBase bg="#FFFFFF" border="#0055A4">
          <circle cx="32" cy="33" r="12" fill="#FACC15" />
          <text x="32" y="38.5" textAnchor="middle" fill="#D91E2A" fontSize="15" fontWeight="900">U</text>
        </ShieldBase>
      );

    case 'buc_col':
      return (
        <ShieldBase bg="#FACC15" border="#15803D">
          <rect x="13" y="26" width="38" height="10" fill="#15803D" />
          <text x="32" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900">AB</text>
        </ShieldBase>
      );

    // ================== EUROPE EXTRA ==================
    case 'fey':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#FFFFFF" stroke="#E30613" strokeWidth="2.8" />
          <path d="M32,7 A25,25 0 0 0 32,57 Z" fill="#E30613" />
          <circle cx="32" cy="32" r="19" fill="none" stroke="#111111" strokeWidth="1.2" />
          <circle cx="32" cy="32" r="10.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
          <text x="32" y="37" textAnchor="middle" fill="#D4AF37" stroke="#111111" strokeWidth="0.6" fontSize="14" fontWeight="900">F</text>
        </>
      );

    case 'az':
      return (
        <ShieldBase bg="#DB0029" border="#FFFFFF">
          <polygon points="15,44 38,20 49,20 26,44" fill="#FFFFFF" opacity="0.25" />
          <text x="32" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">AZ</text>
          <rect x="17" y="44" width="30" height="3" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'cbru':
      return (
        <>
          <polygon points="24,11 28,6 32,9 36,6 40,11" fill="#D4AF37" />
          <StripedShield uid={uid} bg="#111111" stripe="#0055A4" border="#D4AF37" count={2}>
            <circle cx="32" cy="34" r="10.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.4" />
            <text x="32" y="37.5" textAnchor="middle" fill="#0055A4" fontSize="8" fontWeight="900">FCB</text>
          </StripedShield>
        </>
      );

    case 'and':
      return (
        <>
          <polygon points="24,11 28,6 32,9 36,6 40,11" fill="#D4AF37" />
          <ShieldBase bg="#5B21B6" border="#D4AF37">
            <rect x="13" y="25" width="38" height="12" fill="#FFFFFF" />
            <text x="32" y="34" textAnchor="middle" fill="#5B21B6" fontSize="7.5" fontWeight="900">RSCA</text>
            <text x="32" y="49" textAnchor="middle" fill="#D4AF37" fontSize="6" fontWeight="900">1908</text>
          </ShieldBase>
        </>
      );

    case 'cel_sco':
      return (
        <>
          <polygon points={STAR_5} transform="translate(32,7.5) scale(0.85)" fill="#D4AF37" />
          <circle cx="32" cy="33" r="23.5" fill="#018749" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="33" r="15" fill="#FFFFFF" />
          {/* Four-leaf shamrock */}
          <circle cx="29" cy="30" r="3.4" fill="#018749" />
          <circle cx="35" cy="30" r="3.4" fill="#018749" />
          <circle cx="29" cy="36" r="3.4" fill="#018749" />
          <circle cx="35" cy="36" r="3.4" fill="#018749" />
          <path d="M32,36 L33.5,43 L30.5,43 Z" fill="#018749" />
        </>
      );

    case 'ran_sco':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#1B458F" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="#DC2626" strokeWidth="1.5" />
          <polygon points={STAR_5} transform="translate(32,14) scale(0.7)" fill="#FFFFFF" />
          <text x="32" y="38.5" textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="900" fontFamily="serif">RFC</text>
          <text x="32" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="5" fontWeight="900">READY</text>
        </>
      );

    case 'fen_tur':
      return (
        <ShieldBase bg="#FACC15" border="#002B5C">
          <rect x="26" y="12" width="12" height="44" fill="#002B5C" />
          <circle cx="32" cy="33" r="9" fill="#FFFFFF" />
          <text x="32" y="36.5" textAnchor="middle" fill="#002B5C" fontSize="8.5" fontWeight="900">FB</text>
        </ShieldBase>
      );

    case 'bes_tur':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#FFFFFF" border="#D4AF37" count={2}>
          <rect x="13" y="25" width="38" height="10" fill="#DC2626" />
          <text x="32" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">BJK</text>
        </StripedShield>
      );

    case 'oly_gre':
      return (
        <>
          <circle cx="32" cy="32" r="25.5" fill="#DF1621" stroke="#D4AF37" strokeWidth="2.6" />
          <circle cx="32" cy="32" r="18" fill="#FFFFFF" />
          <path d="M22,22 Q32,16 42,22 Q45,35 32,46 Q19,35 22,22 Z" fill="none" stroke="#15803D" strokeWidth="1.8" />
          <text x="32" y="36" textAnchor="middle" fill="#DF1621" fontSize="8.5" fontWeight="900">OSFP</text>
        </>
      );

    // ================== SÉRIE D BRASIL (PRINCIPAIS) ==================
    case 'd_abc':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <rect x="13" y="10" width="38" height="10" fill="#FFFFFF" />
          <text x="32" y="17.5" textAnchor="middle" fill="#111111" fontSize="8" fontWeight="900">ABC</text>
          <rect x="20" y="23" width="6" height="32" fill="#FFFFFF" />
          <rect x="38" y="23" width="6" height="32" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'd_america_rn':
      return (
        <ShieldBase bg="#DC2626" border="#FFFFFF">
          <polygon points="15,12 49,12 32,26" fill="#991B1B" />
          <circle cx="32" cy="35" r="12" fill="#FFFFFF" />
          <text x="32" y="38.5" textAnchor="middle" fill="#DC2626" fontSize="9.5" fontWeight="900">AFC</text>
        </ShieldBase>
      );

    case 'd_csa':
      return (
        <ShieldBase bg="#1D4ED8" border="#FFFFFF">
          <rect x="14" y="24" width="36" height="12" fill="#FFFFFF" />
          <text x="32" y="33" textAnchor="middle" fill="#1D4ED8" fontSize="9.5" fontWeight="900">CSA</text>
          <polygon points={STAR_5} transform="translate(32,17) scale(0.9)" fill="#FFFFFF" />
        </ShieldBase>
      );

    case 'd_ferroviario':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#FFFFFF" border="#DC2626" count={2}>
          <rect x="13" y="24" width="38" height="11" fill="#DC2626" />
          <text x="32" y="32.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">FAC</text>
        </StripedShield>
      );

    case 'd_sampaiocorrea':
      return (
        <ShieldBase bg="#15803D" border="#FACC15">
          <rect x="13" y="25" width="38" height="10" fill="#DC2626" />
          <text x="32" y="33" textAnchor="middle" fill="#FACC15" fontSize="8.5" fontWeight="900">SCFC</text>
        </ShieldBase>
      );

    case 'd_brasil_pelotas':
      return (
        <ShieldBase bg="#DC2626" border="#111111">
          <rect x="32" y="10" width="19" height="47" fill="#111111" />
          <circle cx="32" cy="32" r="11" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
          <text x="32" y="35.5" textAnchor="middle" fill="#DC2626" fontSize="9.5" fontWeight="900">GEB</text>
        </ShieldBase>
      );

    case 'd_joinville':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <rect x="13" y="10" width="38" height="16" fill="#DC2626" />
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">JEC</text>
        </ShieldBase>
      );

    case 'd_portuguesa_sp':
    case 'd_portuguesa_rj':
      return (
        <ShieldBase bg="#DC2626" border="#FFFFFF">
          <rect x="13" y="32" width="38" height="25" fill="#15803D" />
          <circle cx="32" cy="31" r="10.5" fill="#FFFFFF" />
          <text x="32" y="34.5" textAnchor="middle" fill="#DC2626" fontSize="8.5" fontWeight="900">
            {clubId === 'd_portuguesa_sp' ? 'APD' : 'AAP'}
          </text>
        </ShieldBase>
      );

    case 'd_america_rj':
      return (
        <ShieldBase bg="#B91C1C" border="#FFFFFF">
          <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">AFC</text>
        </ShieldBase>
      );

    case 'd_brasiliense':
      return (
        <ShieldBase bg="#FACC15" border="#111111">
          <rect x="13" y="10" width="38" height="11" fill="#111111" />
          <text x="32" y="18" textAnchor="middle" fill="#FACC15" fontSize="7" fontWeight="900">JACARÉ</text>
          <path d="M22,36 Q32,26 42,36 L38,44 H26 Z" fill="#15803D" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">BFC</text>
        </ShieldBase>
      );

    case 'd_gama':
      return (
        <ShieldBase bg="#15803D" border="#FFFFFF">
          <circle cx="32" cy="33" r="11" fill="#FFFFFF" />
          <text x="32" y="36.5" textAnchor="middle" fill="#15803D" fontSize="9" fontWeight="900">SEG</text>
        </ShieldBase>
      );

    case 'd_tombense':
      return (
        <StripedShield uid={uid} bg="#FFFFFF" stripe="#DC2626" border="#111111" count={2}>
          <text x="32" y="35" textAnchor="middle" fill="#111111" fontSize="8.5" fontWeight="900">TFC</text>
        </StripedShield>
      );

    case 'd_retro':
      return (
        <ShieldBase bg="#0F172A" border="#FACC15">
          <text x="32" y="37" textAnchor="middle" fill="#FACC15" fontSize="9.5" fontWeight="900">RFC</text>
        </ShieldBase>
      );

    case 'd_treze':
      return (
        <StripedShield uid={uid} bg="#111111" stripe="#FFFFFF" border="#111111" count={3}>
          <rect x="13" y="10" width="38" height="10" fill="#111111" />
          <text x="32" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="900">TREZE</text>
        </StripedShield>
      );

    case 'd_asa':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <polygon points="14,48 48,14 51,18 17,52" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#111111" fontSize="8.5" fontWeight="900">ASA</text>
        </ShieldBase>
      );

    case 'd_manaus':
      return (
        <ShieldBase bg="#15803D" border="#FFFFFF">
          <polygon points="13,34 51,26 51,48 32,58 13,48" fill="#111111" />
          <circle cx="32" cy="25" r="8.5" fill="#FFFFFF" />
          <text x="32" y="28.5" textAnchor="middle" fill="#15803D" fontSize="7" fontWeight="900">MAN</text>
          <text x="32" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900">MFC</text>
        </ShieldBase>
      );

    case 'd_sergipe':
      return (
        <ShieldBase bg="#DC2626" border="#FFFFFF">
          <rect x="13" y="25" width="38" height="11" fill="#FFFFFF" />
          <text x="32" y="33.5" textAnchor="middle" fill="#DC2626" fontSize="9" fontWeight="900">CSS</text>
          <polygon points={STAR_5} transform="translate(32,17) scale(0.9)" fill="#FACC15" />
        </ShieldBase>
      );

    case 'd_madureira':
      return (
        <ShieldBase bg="#7A1C33" border="#FACC15">
          <polygon points="14,48 48,14 51,18 17,52" fill="#0284C7" />
          <circle cx="32" cy="33" r="9.5" fill="#FFFFFF" stroke="#7A1C33" strokeWidth="1.2" />
          <text x="32" y="36.5" textAnchor="middle" fill="#7A1C33" fontSize="8" fontWeight="900">MEC</text>
        </ShieldBase>
      );

    case 'd_xv_piracicaba':
      return (
        <ShieldBase bg="#111111" border="#FFFFFF">
          <rect x="13" y="25" width="38" height="10" fill="#FFFFFF" />
          <text x="32" y="33" textAnchor="middle" fill="#111111" fontSize="9" fontWeight="900">XV</text>
        </ShieldBase>
      );

    case 'd_agua_santa':
      return (
        <ShieldBase bg="#0284C7" border="#FFFFFF">
          <path d="M16,38 Q24,33 32,38 Q40,43 48,38" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="32" cy="24" r="9" fill="#FFFFFF" />
          <text x="32" y="27.5" textAnchor="middle" fill="#0284C7" fontSize="7.5" fontWeight="900">ECAS</text>
        </ShieldBase>
      );

    case 'd_nova_iguacu':
      return (
        <ShieldBase bg="#EA580C" border="#111111">
          <polygon points="13,10 51,10 32,27" fill="#111111" />
          <circle cx="32" cy="37" r="10.5" fill="#FFFFFF" />
          <text x="32" y="40.5" textAnchor="middle" fill="#EA580C" fontSize="8" fontWeight="900">NIFC</text>
        </ShieldBase>
      );

    case 'd_marcilio_dias':
      return (
        <StripedShield uid={uid} bg="#0044AA" stripe="#DC2626" border="#FFFFFF" count={2}>
          <text x="32" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">CNMD</text>
        </StripedShield>
      );

    case 'd_sao_jose_rs':
      return (
        <ShieldBase bg="#003DA5" border="#FFFFFF">
          <polygon points="14,48 48,14 51,18 17,52" fill="#FFFFFF" />
          <text x="32" y="36" textAnchor="middle" fill="#003DA5" fontSize="8.5" fontWeight="900">ECSJ</text>
        </ShieldBase>
      );

    default:
      return null;
  }
}
