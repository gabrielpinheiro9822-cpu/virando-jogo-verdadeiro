import React from 'react';

const STAR_5 =
  '0,-4.5 1.15,-1.45 4.4,-1.45 1.75,0.55 2.75,3.7 0,1.75 -2.75,3.7 -1.75,0.55 -4.4,-1.45 -1.15,-1.45';

export const CONMEBOL_CREST_IDS: string[] = [
  // URU 1 (10) & URU 2 (12)
  'mct_uru', 'bos_uru', 'rac_uru', 'cer_uru', 'cla_uru', 'wan_uru', 'pro_uru', 'alb_uru', 'ces_uru', 'mal_uru',
  'ram_uru2', 'fen_uru2', 'ren_uru2', 'ate_uru2', 'tac_uru2', 'sud_uru2', 'ori_uru2', 'col_uru2', 'urs_uru2', 'la_luz_uru2', 'art_uru2', 'cerr_uru2',
  // COL 1 (10) & COL 2 (14)
  'per_col', 'agu_col', 'for_col', 'pas_col', 'boy_col', 'ali_col', 'cuc_col', 'jag_col', 'lla_col', 'ibo_col',
  'qui_col2', 'hui_col2', 'mag_col2', 'car_col2', 'cor_col2', 'pat_col2', 'env_col2', 'leo_col2', 'tig_col2', 'bog_col2', 'ors_col2', 'cun_col2', 'bar_col2', 'val_col2',
  // CHI 1 (10) & CHI 2 (14)
  'pal_chi', 'eve_chi', 'nub_chi', 'aud_chi', 'cob_chi', 'ulc_chi', 'ser_chi', 'lim_chi', 'con_chi', 'uco_chi',
  'wan_chi2', 'ran_chi2', 'cob_chi2', 'cop_chi2', 'tem_chi2', 'ant_chi2', 'mag_chi2', 'san_chi2', 'sfe_chi2', 'bar_chi2', 'slq_chi2', 'cur_chi2', 'rec_chi2', 'ssc_chi2',
  // ECU 1 (11) & ECU 2 (10)
  'auc_ecu', 'mac_ecu', 'cue_ecu', 'del_ecu', 'ore_ecu', 'mus_ecu', 'tec_ecu', 'lib_ecu', 'gcy_ecu', 'man_ecu', 'leo_ecu',
  'nac_ecu2', 'imb_ecu2', 'cum_ecu2', 'gua_ecu2', '9oc_ecu2', 'cha_ecu2', 'var_ecu2', 'idj_ecu2', 'san_ecu2', 'ame_ecu2',
  // PAR 1 (6) & PAR 2 (12)
  'tri_par', 'ame_par', 'rec_par', 'tac_par', 'rub_par', 'ssl_par',
  'sol_par2', 'gfe_par2', 'gua_par2', 'res_par2', 'ind_par2', 'fer_par2', 'col_par2', '12o_par2', 'car_par2', 'pas_par2', 'mar_par2', 'riv_par2',
  // PER 1 (13) & PER 2 (12)
  'cie_per', 'shu_per', 'adt_per', 'aat_per', 'gra_per', 'boy_per', 'utc_per', 'gar_per', 'cha_per', 'com_per', 'jp2_per', 'caj_per', 'moq_per',
  'cva_per2', 'man_per2', 'mun_per2', 'usm_per2', 'com_per2', 'lla_per2', 'san_per2', 'bin_per2', 'ada_per2', 'pir_per2', 'uca_per2', 'can_per2',
  // BOL 1 (13) & BOL 2 (12)
  'blo_bol', 'ori_bol', 'npo_bol', 'aur_bol', 'gua_bol', 'ind_bol', 'tom_bol', 'uvi_bol', 'gvs_bol', 'sab_bol', 'rpo_bol', 'ror_bol', 'abb_bol',
  'wilst_bol2', 'sj_bol2', 'pal_bol2', 'vac_bol2', 'lib_bol2', 'tor_bol2', 'fas_bol2', 'cic_bol2', 'des_bol2', 'nue_bol2', 'pas_bol2', 'uni_bol2',
  // VEN 1 (9) & VEN 2 (10)
  'met_ven', 'apc_ven', 'mon_ven', 'est_ven', 'por_ven', 'zam_ven', 'ray_ven', 'anz_ven', 'tru_ven',
  'ara_ven2', 'min_ven2', 'lar_ven2', 'yar_ven2', 'mir_ven2', 'bol_ven2', 'mar_ven2', 'her_ven2', 'ure_ven2', 'fro_ven2',
];

type SaSpec = {
  shape: 'shield' | 'round' | 'pointed';
  pattern: 'stripes' | 'hoops' | 'sash' | 'halves' | 'tricolor' | 'solid' | 'cross';
  bg: string;
  sec: string;
  acc: string;
  code: string;
  stars?: number;
  motif?: 'eagle' | 'lion' | 'sun' | 'mountain' | 'crown' | 'anchor';
};

const SPECS: Record<string, SaSpec> = {
  // URU 1
  mct_uru: { shape: 'round', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#1E3A8A', code: 'MCT', motif: 'sun' },
  bos_uru: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#15803D', acc: '#FFFFFF', code: 'CABR' },
  rac_uru: { shape: 'shield', pattern: 'stripes', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'RAC' },
  cer_uru: { shape: 'shield', pattern: 'stripes', bg: '#38BDF8', sec: '#FFFFFF', acc: '#0F172A', code: 'CAC' },
  cla_uru: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#0F172A', code: 'CLFC', motif: 'mountain' },
  wan_uru: { shape: 'round', pattern: 'stripes', bg: '#FFFFFF', sec: '#111111', acc: '#94A3B8', code: 'MWFC', stars: 4 },
  pro_uru: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#FACC15', acc: '#111111', code: 'CAP', stars: 1 },
  alb_uru: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#1D4ED8', acc: '#FFFFFF', code: 'ALB', motif: 'lion' },
  ces_uru: { shape: 'shield', pattern: 'sash', bg: '#DC2626', sec: '#1E3A8A', acc: '#FFFFFF', code: 'CEFC', stars: 1 },
  mal_uru: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#15803D', acc: '#FFFFFF', code: 'CDM' },
  // URU 2
  ram_uru2: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#16A34A', acc: '#FFFFFF', code: 'RJFC', stars: 1 },
  fen_uru2: { shape: 'shield', pattern: 'halves', bg: '#7E22CE', sec: '#FFFFFF', acc: '#111111', code: 'CAF', motif: 'eagle' },
  ren_uru2: { shape: 'shield', pattern: 'sash', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'CAR' },
  ate_uru2: { shape: 'shield', pattern: 'hoops', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'CAA' },
  tac_uru2: { shape: 'shield', pattern: 'sash', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'TFC' },
  sud_uru2: { shape: 'shield', pattern: 'halves', bg: '#F97316', sec: '#111111', acc: '#FFFFFF', code: 'IASA' },
  ori_uru2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'COR' },
  col_uru2: { shape: 'shield', pattern: 'tricolor', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'CFC' },
  urs_uru2: { shape: 'round', pattern: 'sash', bg: '#38BDF8', sec: '#111111', acc: '#FFFFFF', code: 'UMFC' },
  la_luz_uru2: { shape: 'shield', pattern: 'halves', bg: '#FFFFFF', sec: '#16A34A', acc: '#111111', code: 'LLFC' },
  art_uru2: { shape: 'shield', pattern: 'tricolor', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'ART' },
  cerr_uru2: { shape: 'shield', pattern: 'sash', bg: '#16A34A', sec: '#FACC15', acc: '#111111', code: 'CSC' },
  // COL 1
  per_col: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#DC2626', acc: '#111111', code: 'CDP', stars: 1 },
  agu_col: { shape: 'pointed', pattern: 'solid', bg: '#D4AF37', sec: '#111111', acc: '#FFFFFF', code: 'AGU', motif: 'eagle' },
  for_col: { shape: 'shield', pattern: 'sash', bg: '#1E3A8A', sec: '#DC2626', acc: '#FFFFFF', code: 'CEIF' },
  pas_col: { shape: 'shield', pattern: 'tricolor', bg: '#DC2626', sec: '#1E3A8A', acc: '#FACC15', code: 'DP', motif: 'mountain' },
  boy_col: { shape: 'shield', pattern: 'stripes', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'BCH', stars: 1 },
  ali_col: { shape: 'shield', pattern: 'stripes', bg: '#1E3A8A', sec: '#38BDF8', acc: '#FFFFFF', code: 'ALI' },
  cuc_col: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'CUC', stars: 1 },
  jag_col: { shape: 'round', pattern: 'sash', bg: '#38BDF8', sec: '#1E3A8A', acc: '#FFFFFF', code: 'JAG', motif: 'lion' },
  lla_col: { shape: 'shield', pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#D4AF37', code: 'LLA' },
  ibo_col: { shape: 'shield', pattern: 'sash', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'IBOG' },
  // COL 2
  qui_col2: { shape: 'shield', pattern: 'sash', bg: '#16A34A', sec: '#FACC15', acc: '#FFFFFF', code: 'DQ', stars: 1 },
  hui_col2: { shape: 'shield', pattern: 'hoops', bg: '#FACC15', sec: '#16A34A', acc: '#FFFFFF', code: 'AH' },
  mag_col2: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#1D4ED8', acc: '#FFFFFF', code: 'UMAG', stars: 1 },
  car_col2: { shape: 'shield', pattern: 'hoops', bg: '#FACC15', sec: '#16A34A', acc: '#FFFFFF', code: 'RC' },
  cor_col2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#16A34A', acc: '#FFFFFF', code: 'COR' },
  pat_col2: { shape: 'shield', pattern: 'tricolor', bg: '#DC2626', sec: '#16A34A', acc: '#FFFFFF', code: 'PAT' },
  env_col2: { shape: 'round', pattern: 'sash', bg: '#F97316', sec: '#16A34A', acc: '#FFFFFF', code: 'ENV' },
  leo_col2: { shape: 'shield', pattern: 'solid', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'LEO', motif: 'lion' },
  tig_col2: { shape: 'shield', pattern: 'sash', bg: '#FACC15', sec: '#1D4ED8', acc: '#FFFFFF', code: 'TIG', motif: 'lion' },
  bog_col2: { shape: 'shield', pattern: 'hoops', bg: '#FACC15', sec: '#DC2626', acc: '#111111', code: 'BOG', motif: 'eagle' },
  ors_col2: { shape: 'shield', pattern: 'tricolor', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'ORS' },
  cun_col2: { shape: 'shield', pattern: 'halves', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'RCU' },
  bar_col2: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#FFFFFF', acc: '#1D4ED8', code: 'BFC' },
  val_col2: { shape: 'shield', pattern: 'hoops', bg: '#1E3A8A', sec: '#FACC15', acc: '#FFFFFF', code: 'BJC' },
  // CHI 1
  pal_chi: { shape: 'shield', pattern: 'tricolor', bg: '#15803D', sec: '#DC2626', acc: '#FFFFFF', code: 'CDP', stars: 2 },
  eve_chi: { shape: 'shield', pattern: 'hoops', bg: '#1E3A8A', sec: '#FACC15', acc: '#FFFFFF', code: 'EVE', stars: 4 },
  nub_chi: { shape: 'pointed', pattern: 'solid', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'NUB' },
  aud_chi: { shape: 'round', pattern: 'tricolor', bg: '#15803D', sec: '#FFFFFF', acc: '#DC2626', code: 'AUD', stars: 4 },
  cob_chi: { shape: 'shield', pattern: 'sash', bg: '#F97316', sec: '#FFFFFF', acc: '#15803D', code: 'CSAL', motif: 'mountain' },
  ulc_chi: { shape: 'shield', pattern: 'solid', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'ULC' },
  ser_chi: { shape: 'shield', pattern: 'hoops', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#111111', code: 'CDLS' },
  lim_chi: { shape: 'shield', pattern: 'sash', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'CDL' },
  con_chi: { shape: 'shield', pattern: 'solid', bg: '#7C3AED', sec: '#FFFFFF', acc: '#111111', code: 'DCON', motif: 'lion' },
  uco_chi: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#1E3A8A', acc: '#FFFFFF', code: 'UdeC' },
  // CHI 2
  wan_chi2: { shape: 'round', pattern: 'solid', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'SW', motif: 'anchor' },
  ran_chi2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'RAN' },
  cob_chi2: { shape: 'shield', pattern: 'solid', bg: '#F97316', sec: '#111111', acc: '#FFFFFF', code: 'CDC', motif: 'lion' },
  cop_chi2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'COP', motif: 'lion' },
  tem_chi2: { shape: 'shield', pattern: 'cross', bg: '#FFFFFF', sec: '#16A34A', acc: '#111111', code: 'TEM' },
  ant_chi2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'CDA', motif: 'anchor' },
  mag_chi2: { shape: 'shield', pattern: 'stripes', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'MAG', stars: 4 },
  san_chi2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#FACC15', code: 'SMA' },
  sfe_chi2: { shape: 'round', pattern: 'halves', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'USF' },
  bar_chi2: { shape: 'shield', pattern: 'hoops', bg: '#FACC15', sec: '#1D4ED8', acc: '#FFFFFF', code: 'ACB' },
  slq_chi2: { shape: 'round', pattern: 'solid', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'SLQ' },
  cur_chi2: { shape: 'shield', pattern: 'sash', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'CUR' },
  rec_chi2: { shape: 'shield', pattern: 'hoops', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'REC' },
  ssc_chi2: { shape: 'shield', pattern: 'sash', bg: '#FFFFFF', sec: '#1D4ED8', acc: '#111111', code: 'DSC' },
  // ECU 1
  auc_ecu: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#DC2626', acc: '#111111', code: 'SDA', stars: 1 },
  mac_ecu: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#1E3A8A', code: 'MAC', motif: 'mountain' },
  cue_ecu: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FACC15', code: 'DCU', stars: 1 },
  del_ecu: { shape: 'round', pattern: 'halves', bg: '#FACC15', sec: '#1D4ED8', acc: '#FFFFFF', code: 'DEL', stars: 1 },
  ore_ecu: { shape: 'shield', pattern: 'sash', bg: '#15803D', sec: '#FFFFFF', acc: '#FACC15', code: 'ORE' },
  mus_ecu: { shape: 'shield', pattern: 'halves', bg: '#15803D', sec: '#DC2626', acc: '#FFFFFF', code: 'MR', motif: 'mountain' },
  tec_ecu: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'CDTU' },
  lib_ecu: { shape: 'shield', pattern: 'sash', bg: '#F97316', sec: '#111111', acc: '#FFFFFF', code: 'LFC' },
  gcy_ecu: { shape: 'round', pattern: 'halves', bg: '#38BDF8', sec: '#FFFFFF', acc: '#0F172A', code: 'GCFC' },
  man_ecu: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#1E3A8A', code: 'MFC', motif: 'anchor' },
  leo_ecu: { shape: 'shield', pattern: 'halves', bg: '#1E3A8A', sec: '#FACC15', acc: '#FFFFFF', code: 'LFC', motif: 'lion' },
  // ECU 2
  nac_ecu2: { shape: 'pointed', pattern: 'halves', bg: '#DC2626', sec: '#1D4ED8', acc: '#FFFFFF', code: 'NAC', motif: 'eagle' },
  imb_ecu2: { shape: 'shield', pattern: 'halves', bg: '#1D4ED8', sec: '#DC2626', acc: '#FFFFFF', code: 'ISC' },
  cum_ecu2: { shape: 'shield', pattern: 'sash', bg: '#1E3A8A', sec: '#FACC15', acc: '#FFFFFF', code: 'CFC' },
  gua_ecu2: { shape: 'shield', pattern: 'hoops', bg: '#FACC15', sec: '#16A34A', acc: '#FFFFFF', code: 'GSC' },
  '9oc_ecu2': { shape: 'round', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: '9OC', motif: 'sun' },
  cha_ecu2: { shape: 'shield', pattern: 'sash', bg: '#F97316', sec: '#111111', acc: '#FFFFFF', code: 'CHC' },
  var_ecu2: { shape: 'shield', pattern: 'halves', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'CVT' },
  idj_ecu2: { shape: 'shield', pattern: 'hoops', bg: '#1D4ED8', sec: '#111111', acc: '#FFFFFF', code: 'IDV Jr' },
  san_ecu2: { shape: 'shield', pattern: 'sash', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#111111', code: 'SAF' },
  ame_ecu2: { shape: 'shield', pattern: 'sash', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'AMQ' },
  // PAR 1 & 2
  tri_par: { shape: 'shield', pattern: 'cross', bg: '#FACC15', sec: '#1D4ED8', acc: '#FFFFFF', code: 'CST' },
  ame_par: { shape: 'shield', pattern: 'cross', bg: '#FFFFFF', sec: '#1D4ED8', acc: '#111111', code: 'CSA' },
  rec_par: { shape: 'round', pattern: 'halves', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'CDR' },
  tac_par: { shape: 'shield', pattern: 'stripes', bg: '#111111', sec: '#FFFFFF', acc: '#94A3B8', code: 'TAC' },
  rub_par: { shape: 'shield', pattern: 'stripes', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'CRÑ' },
  ssl_par: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'SSL' },
  sol_par2: { shape: 'round', pattern: 'solid', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'SOL', motif: 'sun' },
  gfe_par2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'GCJLM' },
  gua_par2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'GFC' },
  res_par2: { shape: 'shield', pattern: 'hoops', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'RSC' },
  ind_par2: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'ICG' },
  fer_par2: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'FDM' },
  col_par2: { shape: 'shield', pattern: 'tricolor', bg: '#DC2626', sec: '#FACC15', acc: '#111111', code: 'CAC' },
  '12o_par2': { shape: 'round', pattern: 'hoops', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: '12O' },
  car_par2: { shape: 'shield', pattern: 'sash', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'CSC' },
  pas_par2: { shape: 'shield', pattern: 'halves', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'PFC' },
  mar_par2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#FACC15', acc: '#111111', code: 'GML' },
  riv_par2: { shape: 'shield', pattern: 'sash', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'CRP' },
  // PER 1 & 2
  cie_per: { shape: 'shield', pattern: 'solid', bg: '#DC2626', sec: '#FFFFFF', acc: '#D4AF37', code: 'CC', stars: 2, motif: 'sun' },
  shu_per: { shape: 'shield', pattern: 'tricolor', bg: '#DC2626', sec: '#FACC15', acc: '#15803D', code: 'SHU' },
  adt_per: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#1E3A8A', code: 'ADT' },
  aat_per: { shape: 'round', pattern: 'halves', bg: '#FFFFFF', sec: '#38BDF8', acc: '#1E3A8A', code: 'AAS' },
  gra_per: { shape: 'shield', pattern: 'sash', bg: '#FFFFFF', sec: '#FACC15', acc: '#111111', code: 'GRAU', motif: 'anchor' },
  boy_per: { shape: 'shield', pattern: 'sash', bg: '#F472B6', sec: '#111111', acc: '#FFFFFF', code: 'SBA', motif: 'anchor' },
  utc_per: { shape: 'shield', pattern: 'halves', bg: '#FEF3C7', sec: '#7F1D1D', acc: '#111111', code: 'UTC' },
  gar_per: { shape: 'round', pattern: 'solid', bg: '#38BDF8', sec: '#FFFFFF', acc: '#D4AF37', code: 'GAR', motif: 'sun' },
  cha_per: { shape: 'pointed', pattern: 'solid', bg: '#7F1D1D', sec: '#FFFFFF', acc: '#D4AF37', code: 'CHK', motif: 'eagle' },
  com_per: { shape: 'shield', pattern: 'sash', bg: '#7C3AED', sec: '#FFFFFF', acc: '#111111', code: 'COM' },
  jp2_per: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#FFFFFF', acc: '#111111', code: 'JPII', motif: 'crown' },
  caj_per: { shape: 'shield', pattern: 'sash', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'CAJ' },
  moq_per: { shape: 'shield', pattern: 'hoops', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'MOQ' },
  cva_per2: { shape: 'shield', pattern: 'halves', bg: '#F97316', sec: '#1E3A8A', acc: '#FFFFFF', code: 'UCV' },
  man_per2: { shape: 'shield', pattern: 'tricolor', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#DC2626', code: 'CAM' },
  mun_per2: { shape: 'round', pattern: 'sash', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'CDM' },
  usm_per2: { shape: 'round', pattern: 'solid', bg: '#FFFFFF', sec: '#1D4ED8', acc: '#111111', code: 'USMP' },
  com_per2: { shape: 'shield', pattern: 'sash', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'CFC' },
  lla_per2: { shape: 'shield', pattern: 'hoops', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'LLA', motif: 'mountain' },
  san_per2: { shape: 'round', pattern: 'sash', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'SFN' },
  bin_per2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'BIN', motif: 'eagle' },
  ada_per2: { shape: 'shield', pattern: 'halves', bg: '#16A34A', sec: '#FACC15', acc: '#FFFFFF', code: 'ADA' },
  pir_per2: { shape: 'shield', pattern: 'halves', bg: '#111111', sec: '#FFFFFF', acc: '#DC2626', code: 'PIR', motif: 'anchor' },
  uca_per2: { shape: 'shield', pattern: 'halves', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'UCVM' },
  can_per2: { shape: 'round', pattern: 'solid', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'ADC', motif: 'anchor' },
  // BOL 1 & 2
  blo_bol: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#1E3A8A', code: 'BLO', stars: 5 },
  ori_bol: { shape: 'round', pattern: 'sash', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'OP', stars: 4 },
  npo_bol: { shape: 'shield', pattern: 'sash', bg: '#FFFFFF', sec: '#DC2626', acc: '#111111', code: 'CNP' },
  aur_bol: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#0F172A', code: 'AUR', stars: 2 },
  gua_bol: { shape: 'round', pattern: 'solid', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'GUA', stars: 1 },
  ind_bol: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'INDP', stars: 1 },
  tom_bol: { shape: 'shield', pattern: 'sash', bg: '#15803D', sec: '#FFFFFF', acc: '#111111', code: 'TOM' },
  uvi_bol: { shape: 'shield', pattern: 'halves', bg: '#FFFFFF', sec: '#15803D', acc: '#111111', code: 'FCUV' },
  gvs_bol: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#111111', code: 'GVSJ' },
  sab_bol: { shape: 'shield', pattern: 'halves', bg: '#38BDF8', sec: '#15803D', acc: '#FFFFFF', code: 'SABB' },
  rpo_bol: { shape: 'shield', pattern: 'sash', bg: '#7C3AED', sec: '#FFFFFF', acc: '#111111', code: 'RPO', motif: 'crown' },
  ror_bol: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'ROR' },
  abb_bol: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#1E3A8A', acc: '#FFFFFF', code: 'ABB' },
  wilst_bol2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#1D4ED8', acc: '#FFFFFF', code: 'WIL', motif: 'eagle' },
  sj_bol2: { shape: 'shield', pattern: 'cross', bg: '#FFFFFF', sec: '#1D4ED8', acc: '#111111', code: 'SJO', stars: 3 },
  pal_bol2: { shape: 'shield', pattern: 'sash', bg: '#16A34A', sec: '#FACC15', acc: '#FFFFFF', code: 'PAL' },
  vac_bol2: { shape: 'shield', pattern: 'hoops', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'VAC' },
  lib_bol2: { shape: 'shield', pattern: 'sash', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'LGM' },
  tor_bol2: { shape: 'shield', pattern: 'solid', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'TFE', motif: 'crown' },
  fas_bol2: { shape: 'round', pattern: 'sash', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'FATIC' },
  cic_bol2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'CIC' },
  des_bol2: { shape: 'shield', pattern: 'sash', bg: '#FACC15', sec: '#111111', acc: '#FFFFFF', code: 'DES' },
  nue_bol2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#16A34A', acc: '#FFFFFF', code: 'NSC' },
  pas_bol2: { shape: 'shield', pattern: 'sash', bg: '#38BDF8', sec: '#FFFFFF', acc: '#111111', code: 'PCE' },
  uni_bol2: { shape: 'shield', pattern: 'halves', bg: '#DC2626', sec: '#1D4ED8', acc: '#FFFFFF', code: 'USFX', stars: 2 },
  // VEN 1 & 2
  met_ven: { shape: 'shield', pattern: 'sash', bg: '#7C3AED', sec: '#FFFFFF', acc: '#111111', code: 'MET' },
  apc_ven: { shape: 'shield', pattern: 'halves', bg: '#F97316', sec: '#1E3A8A', acc: '#FFFFFF', code: 'APC', motif: 'anchor' },
  mon_ven: { shape: 'shield', pattern: 'halves', bg: '#1E3A8A', sec: '#DC2626', acc: '#FFFFFF', code: 'MSC', stars: 1 },
  est_ven: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#FFFFFF', acc: '#111111', code: 'EDM', motif: 'mountain' },
  por_ven: { shape: 'shield', pattern: 'hoops', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'PFC', stars: 5 },
  zam_ven: { shape: 'shield', pattern: 'stripes', bg: '#FFFFFF', sec: '#111111', acc: '#94A3B8', code: 'ZFC', stars: 4 },
  ray_ven: { shape: 'round', pattern: 'sash', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'RAY' },
  anz_ven: { shape: 'shield', pattern: 'halves', bg: '#FACC15', sec: '#DC2626', acc: '#111111', code: 'ANZ' },
  tru_ven: { shape: 'shield', pattern: 'sash', bg: '#FACC15', sec: '#78350F', acc: '#FFFFFF', code: 'TFC' },
  ara_ven2: { shape: 'shield', pattern: 'hoops', bg: '#FACC15', sec: '#DC2626', acc: '#111111', code: 'AFC' },
  min_ven2: { shape: 'shield', pattern: 'stripes', bg: '#111111', sec: '#1D4ED8', acc: '#FFFFFF', code: 'MDG', stars: 1 },
  lar_ven2: { shape: 'shield', pattern: 'stripes', bg: '#DC2626', sec: '#111111', acc: '#FFFFFF', code: 'DL', stars: 1 },
  yar_ven2: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'YFC' },
  mir_ven2: { shape: 'shield', pattern: 'sash', bg: '#16A34A', sec: '#FFFFFF', acc: '#111111', code: 'DM' },
  bol_ven2: { shape: 'shield', pattern: 'halves', bg: '#1D4ED8', sec: '#FACC15', acc: '#FFFFFF', code: 'BSC' },
  mar_ven2: { shape: 'shield', pattern: 'stripes', bg: '#16A34A', sec: '#DC2626', acc: '#FFFFFF', code: 'MLG', motif: 'anchor' },
  her_ven2: { shape: 'shield', pattern: 'sash', bg: '#1D4ED8', sec: '#FFFFFF', acc: '#FACC15', code: 'HFA', motif: 'eagle' },
  ure_ven2: { shape: 'shield', pattern: 'hoops', bg: '#FFFFFF', sec: '#1D4ED8', acc: '#111111', code: 'USC' },
  fro_ven2: { shape: 'shield', pattern: 'sash', bg: '#1E3A8A', sec: '#FFFFFF', acc: '#FACC15', code: 'RFR' },
};

export function renderConmebolCrest(clubId: string, uid: string): React.ReactNode | null {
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
      : s.shape === 'pointed'
        ? 'M11,11 L53,11 L50,35 L32,59 L14,35 Z'
        : 'M12,11 H52 V34.5 C52,48 32,58.5 32,58.5 C32,58.5 12,48 12,34.5 Z';

  return (
    <>
      {starsHeader}
      <defs>
        <clipPath id={`cc_${uid}`}>
          <path d={clipD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#cc_${uid})`}>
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
        {s.motif === 'sun' && <circle cx="32" cy="19" r="5" fill="#FACC15" />}
        {s.motif === 'mountain' && <polygon points="20,24 32,13 44,24" fill={s.acc === s.bg ? s.sec : s.acc} />}
        {s.motif === 'eagle' && <polygon points="20,20 32,13 44,20 36,23 32,19 28,23" fill={s.acc === s.bg ? s.sec : s.acc} />}
        {s.motif === 'lion' && <path d="M27,24 L29,15 L35,15 L37,20 L33,24 Z" fill={s.acc === s.bg ? s.sec : s.acc} />}
        {s.motif === 'crown' && <polygon points="24,18 26,12 32,15.5 38,12 40,18" fill="#FACC15" />}
        {s.motif === 'anchor' && (
          <g stroke={s.acc === s.bg ? s.sec : s.acc} strokeWidth="1.6" fill="none">
            <line x1="32" y1="13" x2="32" y2="23" />
            <path d="M27,19 Q32,25 37,19" />
          </g>
        )}
        <rect x="13" y="28" width="38" height="12" rx="2" fill={s.bg} stroke={s.sec} strokeWidth="1.2" />
        <text
          x="32"
          y="37"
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
