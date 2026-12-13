import React from 'react';

const STAR_5 =
  '0,-4.5 1.15,-1.45 4.4,-1.45 1.75,0.55 2.75,3.7 0,1.75 -2.75,3.7 -1.75,0.55 -4.4,-1.45 -1.15,-1.45';

export const BRASIL_REST_CREST_IDS: string[] = [
  // Série D Restante (72)
  'd_manauara', 'd_nacional_am', 'd_sraimundo_rr', 'd_mroraima', 'd_gas',
  'd_guapore', 'd_pvelho', 'd_araguaina', 'd_independencia', 'd_galvez',
  'd_humaita', 'd_luverdense', 'd_aparecidense', 'd_primavera_mt', 'd_inhumas',
  'd_capital_to', 'd_goiatuba', 'd_ceilandia', 'd_mixto', 'd_uniao_mt',
  'd_operario_vg', 'd_aguia_pa', 'd_imperatriz', 'd_oratorio', 'd_tocantinopolis',
  'd_trem', 'd_tunaluso', 'd_iape', 'd_iguatu', 'd_maracana_ce',
  'd_motoclub', 'd_parnahyba', 'd_altos', 'd_atl_cearense', 'd_fluminense_pi',
  'd_piaui', 'd_tirol', 'd_central', 'd_laguna', 'd_maguary',
  'd_sousa', 'd_decisao', 'd_lagarto', 'd_serra_branca', 'd_atl_alagoinhas',
  'd_cse', 'd_jacuipense', 'd_juazeirense', 'd_abecat', 'd_betim',
  'd_crac', 'd_ivinhema', 'd_operario_ms', 'd_uberlandia', 'd_democrata_gv',
  'd_porto_ba', 'd_real_noroeste', 'd_rio_branco_es', 'd_vitoria_es', 'd_pouso_alegre',
  'd_marica', 'd_noroeste', 'd_sampaio_rj', 'd_velo_clube', 'd_cascavel',
  'd_cianorte', 'd_guarany_bage', 'd_santa_catarina', 'd_sao_luiz', 'd_azuriz',
  'd_blumenau', 'd_sao_joseense',
  // Paulistão / Reserva SP (13)
  'sp_capivariano', 'sp_primavera', 'sp_santo_andre', 'sp_sao_bento', 'sp_taubate',
  'sp_juventus', 'sp_linense', 'sp_sao_jose', 'sp_oeste', 'sp_votuporanguense',
  'sp_rio_claro', 'sp_monte_azul', 'sp_sertaozinho',
];

type BrSpec = {
  pattern: 'stripes' | 'hoops' | 'sash' | 'halves' | 'cross' | 'tricolor' | 'diamond' | 'roundel' | 'canton';
  bg: string;
  sec: string;
  acc: string;
  code: string;
  topBand?: string;
  stars?: number;
  emblem?: 'star' | 'anchor' | 'eagle' | 'dino' | 'lion' | 'leaf' | 'wave' | 'crown' | 'cross' | 'shield';
};

const SPECS: Record<string, BrSpec> = {
  d_manauara: { pattern: 'sash', bg: '#FACC15', sec: '#15803D', acc: '#111111', code: 'MNR', emblem: 'eagle', stars: 1 },
  d_nacional_am: { pattern: 'stripes', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#D4AF37', code: 'NAC', topBand: '#1D4ED8', stars: 3 },
  d_sraimundo_rr: { pattern: 'halves', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'SRR', stars: 1, emblem: 'star' },
  d_mroraima: { pattern: 'sash', bg: '#047857', sec: '#FACC15', acc: '#FFFFFF', code: 'MRO', emblem: 'shield' },
  d_gas: { pattern: 'stripes', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'GAS', emblem: 'lion' },
  d_guapore: { pattern: 'hoops', bg: '#15803D', sec: '#FFFFFF', acc: '#FACC15', code: 'GUA', stars: 1 },
  d_pvelho: { pattern: 'sash', bg: '#0284C7', sec: '#FACC15', acc: '#FFFFFF', code: 'PVE', emblem: 'wave' },
  d_araguaina: { pattern: 'roundel', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'ARA', emblem: 'eagle' },
  d_independencia: { pattern: 'tricolor', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'IND', stars: 2 },
  d_galvez: { pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'GAL', stars: 1 },
  d_humaita: { pattern: 'stripes', bg: '#15803D', sec: '#FFFFFF', acc: '#FACC15', code: 'HUM', stars: 1 },
  d_luverdense: { pattern: 'halves', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'LEC', topBand: '#15803D', stars: 2 },
  d_aparecidense: { pattern: 'hoops', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'APA', emblem: 'shield' },
  d_primavera_mt: { pattern: 'sash', bg: '#7A1C33', sec: '#FFFFFF', acc: '#111111', code: 'PAC', emblem: 'crown' },
  d_inhumas: { pattern: 'stripes', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'IEC', emblem: 'eagle' },
  d_capital_to: { pattern: 'halves', bg: '#111111', sec: '#FACC15', acc: '#FFFFFF', code: 'CAP', emblem: 'star' },
  d_goiatuba: { pattern: 'roundel', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'GEC', stars: 1 },
  d_ceilandia: { pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'CEC', topBand: '#111111', stars: 2 },
  d_mixto: { pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#D4AF37', code: 'MIX', topBand: '#111111', stars: 3 },
  d_uniao_mt: { pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'URD', stars: 1 },
  d_operario_vg: { pattern: 'tricolor', bg: '#15803D', sec: '#DC2626', acc: '#FFFFFF', code: 'CEOV', emblem: 'star' },
  d_aguia_pa: { pattern: 'roundel', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'AGM', emblem: 'eagle' },
  d_imperatriz: { pattern: 'stripes', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'SID', emblem: 'crown' },
  d_oratorio: { pattern: 'hoops', bg: '#15803D', sec: '#FFFFFF', acc: '#FACC15', code: 'ORC', emblem: 'shield' },
  d_tocantinopolis: { pattern: 'sash', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'TEC', stars: 2 },
  d_trem: { pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'TREM', emblem: 'star' },
  d_tunaluso: { pattern: 'cross', bg: '#15803D', sec: '#FFFFFF', acc: '#DC2626', code: 'TUNA', emblem: 'cross', stars: 2 },
  d_iape: { pattern: 'halves', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'IAPE', emblem: 'shield' },
  d_iguatu: { pattern: 'roundel', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'IGU', emblem: 'wave' },
  d_maracana_ce: { pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'MRC', emblem: 'eagle' },
  d_motoclub: { pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'MOTO', topBand: '#111111', stars: 3 },
  d_parnahyba: { pattern: 'halves', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'PSC', emblem: 'wave' },
  d_altos: { pattern: 'stripes', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'ALT', topBand: '#15803D', stars: 2 },
  d_atl_cearense: { pattern: 'roundel', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'FCAC', emblem: 'eagle' },
  d_fluminense_pi: { pattern: 'tricolor', bg: '#7A1C33', sec: '#15803D', acc: '#FFFFFF', code: 'FLU-PI', stars: 1 },
  d_piaui: { pattern: 'stripes', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'PEC', stars: 2 },
  d_tirol: { pattern: 'diamond', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'TIR', emblem: 'shield' },
  d_central: { pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'CEN', topBand: '#111111', stars: 2 },
  d_laguna: { pattern: 'sash', bg: '#0284C7', sec: '#15803D', acc: '#FFFFFF', code: 'LAG', emblem: 'leaf' },
  d_maguary: { pattern: 'roundel', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'MAG', emblem: 'eagle' },
  d_sousa: { pattern: 'halves', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'SEC', emblem: 'dino', stars: 2 },
  d_decisao: { pattern: 'tricolor', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'DEC', emblem: 'shield' },
  d_lagarto: { pattern: 'hoops', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'LFC', emblem: 'dino' },
  d_serra_branca: { pattern: 'sash', bg: '#0284C7', sec: '#FACC15', acc: '#FFFFFF', code: 'SBR', emblem: 'star' },
  d_atl_alagoinhas: { pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'AAC', stars: 2 },
  d_cse: { pattern: 'tricolor', bg: '#DC2626', sec: '#15803D', acc: '#FFFFFF', code: 'CSE', topBand: '#15803D', stars: 1 },
  d_jacuipense: { pattern: 'halves', bg: '#7A1C33', sec: '#FFFFFF', acc: '#111111', code: 'ECJ', emblem: 'lion' },
  d_juazeirense: { pattern: 'stripes', bg: '#FACC15', sec: '#15803D', acc: '#FFFFFF', code: 'SDJ', emblem: 'shield' },
  d_abecat: { pattern: 'diamond', bg: '#EA580C', sec: '#111111', acc: '#FFFFFF', code: 'ABE', emblem: 'star' },
  d_betim: { pattern: 'halves', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'BET', emblem: 'crown' },
  d_crac: { pattern: 'roundel', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'CRAC', emblem: 'lion', stars: 2 },
  d_ivinhema: { pattern: 'hoops', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'IFC', emblem: 'leaf' },
  d_operario_ms: { pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'OFC', topBand: '#111111', stars: 3 },
  d_uberlandia: { pattern: 'halves', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'UEC', topBand: '#15803D', stars: 2 },
  d_democrata_gv: { pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'ECDG', emblem: 'eagle' },
  d_porto_ba: { pattern: 'sash', bg: '#0284C7', sec: '#FFFFFF', acc: '#FACC15', code: 'PSC', emblem: 'anchor' },
  d_real_noroeste: { pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'RNFC', emblem: 'crown' },
  d_rio_branco_es: { pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'RBAC', topBand: '#111111', stars: 3 },
  d_vitoria_es: { pattern: 'hoops', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'VFC', emblem: 'crown' },
  d_pouso_alegre: { pattern: 'stripes', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'PAFC', emblem: 'star' },
  d_marica: { pattern: 'tricolor', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'MAR', emblem: 'wave' },
  d_noroeste: { pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'ECN', topBand: '#DC2626', stars: 1 },
  d_sampaio_rj: { pattern: 'sash', bg: '#0284C7', sec: '#FACC15', acc: '#FFFFFF', code: 'SCRJ', emblem: 'eagle' },
  d_velo_clube: { pattern: 'tricolor', bg: '#DC2626', sec: '#15803D', acc: '#FFFFFF', code: 'VELO', topBand: '#DC2626', stars: 1 },
  d_cascavel: { pattern: 'diamond', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'FCC', emblem: 'eagle' },
  d_cianorte: { pattern: 'roundel', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'CFC', emblem: 'lion' },
  d_guarany_bage: { pattern: 'halves', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'GUAR', emblem: 'star', stars: 2 },
  d_santa_catarina: { pattern: 'tricolor', bg: '#1D4ED8', sec: '#DC2626', acc: '#FFFFFF', code: 'SCC', emblem: 'shield' },
  d_sao_luiz: { pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'ECSL', emblem: 'lion' },
  d_azuriz: { pattern: 'diamond', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'AZU', emblem: 'star' },
  d_blumenau: { pattern: 'tricolor', bg: '#15803D', sec: '#7A1C33', acc: '#FFFFFF', code: 'BEC', emblem: 'crown' },
  d_sao_joseense: { pattern: 'sash', bg: '#0284C7', sec: '#111111', acc: '#FFFFFF', code: 'ISJ', emblem: 'shield' },
  // 13 SP Clubs
  sp_capivariano: { pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'CAP', emblem: 'lion', stars: 1 },
  sp_primavera: { pattern: 'tricolor', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'ECP', emblem: 'leaf' },
  sp_santo_andre: { pattern: 'halves', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#0F172A', code: 'ECSA', stars: 1, emblem: 'crown' },
  sp_sao_bento: { pattern: 'hoops', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#0F172A', code: 'ECSB', topBand: '#1D4ED8', stars: 2 },
  sp_taubate: { pattern: 'roundel', bg: '#0284C7', sec: '#FFFFFF', acc: '#0F172A', code: 'ECT', stars: 1, emblem: 'shield' },
  sp_juventus: { pattern: 'canton', bg: '#7A1C33', sec: '#FFFFFF', acc: '#D4AF37', code: 'CAJ', emblem: 'crown' },
  sp_linense: { pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'CAL', topBand: '#DC2626', stars: 1 },
  sp_sao_jose: { pattern: 'stripes', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'SJEC', emblem: 'eagle' },
  sp_oeste: { pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'OFC', topBand: '#111111', stars: 1 },
  sp_votuporanguense: { pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'CAV', emblem: 'eagle' },
  sp_rio_claro: { pattern: 'halves', bg: '#0284C7', sec: '#FFFFFF', acc: '#111111', code: 'RCFC', emblem: 'shield' },
  sp_monte_azul: { pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'AMA', emblem: 'star' },
  sp_sertaozinho: { pattern: 'canton', bg: '#7A1C33', sec: '#FFFFFF', acc: '#D4AF37', code: 'SFC', emblem: 'lion' },
};

function EmblemGlyph({ type, color }: { type?: BrSpec['emblem']; color: string }) {
  if (!type) return null;
  if (type === 'star') {
    return <polygon points={STAR_5} transform="translate(32,16.5) scale(1.05)" fill={color} />;
  }
  if (type === 'crown') {
    return <polygon points="24,18 26,12 32,15.5 38,12 40,18" fill={color} stroke="#111111" strokeWidth="0.6" />;
  }
  if (type === 'anchor') {
    return (
      <g stroke={color} strokeWidth="1.6" fill="none" strokeLinecap="round">
        <line x1="32" y1="14" x2="32" y2="24" />
        <path d="M27,20 Q32,26 37,20" />
      </g>
    );
  }
  if (type === 'eagle') {
    return <polygon points="21,18 32,14 43,18 36,21 32,19 28,21" fill={color} />;
  }
  if (type === 'dino') {
    return <path d="M26,22 L28,15 L34,14 L37,17 L33,19 L35,22 Z" fill={color} />;
  }
  if (type === 'cross') {
    return (
      <g fill={color}>
        <rect x="30.5" y="13" width="3" height="9" />
        <rect x="27.5" y="16" width="9" height="3" />
      </g>
    );
  }
  if (type === 'wave') {
    return <path d="M22,20 Q27,16 32,20 Q37,24 42,20" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />;
  }
  if (type === 'leaf') {
    return <path d="M32,13 C36,15 36,21 32,23 C28,21 28,15 32,13 Z" fill={color} />;
  }
  return <polygon points="28,14 36,14 36,20 32,23 28,20" fill={color} />;
}

export function renderBrasilRestCrest(clubId: string, uid: string): React.ReactNode | null {
  const s = SPECS[clubId];
  if (!s) return null;

  const starsRow = s.stars ? (
    <g fill="#FACC15">
      {Array.from({ length: s.stars }).map((_, i) => {
        const offset = (i - (s.stars! - 1) / 2) * 7.5;
        return <polygon key={i} points={STAR_5} transform={`translate(${32 + offset},7.5) scale(0.7)`} />;
      })}
    </g>
  ) : null;

  if (s.pattern === 'roundel') {
    return (
      <>
        {starsRow}
        <circle cx="32" cy="33" r="24" fill={s.bg} stroke={s.sec} strokeWidth="2.6" />
        <circle cx="32" cy="33" r="18.5" fill="none" stroke={s.acc} strokeWidth="1.2" opacity="0.7" />
        <rect x="11" y="27" width="42" height="12" rx="2" fill={s.sec} stroke={s.bg} strokeWidth="1" />
        <EmblemGlyph type={s.emblem} color={s.sec} />
        <text x="32" y="36" textAnchor="middle" fill={s.bg} fontSize="8" fontWeight="900">{s.code}</text>
      </>
    );
  }

  if (s.pattern === 'diamond') {
    return (
      <>
        {starsRow}
        <polygon points="32,8 56,33 32,58 8,33" fill={s.bg} stroke={s.sec} strokeWidth="2.5" />
        <polygon points="32,14 50,33 32,52 14,33" fill="none" stroke={s.acc} strokeWidth="1.2" />
        <rect x="15" y="27" width="34" height="12" fill={s.sec} />
        <EmblemGlyph type={s.emblem} color={s.sec} />
        <text x="32" y="36" textAnchor="middle" fill={s.bg} fontSize="7.8" fontWeight="900">{s.code}</text>
      </>
    );
  }

  const shieldPath = 'M12,11 H52 V34.5 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,34.5 Z';

  return (
    <>
      {starsRow}
      <defs>
        <clipPath id={`cb_${uid}`}>
          <path d={shieldPath} />
        </clipPath>
      </defs>
      <g clipPath={`url(#cb_${uid})`}>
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
        {s.pattern === 'sash' && (
          <polygon points="8,50 48,10 56,18 16,58" fill={s.sec} />
        )}
        {s.pattern === 'halves' && (
          <rect x="32" y="0" width="32" height="64" fill={s.sec} />
        )}
        {s.pattern === 'tricolor' && (
          <>
            <rect x="0" y="25" width="64" height="14" fill={s.sec} />
            <rect x="0" y="39" width="64" height="25" fill={s.acc} />
          </>
        )}
        {s.pattern === 'cross' && (
          <>
            <rect x="28" y="0" width="8" height="64" fill={s.sec} />
            <rect x="0" y="26" width="64" height="8" fill={s.sec} />
          </>
        )}
        {s.pattern === 'canton' && (
          <>
            <rect x="12" y="11" width="20" height="20" fill={s.sec} />
            <polygon points={STAR_5} transform="translate(22,21) scale(1.2)" fill={s.acc} />
          </>
        )}
        {s.topBand && (
          <rect x="12" y="11" width="40" height="10" fill={s.topBand} />
        )}
        <EmblemGlyph type={s.emblem} color={s.acc === s.bg ? '#FFFFFF' : s.acc} />
        <rect x="14" y="28" width="36" height="12" rx="2" fill={s.bg} stroke={s.sec} strokeWidth="1.2" />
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
      <path d={shieldPath} fill="none" stroke={s.sec === '#FFFFFF' ? '#FFFFFF' : s.acc} strokeWidth="2.3" />
    </>
  );
}
