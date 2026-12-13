import {
  CareerSave,
  Club,
  LeagueStandingRow,
  MatchFixture,
  Player,
  RetiredPlayerRecord,
  SeasonState,
  SponsorshipContract,
} from '../types/game';
import {
  DIVISIONS,
  getDivisionsByCountry,
  getPlayableCountries,
} from '../data/countriesAndLeagues';
import { addDaysISO } from '../utils/formatters';
import {
  createRetirementReplacementPlayer,
  evaluateRetirementDecisionForAge,
} from '../utils/financeAndTraining';
import { sanitizeTacticsForMatch } from '../utils/tacticsHelpers';
import { bootstrapSeasonAIControl } from './aiClubDirector';

function buildRoundRobinPairings(
  teamIds: string[],
  doubleLeg: boolean
): { round: number; homeId: string; awayId: string }[] {
  const list = [...teamIds];
  if (list.length < 2) return [];
  if (list.length % 2 !== 0) {
    list.push('BYE');
  }
  const n = list.length;
  const totalSingleRounds = n - 1;
  const half = n / 2;
  const firstHalf: { round: number; homeId: string; awayId: string }[] = [];

  const rotating = list.slice(1);
  const fixed = list[0];
  const lastWasHome = new Map<string, boolean>();
  const homeCount = new Map<string, number>();

  for (let r = 0; r < totalSingleRounds; r++) {
    const roundOrder = [fixed, ...rotating];
    for (let i = 0; i < half; i++) {
      const t1 = roundOrder[i];
      const t2 = roundOrder[n - 1 - i];
      if (t1 === 'BYE' || t2 === 'BYE') continue;

      let t1Home: boolean;
      if (i === 0) {
        // Fixed team strictly alternates home and away every round
        t1Home = r % 2 === 0;
      } else {
        const h1 = lastWasHome.get(t1);
        const h2 = lastWasHome.get(t2);
        if (h1 === true && h2 !== true) {
          t1Home = false;
        } else if (h2 === true && h1 !== true) {
          t1Home = true;
        } else if (h1 === false && h2 !== false) {
          t1Home = true;
        } else if (h2 === false && h1 !== false) {
          t1Home = false;
        } else {
          const c1 = homeCount.get(t1) || 0;
          const c2 = homeCount.get(t2) || 0;
          if (c1 !== c2) {
            t1Home = c1 < c2;
          } else {
            t1Home = (r + i) % 2 === 0;
          }
        }
      }

      const homeId = t1Home ? t1 : t2;
      const awayId = t1Home ? t2 : t1;
      lastWasHome.set(homeId, true);
      lastWasHome.set(awayId, false);
      homeCount.set(homeId, (homeCount.get(homeId) || 0) + 1);

      firstHalf.push({
        round: r + 1,
        homeId,
        awayId,
      });
    }
    const last = rotating.pop()!;
    rotating.unshift(last);
  }

  if (!doubleLeg) return firstHalf;

  const secondHalf = firstHalf.map((m) => ({
    round: m.round + totalSingleRounds,
    homeId: m.awayId,
    awayId: m.homeId,
  }));

  return [...firstHalf, ...secondHalf];
}

// Cross-group single round-robin (every club in group1 plays every club in group2 once)
function buildCrossGroupPairings(
  group1Ids: string[],
  group2Ids: string[]
): { round: number; homeId: string; awayId: string }[] {
  const n = Math.min(group1Ids.length, group2Ids.length);
  if (n === 0) return [];
  const out: { round: number; homeId: string; awayId: string }[] = [];
  for (let r = 0; r < n; r++) {
    for (let i = 0; i < n; i++) {
      const c1 = group1Ids[i];
      const c2 = group2Ids[(i + r) % n];
      const g1Home = (i + r) % 2 === 0;
      out.push({
        round: r + 1,
        homeId: g1Home ? c1 : c2,
        awayId: g1Home ? c2 : c1,
      });
    }
  }
  return out;
}

export const EURO_SAUDI_COUNTRY_IDS = new Set([
  'eng', 'esp', 'ita', 'ger', 'fra', 'por', 'eur', 'ksa',
]);

export function isEuroSaudiCountry(countryId?: string | null): boolean {
  return Boolean(countryId && EURO_SAUDI_COUNTRY_IDS.has(countryId));
}

const EURO_SAUDI_COMP_PREFIXES = [
  'eng_', 'esp_', 'ita_', 'ger_', 'fra_', 'por_', 'eur_', 'ksa_',
  'cup_eng', 'cup_esp', 'cup_ita', 'cup_ger', 'cup_fra', 'cup_por', 'cup_eur', 'cup_ksa',
  'champions', 'europa_league', 'conference_league', 'uefa_supercup',
];

export function isEuroSaudiCompetition(compId: string): boolean {
  return EURO_SAUDI_COMP_PREFIXES.some((p) => compId.startsWith(p));
}

export function getSpreadDate(
  startDate: string,
  endDate: string,
  round: number,
  totalRounds: number
): string {
  if (totalRounds <= 1) return startDate;
  const effectiveEnd =
    endDate > startDate ? endDate : addDaysISO(startDate, Math.max(totalRounds * 3, 14));
  const t0 = new Date(`${startDate}T12:00:00Z`).getTime();
  const t1 = new Date(`${effectiveEnd}T12:00:00Z`).getTime();
  const totalDays = Math.max(1, Math.round((t1 - t0) / 86400000));
  const clampedR = Math.max(1, Math.min(totalRounds, round));
  const offset = Math.round(((clampedR - 1) / (totalRounds - 1)) * totalDays);
  return addDaysISO(startDate, offset);
}

function getUefaLeaguePhaseDate(
  compId: 'champions' | 'europa_league' | 'conference_league',
  round: number,
  euroStartYr: number,
  euroEndYr: number,
  isSpringSprint: boolean,
  minD: string
): string {
  if (isSpringSprint) {
    const totalR = compId === 'conference_league' ? 6 : 8;
    const sDate = clampMinDate(`${euroEndYr}-01-20`, minD);
    const eDate = compId === 'conference_league' ? `${euroEndYr}-03-04` : `${euroEndYr}-03-10`;
    const offsetDay = compId === 'champions' ? 0 : compId === 'europa_league' ? 1 : 2;
    return clampMinDate(addDaysISO(getSpreadDate(sDate, eDate, round, totalR), offsetDay), minD);
  }
  const offsetDay = compId === 'champions' ? 0 : compId === 'europa_league' ? 2 : 3;
  if (compId === 'conference_league') {
    return clampMinDate(
      addDaysISO(getSpreadDate(`${euroStartYr}-09-17`, `${euroStartYr}-12-17`, round, 6), 0),
      minD
    );
  }
  if (round <= 6) {
    return clampMinDate(
      addDaysISO(getSpreadDate(`${euroStartYr}-09-15`, `${euroStartYr}-12-09`, round, 6), offsetDay),
      minD
    );
  }
  const janDate = round === 7 ? `${euroEndYr}-01-19` : `${euroEndYr}-01-26`;
  return clampMinDate(addDaysISO(janDate, offsetDay), minD);
}

export function buildSingleLegTieFixtures(
  pairs: [string, string][],
  opts: {
    idPrefix: string;
    competitionId: string;
    competitionName: string;
    round: number;
    roundLabel: string;
    date: string;
  }
): MatchFixture[] {
  return pairs.map(([homeId, awayId], idx) => ({
    id: `${opts.idPrefix}_${idx}`,
    competitionId: opts.competitionId,
    competitionName: opts.competitionName,
    competitionKind: 'cup',
    tieId: `${opts.idPrefix}_tie_${idx}`,
    allowDraw: false,
    round: opts.round,
    roundLabel: opts.roundLabel,
    date: opts.date,
    homeClubId: homeId,
    awayClubId: awayId,
    played: false,
  }));
}

export function buildTwoLeggedTieFixtures(
  pairs: [string, string][],
  opts: {
    idPrefix: string;
    competitionId: string;
    competitionName: string;
    round: number;
    stageLabel: string;
    leg1Date: string;
    leg2Date: string;
  }
): MatchFixture[] {
  const out: MatchFixture[] = [];
  pairs.forEach(([clubA, clubB], idx) => {
    const tieId = `${opts.idPrefix}_tie_${idx}`;
    out.push({
      id: `${opts.idPrefix}_l1_${idx}`,
      competitionId: opts.competitionId,
      competitionName: opts.competitionName,
      competitionKind: 'cup',
      tieId,
      leg: 1,
      allowDraw: true,
      round: opts.round,
      roundLabel: `${opts.stageLabel} · Ida`,
      date: opts.leg1Date,
      homeClubId: clubA,
      awayClubId: clubB,
      played: false,
    });
    out.push({
      id: `${opts.idPrefix}_l2_${idx}`,
      competitionId: opts.competitionId,
      competitionName: opts.competitionName,
      competitionKind: 'cup',
      tieId,
      leg: 2,
      allowDraw: true,
      round: opts.round,
      roundLabel: `${opts.stageLabel} · Volta`,
      date: opts.leg2Date,
      homeClubId: clubB,
      awayClubId: clubA,
      played: false,
    });
  });
  return out;
}

function makeEmptyStandingRow(
  clubId: string,
  divisionId: string,
  groupName?: string
): LeagueStandingRow {
  return {
    clubId,
    divisionId,
    groupName,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
    form: [],
  };
}

const CITY_STATE_REGEX = /\(([A-Z]{2})\)/;
function getClubState(c: Club): string {
  if (c.stateCode) return c.stateCode;
  const m = c.city.match(CITY_STATE_REGEX);
  if (m) return m[1];
  const mapById: Record<string, string> = {
    fla: 'RJ', bot: 'RJ', flu: 'RJ', vas: 'RJ', vol: 'RJ',
    pal: 'SP', sao: 'SP', cor: 'SP', san: 'SP', rbb: 'SP', mir: 'SP',
    nov: 'SP', bsp: 'SP', pon: 'SP', sbe: 'SP', gua: 'SP', fer: 'SP', itu: 'SP', int_lim: 'SP',
    cam: 'MG', cru: 'MG', ame: 'MG', ath: 'MG',
    gre: 'RS', int: 'RS', juv: 'RS', cax: 'RS', ypi: 'RS',
    cap: 'PR', cfc: 'PR', ope: 'PR', lon: 'PR', mar: 'PR',
    cha: 'SC', cri: 'SC', ava: 'SC', fig: 'SC', bru: 'SC', bar_sc: 'SC',
    bah: 'BA', vit: 'BA',
    for: 'CE', cea: 'CE', flo: 'CE',
    spo: 'PE', nau: 'PE', sta: 'PE',
    crb: 'AL', bpb: 'PB', con: 'SE', ita_se: 'SE', mac_ma: 'MA',
    rem: 'PA', pay: 'PA', ama: 'AM',
    cui: 'MT', goi: 'GO', acg: 'GO', vil: 'GO', ana: 'GO',
  };
  return mapById[c.id] || '';
}

const NORDESTE_STATES = new Set(['BA', 'PE', 'CE', 'RN', 'PB', 'AL', 'SE', 'MA', 'PI']);
const NORTE_STATES = new Set(['PA', 'AM', 'RR', 'RO', 'AC', 'AP', 'TO']);
const CENTRO_OESTE_ES_STATES = new Set(['GO', 'DF', 'MT', 'MS', 'ES']);
const SUL_SUDESTE_STATES = ['PR', 'SC', 'RS', 'SP', 'RJ', 'MG'];

const CONMEBOL_COUNTRIES = new Set([
  'bra', 'arg', 'col', 'uru', 'ecu', 'chi', 'par', 'per', 'bol', 'ven',
]);

export function clampMinDate(dateStr: string, minDate: string): string {
  return dateStr >= minDate ? dateStr : minDate;
}

export function isClubWorldCupYear(year: number): boolean {
  return year >= 2029 && (year - 2025) % 4 === 0;
}

function getSeasonAnchorDates(startDate: string) {
  const yr = Number(startDate.slice(0, 4)) || 2027;
  const minD = addDaysISO(startDate, 2);
  const isSpringSprintForEuro = startDate < `${yr}-06-01`;
  const euroStartYr = isSpringSprintForEuro ? yr - 1 : yr;
  const euroEndYr = euroStartYr + 1;
  const regionaisStart = clampMinDate(`${yr}-01-10`, startDate);
  const estaduaisStart = clampMinDate(`${yr}-01-16`, addDaysISO(regionaisStart, 4));
  const minPostEstaduais = addDaysISO(estaduaisStart, 4);
  return {
    yr,
    minD,
    isLateAmericasStart: startDate > `${yr}-06-01`,
    isSpringSprintForEuro,
    euroStartYr,
    euroEndYr,
    regionaisStart,
    regionaisEnd: `${yr}-03-22`,
    estaduaisStart,
    estaduaisEnd: estaduaisStart >= `${yr}-02-22` ? addDaysISO(estaduaisStart, 21) : `${yr}-02-22`,
    supercopas: clampMinDate(`${yr}-02-01`, minPostEstaduais),
    preLibertadores: clampMinDate(`${yr}-02-04`, minPostEstaduais),
    recopa: clampMinDate(`${yr}-02-19`, minPostEstaduais),
    copaBrasil: clampMinDate(`${yr}-02-18`, minPostEstaduais),
    copaBrasilLate: clampMinDate(`${yr}-07-22`, minPostEstaduais),
    conmebolCups: clampMinDate(`${yr}-03-18`, minPostEstaduais),
    usaCups: clampMinDate(`${yr}-04-14`, minPostEstaduais),
    worCups: clampMinDate(`${yr}-04-07`, minPostEstaduais),
    euroCups: isSpringSprintForEuro
      ? clampMinDate(`${euroEndYr}-02-03`, minD)
      : clampMinDate(`${euroStartYr}-10-21`, minD),
    brasileiraoStart: clampMinDate(`${yr}-03-28`, minPostEstaduais),
    brasileiraoEnd: `${yr}-12-05`,
    serieCStart: clampMinDate(`${yr}-04-11`, minPostEstaduais),
    serieCEnd: `${yr}-08-30`,
    serieDStart: clampMinDate(`${yr}-04-12`, minPostEstaduais),
    serieDEnd: `${yr}-07-05`,
    conmebolLeaguesStart: clampMinDate(`${yr}-02-01`, minPostEstaduais),
    conmebolLeaguesEnd: `${yr}-11-28`,
    usaLeagueStart: clampMinDate(`${yr}-02-21`, minPostEstaduais),
    usaLeagueEnd: `${yr}-12-05`,
    worLeagueStart: clampMinDate(`${yr}-02-28`, minPostEstaduais),
    worLeagueEnd: `${yr}-11-28`,
    euroLeaguesStart: isSpringSprintForEuro
      ? clampMinDate(`${euroEndYr}-01-16`, minD)
      : clampMinDate(`${euroStartYr}-08-14`, minD),
    euroLeaguesEnd: `${euroEndYr}-05-22`,
    uefaSupercup: clampMinDate(`${euroStartYr}-08-12`, minD),
    libertadoresGruposStart: clampMinDate(`${yr}-04-07`, minPostEstaduais),
    libertadoresGruposEnd: `${yr}-05-26`,
    sulAmericanaGruposStart: clampMinDate(`${yr}-04-08`, minPostEstaduais),
    sulAmericanaGruposEnd: `${yr}-05-27`,
    intercontinental: clampMinDate(`${yr}-12-09`, minPostEstaduais),
    mundial: clampMinDate(`${yr}-06-15`, minPostEstaduais),
  };
}

function selectLibertadoresDirect28(clubs: Club[], focusClubs: Club[]): Club[] {
  const quotas: [string, number][] = [
    ['bra', 6],
    ['arg', 5],
    ['col', 2],
    ['uru', 2],
    ['ecu', 2],
    ['chi', 2],
    ['par', 2],
    ['per', 2],
    ['bol', 2],
    ['ven', 3],
  ];

  const byCountry = new Map<string, Club[]>();
  quotas.forEach(([cid, count]) => {
    const topDiv = cid === 'bra' ? 'bra_a' : `${cid}_1`;
    const pool = clubs
      .filter((c) => c.countryId === cid && c.divisionId === topDiv)
      .sort((a, b) => b.reputation - a.reputation)
      .slice(0, count);
    byCountry.set(cid, pool);
  });

  focusClubs.forEach((fc) => {
    if (
      CONMEBOL_COUNTRIES.has(fc.countryId) &&
      (fc.divisionId === 'bra_a' || fc.divisionId.endsWith('_1'))
    ) {
      const list = byCountry.get(fc.countryId);
      if (list && list.length > 0 && !list.some((c) => c.id === fc.id)) {
        list[list.length - 1] = fc;
      }
    }
  });

  const out: Club[] = [];
  byCountry.forEach((arr) => out.push(...arr));
  return out.sort((a, b) => b.reputation - a.reputation).slice(0, 28);
}

function selectPreLibertadores16(
  clubs: Club[],
  directLibIds: Set<string>,
  focusClubs: Club[]
): Club[] {
  const quotas: [string, number][] = [
    ['bra', 2],
    ['arg', 2],
    ['col', 2],
    ['chi', 2],
    ['ecu', 2],
    ['uru', 2],
    ['par', 1],
    ['per', 1],
    ['bol', 1],
    ['ven', 1],
  ];

  const byCountry = new Map<string, Club[]>();
  const pickedIds = new Set<string>();
  quotas.forEach(([cid, count]) => {
    const topDiv = cid === 'bra' ? 'bra_a' : `${cid}_1`;
    const candidates = clubs
      .filter(
        (c) =>
          c.countryId === cid &&
          c.divisionId === topDiv &&
          !directLibIds.has(c.id)
      )
      .sort((a, b) => b.reputation - a.reputation)
      .slice(0, count);
    candidates.forEach((c) => pickedIds.add(c.id));
    byCountry.set(cid, candidates);
  });

  // Only top-tier (Série A / 1ª Divisão) focus clubs may enter Pré-Libertadores
  focusClubs.forEach((fc) => {
    const isTopDiv = fc.divisionId === 'bra_a' || fc.divisionId.endsWith('_1');
    if (
      CONMEBOL_COUNTRIES.has(fc.countryId) &&
      isTopDiv &&
      !directLibIds.has(fc.id) &&
      !pickedIds.has(fc.id)
    ) {
      const list = byCountry.get(fc.countryId);
      if (list && list.length > 0) {
        pickedIds.delete(list[list.length - 1].id);
        list[list.length - 1] = fc;
        pickedIds.add(fc.id);
      }
    }
  });

  const pool: Club[] = [];
  byCountry.forEach((arr) => pool.push(...arr));

  if (pool.length < 16) {
    const fallback = clubs
      .filter(
        (c) =>
          CONMEBOL_COUNTRIES.has(c.countryId) &&
          !directLibIds.has(c.id) &&
          !pickedIds.has(c.id) &&
          (c.divisionId === 'bra_a' || c.divisionId.endsWith('_1'))
      )
      .sort((a, b) => b.reputation - a.reputation);
    for (const fc of fallback) {
      if (pool.length >= 16) break;
      pool.push(fc);
      pickedIds.add(fc.id);
    }
  }

  return pool.sort((a, b) => b.reputation - a.reputation).slice(0, 16);
}

export const NATIONAL_CUPS_CONFIG: {
  id: string;
  countryId: string;
  name: string;
  size: 8 | 16;
}[] = [
  { id: 'cup_eng', countryId: 'eng', name: 'FA Cup (Inglaterra)', size: 16 },
  { id: 'cup_esp', countryId: 'esp', name: 'Copa del Rey (Espanha)', size: 16 },
  { id: 'cup_ita', countryId: 'ita', name: 'Coppa Italia (Itália)', size: 16 },
  { id: 'cup_ger', countryId: 'ger', name: 'DFB-Pokal (Alemanha)', size: 16 },
  { id: 'cup_fra', countryId: 'fra', name: 'Coupe de France (França)', size: 16 },
  { id: 'cup_por', countryId: 'por', name: 'Taça de Portugal (Portugal)', size: 16 },
  { id: 'cup_eur', countryId: 'eur', name: 'Copa Europa (Outros Europa)', size: 16 },
  { id: 'cup_arg', countryId: 'arg', name: 'Copa Argentina', size: 16 },
  { id: 'cup_col', countryId: 'col', name: 'Copa Colômbia', size: 8 },
  { id: 'cup_uru', countryId: 'uru', name: 'Copa AUF Uruguai', size: 8 },
  { id: 'cup_chi', countryId: 'chi', name: 'Copa Chile', size: 8 },
  { id: 'cup_ecu', countryId: 'ecu', name: 'Copa Equador', size: 8 },
  { id: 'cup_par', countryId: 'par', name: 'Copa Paraguai', size: 8 },
  { id: 'cup_per', countryId: 'per', name: 'Copa Peru', size: 8 },
  { id: 'cup_bol', countryId: 'bol', name: 'Copa Bolívia', size: 8 },
  { id: 'cup_ven', countryId: 'ven', name: 'Copa Venezuela', size: 8 },
  { id: 'cup_usa', countryId: 'usa', name: 'US Open Cup (EUA)', size: 16 },
  { id: 'cup_ksa', countryId: 'ksa', name: 'King Cup (Arábia Saudita)', size: 16 },
  { id: 'cup_wor', countryId: 'wor', name: 'Copa Intercontinental de Clubes (Outros)', size: 16 },
];

export const ACTIVE_ESTADUAIS_CONFIG: {
  id: string;
  stateCode: string;
  name: string;
  maxTeams: number;
}[] = [
  { id: 'est_rj', stateCode: 'RJ', name: 'Campeonato Carioca', maxTeams: 10 },
  { id: 'est_mg', stateCode: 'MG', name: 'Campeonato Mineiro', maxTeams: 10 },
  { id: 'est_rs', stateCode: 'RS', name: 'Campeonato Gaúcho', maxTeams: 10 },
  { id: 'est_ba', stateCode: 'BA', name: 'Campeonato Baiano', maxTeams: 8 },
  { id: 'est_ce', stateCode: 'CE', name: 'Campeonato Cearense', maxTeams: 8 },
  { id: 'est_pr', stateCode: 'PR', name: 'Campeonato Paranaense', maxTeams: 10 },
  { id: 'est_pe', stateCode: 'PE', name: 'Campeonato Pernambucano', maxTeams: 8 },
  { id: 'est_sc', stateCode: 'SC', name: 'Campeonato Catarinense', maxTeams: 8 },
  { id: 'est_go', stateCode: 'GO', name: 'Campeonato Goiano', maxTeams: 8 },
];

const PAULISTA_A1_IDS_BASE = [
  'pal', 'sao', 'cor', 'san', 'rbb', 'mir', 'nov', 'bsp',
  'pon', 'sbe', 'gua', 'sp_capivariano', 'sp_primavera', 'd_portuguesa_sp', 'd_noroeste', 'd_velo_clube',
];

export function buildLibertadoresGroupStage(
  lib32Ids: string[],
  clubsById: Map<string, Club>,
  startGroupDate: string,
  endGroupDate?: string
): { fixtures: MatchFixture[]; standings: LeagueStandingRow[] } {
  const yr = Number(startGroupDate.slice(0, 4)) || 2027;
  const resolvedEnd = endGroupDate || addDaysISO(startGroupDate, 49);
  const sortedClubs = lib32Ids
    .map((id) => clubsById.get(id))
    .filter((c): c is Club => Boolean(c))
    .sort((a, b) => b.reputation - a.reputation)
    .slice(0, 32);

  if (sortedClubs.length < 16) return { fixtures: [], standings: [] };

  const libGroups = [
    'Grupo A', 'Grupo B', 'Grupo C', 'Grupo D',
    'Grupo E', 'Grupo F', 'Grupo G', 'Grupo H',
  ];
  const libRows: LeagueStandingRow[] = [];
  const fixtures: MatchFixture[] = [];

  if (sortedClubs.length === 32) {
    libGroups.forEach((groupName, gIdx) => {
      const grpClubs = [
        sortedClubs[gIdx],
        sortedClubs[15 - gIdx],
        sortedClubs[16 + gIdx],
        sortedClubs[31 - gIdx],
      ];
      grpClubs.forEach((c) => libRows.push(makeEmptyStandingRow(c.id, 'libertadores', groupName)));

      const pairings = buildRoundRobinPairings(
        grpClubs.map((c) => c.id),
        true
      );
      pairings.forEach((p, idx) => {
        const dt = getSpreadDate(startGroupDate, resolvedEnd, p.round, 6);
        fixtures.push({
          id: `fix_lib_${groupName}_r${p.round}_${idx}`,
          competitionId: 'libertadores',
          competitionName: `Libertadores ${yr} · ${groupName}`,
          competitionKind: 'league',
          groupName,
          round: p.round,
          roundLabel: `Grupos (${groupName}) · R${p.round}`,
          date: dt,
          homeClubId: p.homeId,
          awayClubId: p.awayId,
          played: false,
        });
      });
    });
  }
  return { fixtures, standings: libRows };
}

export function buildSulAmericanaGroupStage(
  sul32Ids: string[],
  clubsById: Map<string, Club>,
  startGroupDate: string,
  endGroupDate?: string
): { fixtures: MatchFixture[]; standings: LeagueStandingRow[] } {
  const yr = Number(startGroupDate.slice(0, 4)) || 2027;
  const resolvedEnd = endGroupDate || addDaysISO(startGroupDate, 49);
  const sortedClubs = sul32Ids
    .map((id) => clubsById.get(id))
    .filter((c): c is Club => Boolean(c))
    .sort((a, b) => b.reputation - a.reputation)
    .slice(0, 32);

  if (sortedClubs.length < 32) return { fixtures: [], standings: [] };

  const eightGroupNames = [
    'Grupo A', 'Grupo B', 'Grupo C', 'Grupo D',
    'Grupo E', 'Grupo F', 'Grupo G', 'Grupo H',
  ];
  const sulRows: LeagueStandingRow[] = [];
  const fixtures: MatchFixture[] = [];

  eightGroupNames.forEach((groupName, gIdx) => {
    const grpClubs = [
      sortedClubs[gIdx],
      sortedClubs[15 - gIdx],
      sortedClubs[16 + gIdx],
      sortedClubs[31 - gIdx],
    ];
    grpClubs.forEach((c) => sulRows.push(makeEmptyStandingRow(c.id, 'sul_americana', groupName)));
    buildRoundRobinPairings(grpClubs.map((c) => c.id), true).forEach((p, idx) => {
      fixtures.push({
        id: `fix_sul_${groupName}_r${p.round}_${idx}`,
        competitionId: 'sul_americana',
        competitionName: `Copa Sul-Americana ${yr} · ${groupName}`,
        competitionKind: 'league',
        groupName,
        round: p.round,
        roundLabel: `Grupos (${groupName}) · R${p.round}`,
        date: getSpreadDate(startGroupDate, resolvedEnd, p.round, 6),
        homeClubId: p.homeId,
        awayClubId: p.awayId,
        played: false,
      });
    });
  });

  return { fixtures, standings: sulRows };
}

function selectSulAmericana28(
  clubs: Club[],
  excludeClubIds: Set<string>,
  focusClubs: Club[]
): Club[] {
  const quotas: [string, number][] = [
    ['bra', 6],
    ['arg', 6],
    ['col', 3],
    ['chi', 3],
    ['ecu', 3],
    ['uru', 3],
    ['par', 1],
    ['per', 1],
    ['bol', 1],
    ['ven', 1],
  ];

  const byCountry = new Map<string, Club[]>();
  const pickedIds = new Set<string>();
  quotas.forEach(([cid, count]) => {
    const topDiv = cid === 'bra' ? 'bra_a' : `${cid}_1`;
    const candidates = clubs
      .filter(
        (c) =>
          c.countryId === cid &&
          c.divisionId === topDiv &&
          !excludeClubIds.has(c.id)
      )
      .sort((a, b) => b.reputation - a.reputation)
      .slice(0, count);
    candidates.forEach((c) => pickedIds.add(c.id));
    byCountry.set(cid, candidates);
  });

  // Only Série A / 1st-division focus clubs may enter Sul-Americana
  focusClubs.forEach((fc) => {
    const isTopDiv = fc.divisionId === 'bra_a' || fc.divisionId.endsWith('_1');
    if (
      CONMEBOL_COUNTRIES.has(fc.countryId) &&
      isTopDiv &&
      !excludeClubIds.has(fc.id) &&
      !pickedIds.has(fc.id)
    ) {
      const list = byCountry.get(fc.countryId);
      if (list && list.length > 0) {
        pickedIds.delete(list[list.length - 1].id);
        list[list.length - 1] = fc;
        pickedIds.add(fc.id);
      }
    }
  });

  const pool: Club[] = [];
  byCountry.forEach((arr) => pool.push(...arr));

  if (pool.length < 28) {
    const fallback = clubs
      .filter(
        (c) =>
          CONMEBOL_COUNTRIES.has(c.countryId) &&
          !excludeClubIds.has(c.id) &&
          !pickedIds.has(c.id) &&
          (c.divisionId === 'bra_a' || c.divisionId.endsWith('_1'))
      )
      .sort((a, b) => b.reputation - a.reputation);
    for (const fc of fallback) {
      if (pool.length >= 28) break;
      pool.push(fc);
      pickedIds.add(fc.id);
    }
  }

  return pool.sort((a, b) => b.reputation - a.reputation).slice(0, 28);
}

function buildSwissLeaguePhasePairings(
  clubs36: Club[],
  rounds: number
): { round: number; homeId: string; awayId: string }[] {
  const sorted = [...clubs36].sort((a, b) => b.reputation - a.reputation);
  // Interleave across 4 seeding pots so rounds 1..rounds give balanced opponents from all pots
  const potSize = Math.max(1, Math.ceil(sorted.length / 4));
  const interleaved: string[] = [];
  for (let i = 0; i < potSize; i++) {
    for (let pot = 0; pot < 4; pot++) {
      const club = sorted[pot * potSize + i];
      if (club) interleaved.push(club.id);
    }
  }
  return buildRoundRobinPairings(interleaved, false).filter((p) => p.round <= rounds);
}

function buildTrackData(
  track: 'americas_world' | 'euro_saudi',
  clubs: Club[],
  focusClubId: string | string[] | null,
  startDate: string
): {
  fixtures: MatchFixture[];
  standings: Record<string, LeagueStandingRow[]>;
  cupFixtures: MatchFixture[];
  cupStandings: Record<string, LeagueStandingRow[]>;
  copaBrasilEntrants?: { f1: string[]; f2: string[]; f3: string[]; f5: string[] };
  nationalCupsStage: Record<string, number>;
  copaBrasilStageVal: number;
  libertadoresStageVal: number;
  sulAmericanaStageVal: number;
} {
  const anchors = getSeasonAnchorDates(startDate);
  const yr = anchors.yr;
  const fixtures: MatchFixture[] = [];
  const standings: Record<string, LeagueStandingRow[]> = {};
  const cupFixtures: MatchFixture[] = [];
  const cupStandings: Record<string, LeagueStandingRow[]> = {};

  const focusIds = Array.isArray(focusClubId)
    ? focusClubId
    : focusClubId
      ? [focusClubId]
      : [];
  const focusClubs = focusIds
    .map((id) => clubs.find((c) => c.id === id))
    .filter((c): c is Club => Boolean(c));
  const focusClub = focusClubs[0] || null;
  const clubsById = new Map(clubs.map((c) => [c.id, c]));

  const focusDivisions = focusIds
    .map((id) => clubs.find((c) => c.id === id)?.divisionId)
    .filter((d): d is string => Boolean(d));
  const scheduledDivIds = new Set<string>([...DIVISIONS.map((d) => d.id), ...focusDivisions]);

  // A. LEAGUE DIVISIONS FOR THIS TRACK
  for (const div of DIVISIONS) {
    const divIsEuroSaudi = isEuroSaudiCountry(div.countryId);
    if (track === 'euro_saudi' && !divIsEuroSaudi) continue;
    if (track === 'americas_world' && divIsEuroSaudi) continue;

    const divClubs = clubs.filter((c) => c.divisionId === div.id);
    if (divClubs.length === 0) continue;

    standings[div.id] = divClubs.map((c) => makeEmptyStandingRow(c.id, div.id, c.groupName));
    if (!scheduledDivIds.has(div.id) || divClubs.length < 2) continue;

    let leagueStartDate = anchors.conmebolLeaguesStart;
    let leagueEndDate = anchors.conmebolLeaguesEnd;

    if (div.id === 'bra_a' || div.id === 'bra_b') {
      leagueStartDate = anchors.brasileiraoStart;
      leagueEndDate = anchors.brasileiraoEnd;
    } else if (div.id === 'bra_c') {
      leagueStartDate = anchors.serieCStart;
      leagueEndDate = anchors.serieCEnd;
    } else if (div.id === 'bra_d') {
      leagueStartDate = anchors.serieDStart;
      leagueEndDate = anchors.serieDEnd;
    } else if (div.countryId === 'usa') {
      leagueStartDate = anchors.usaLeagueStart;
      leagueEndDate = anchors.usaLeagueEnd;
    } else if (div.countryId === 'wor') {
      leagueStartDate = anchors.worLeagueStart;
      leagueEndDate = anchors.worLeagueEnd;
    } else if (divIsEuroSaudi) {
      leagueStartDate = anchors.euroLeaguesStart;
      leagueEndDate = anchors.euroLeaguesEnd;
    }

    if (div.id === 'bra_d') {
      const groups = new Map<string, Club[]>();
      divClubs.forEach((c) => {
        const g = c.groupName || 'Grupo A1';
        const arr = groups.get(g) || [];
        arr.push(c);
        groups.set(g, arr);
      });

      groups.forEach((groupClubs, groupName) => {
        const pairings = buildRoundRobinPairings(
          groupClubs.map((c) => c.id),
          true
        );
        const totalRounds = Math.max(1, ...pairings.map((p) => p.round));
        pairings.forEach((p, idx) => {
          fixtures.push({
            id: `fix_${div.id}_${groupName}_r${p.round}_${idx}`,
            competitionId: div.id,
            competitionName: `${div.name} · ${groupName}`,
            competitionKind: 'league',
            groupName,
            round: p.round,
            roundLabel: `Rodada ${p.round} (${groupName})`,
            date: getSpreadDate(leagueStartDate, leagueEndDate, p.round, totalRounds),
            homeClubId: p.homeId,
            awayClubId: p.awayId,
            played: false,
          });
        });
      });
    } else if (div.id === 'bra_c') {
      const pairings = buildRoundRobinPairings(
        divClubs.map((c) => c.id),
        false
      );
      const totalRounds = Math.max(1, ...pairings.map((p) => p.round));
      pairings.forEach((p, idx) => {
        fixtures.push({
          id: `fix_${div.id}_r${p.round}_${idx}`,
          competitionId: div.id,
          competitionName: div.name,
          competitionKind: 'league',
          round: p.round,
          roundLabel: `1ª Fase · Rodada ${p.round}`,
          date: getSpreadDate(leagueStartDate, leagueEndDate, p.round, totalRounds),
          homeClubId: p.homeId,
          awayClubId: p.awayId,
          played: false,
        });
      });
    } else {
      const isDouble = divClubs.length <= 22;
      const pairings = buildRoundRobinPairings(
        divClubs.map((c) => c.id),
        isDouble
      );
      const totalRounds = Math.max(1, ...pairings.map((p) => p.round));
      pairings.forEach((p, idx) => {
        fixtures.push({
          id: `fix_${div.id}_r${p.round}_${idx}`,
          competitionId: div.id,
          competitionName: div.name,
          competitionKind: 'league',
          round: p.round,
          roundLabel: `Rodada ${p.round}`,
          date: getSpreadDate(leagueStartDate, leagueEndDate, p.round, totalRounds),
          homeClubId: p.homeId,
          awayClubId: p.awayId,
          played: false,
        });
      });
    }
  }

  let copaBrasilEntrants: { f1: string[]; f2: string[]; f3: string[]; f5: string[] } | undefined;
  const nationalCupsStage: Record<string, number> = {};
  let copaBrasilStageVal = 0;
  let libertadoresStageVal = 0;
  let sulAmericanaStageVal = 0;

  if (track === 'americas_world') {
    const eligibleBra = clubs.filter(
      (c) => c.countryId === 'bra' && c.divisionId !== 'reserve_pool'
    );
    const libDirect28 = selectLibertadoresDirect28(clubs, focusClubs);
    const libDirectIds = new Set(libDirect28.map((c) => c.id));
    const preLib16 = selectPreLibertadores16(clubs, libDirectIds, focusClubs);
    const preLibIds = new Set(preLib16.map((c) => c.id));
    const allLibSeeded = new Set<string>([...libDirectIds, ...preLibIds]);
    const sulPool28 = selectSulAmericana28(clubs, allLibSeeded, focusClubs);

    if (!anchors.isLateAmericasStart) {
      // 1. PRÉ-LIBERTADORES (Fev -> Mar)
      if (preLib16.length === 16) {
        const prePairs: [string, string][] = [];
        for (let i = 0; i < 8; i++) {
          prePairs.push([preLib16[15 - i].id, preLib16[i].id]);
        }
        cupFixtures.push(
          ...buildTwoLeggedTieFixtures(prePairs, {
            idPrefix: 'fix_prelib_f1',
            competitionId: 'pre_libertadores',
            competitionName: `Pré-Libertadores ${yr} · 1ª Fase`,
            round: 1,
            stageLabel: '1ª Fase Preliminar',
            leg1Date: anchors.preLibertadores,
            leg2Date: addDaysISO(anchors.preLibertadores, 7),
          })
        );
      }

      if (libDirect28.length === 28) {
        cupStandings['libertadores'] = libDirect28.map((c, idx) =>
          makeEmptyStandingRow(c.id, 'libertadores', `Grupo ${String.fromCharCode(65 + (idx % 8))}`)
        );
      }
      if (sulPool28.length === 28) {
        cupStandings['sul_americana'] = sulPool28.map((c, idx) =>
          makeEmptyStandingRow(c.id, 'sul_americana', `Grupo ${String.fromCharCode(65 + (idx % 8))}`)
        );
      }
    } else {
      // Late start (Jul Euro career start): schedule Libertadores & Sul-Americana 32-team groups Jul-Aug so Nov Finals run cleanly
      const extra4Lib = preLib16.slice(0, 4).map((c) => c.id);
      const libAll32 = Array.from(new Set([...libDirect28.map((c) => c.id), ...extra4Lib])).slice(0, 32);
      if (libAll32.length === 32) {
        const builtLib = buildLibertadoresGroupStage(
          libAll32,
          clubsById,
          clampMinDate(`${yr}-07-18`, anchors.minD),
          `${yr}-08-22`
        );
        cupStandings['libertadores'] = builtLib.standings;
        cupFixtures.push(...builtLib.fixtures);
        libertadoresStageVal = 1;
      }
      const extra4Sul = preLib16.slice(4, 8).map((c) => c.id);
      const sulAll32 = Array.from(new Set([...sulPool28.map((c) => c.id), ...extra4Sul])).slice(0, 32);
      if (sulAll32.length === 32) {
        const builtSul = buildSulAmericanaGroupStage(
          sulAll32,
          clubsById,
          clampMinDate(`${yr}-07-19`, anchors.minD),
          `${yr}-08-23`
        );
        cupStandings['sul_americana'] = builtSul.standings;
        cupFixtures.push(...builtSul.fixtures);
        sulAmericanaStageVal = 1;
      }
    }

    // 2. COPA DO BRASIL (126 clubes · Fev a Dez)
    const serieAClubs = eligibleBra
      .filter((c) => c.divisionId === 'bra_a')
      .sort((a, b) => b.reputation - a.reputation);
    const nonSerieAClubs = eligibleBra
      .filter((c) => c.divisionId !== 'bra_a')
      .sort((a, b) => b.reputation - a.reputation);

    if (!anchors.isLateAmericasStart) {
      if (serieAClubs.length === 20 && nonSerieAClubs.length >= 106) {
        const f5Ids = serieAClubs.map((c) => c.id);
        const pool106 = nonSerieAClubs.slice(0, 106);
        focusClubs.forEach((fc) => {
          if (
            fc.countryId === 'bra' &&
            fc.divisionId !== 'bra_a' &&
            fc.divisionId !== 'reserve_pool' &&
            !pool106.some((c) => c.id === fc.id)
          ) {
            pool106[pool106.length - 1] = fc;
          }
        });

        const f3Ids = pool106.slice(0, 4).map((c) => c.id);
        const f2Ids = pool106.slice(4, 78).map((c) => c.id);
        const f1Ids = pool106.slice(78, 106).map((c) => c.id);
        copaBrasilEntrants = { f1: f1Ids, f2: f2Ids, f3: f3Ids, f5: f5Ids };

        const f1Pairs: [string, string][] = [];
        for (let i = 0; i < 14; i++) {
          f1Pairs.push([f1Ids[27 - i], f1Ids[i]]);
        }
        cupFixtures.push(
          ...buildSingleLegTieFixtures(f1Pairs, {
            idPrefix: 'fix_cdb_s1',
            competitionId: 'copa_brasil',
            competitionName: `Copa do Brasil ${yr}`,
            round: 1,
            roundLabel: '1ª Fase · Jogo Único (28 clubes)',
            date: anchors.copaBrasil,
          })
        );
        copaBrasilStageVal = 1;
      } else if (eligibleBra.length >= 4) {
        const braPool = eligibleBra.sort((a, b) => b.reputation - a.reputation).slice(0, 32);
        const pairs: [string, string][] = [];
        for (let i = 0; i < Math.floor(braPool.length / 2); i++) {
          pairs.push([braPool[braPool.length - 1 - i].id, braPool[i].id]);
        }
        cupFixtures.push(
          ...buildSingleLegTieFixtures(pairs, {
            idPrefix: 'fix_cdb_s1',
            competitionId: 'copa_brasil',
            competitionName: `Copa do Brasil ${yr}`,
            round: 1,
            roundLabel: '1ª Fase · Jogo Único',
            date: anchors.copaBrasil,
          })
        );
        copaBrasilStageVal = 1;
      }
    } else {
      // Late Jul start: 32-team 5ª Fase (16-avos) starting Jul -> Dec 06 Final
      const pool32 = [
        ...serieAClubs,
        ...nonSerieAClubs.slice(0, Math.max(0, 32 - serieAClubs.length)),
      ]
        .slice(0, 32)
        .map((c) => c.id);
      if (pool32.length === 32) {
        const pairs: [string, string][] = [];
        for (let i = 0; i < 16; i++) {
          pairs.push([pool32[31 - i], pool32[i]]);
        }
        cupFixtures.push(
          ...buildTwoLeggedTieFixtures(pairs, {
            idPrefix: 'fix_cdb_s5',
            competitionId: 'copa_brasil',
            competitionName: `Copa do Brasil ${yr}`,
            round: 5,
            stageLabel: '5ª Fase (16-avos)',
            leg1Date: anchors.copaBrasilLate,
            leg2Date: addDaysISO(anchors.copaBrasilLate, 10),
          })
        );
        copaBrasilStageVal = 5;
      }
    }

    if (!anchors.isLateAmericasStart) {
      const libClubIds = libDirectIds;

      // 3. COPA DO NORDESTE (Jan -> Jun)
      const neCandidates = eligibleBra
        .filter((c) => NORDESTE_STATES.has(getClubState(c)))
        .sort((a, b) => {
          const aLib = libClubIds.has(a.id) ? 1 : 0;
          const bLib = libClubIds.has(b.id) ? 1 : 0;
          if (aLib !== bLib) return aLib - bLib;
          return b.reputation - a.reputation;
        });
      const nePool = neCandidates.slice(0, 20);
      if (
        focusClub &&
        focusClub.countryId === 'bra' &&
        NORDESTE_STATES.has(getClubState(focusClub)) &&
        focusClub.divisionId !== 'reserve_pool' &&
        !nePool.some((c) => c.id === focusClub.id) &&
        nePool.length === 20
      ) {
        nePool[nePool.length - 1] = focusClub;
      }

      if (nePool.length === 20) {
        const neGroups: Record<'Grupo A' | 'Grupo B' | 'Grupo C' | 'Grupo D', Club[]> = {
          'Grupo A': [],
          'Grupo B': [],
          'Grupo C': [],
          'Grupo D': [],
        };
        const neGroupNames = ['Grupo A', 'Grupo B', 'Grupo C', 'Grupo D'] as const;
        nePool.forEach((c, idx) => {
          neGroups[neGroupNames[idx % 4]].push(c);
        });
        const neRows: LeagueStandingRow[] = [];
        neGroupNames.forEach((gName) => {
          neGroups[gName].forEach((c) =>
            neRows.push(makeEmptyStandingRow(c.id, 'copa_nordeste', gName))
          );
        });
        cupStandings['copa_nordeste'] = neRows;

        const abPairings = buildCrossGroupPairings(
          neGroups['Grupo A'].map((c) => c.id),
          neGroups['Grupo B'].map((c) => c.id)
        );
        const cdPairings = buildCrossGroupPairings(
          neGroups['Grupo C'].map((c) => c.id),
          neGroups['Grupo D'].map((c) => c.id)
        );
        const maxAbRound = Math.max(1, ...abPairings.map((p) => p.round));
        const maxCdRound = Math.max(1, ...cdPairings.map((p) => p.round));

        abPairings.forEach((p, idx) => {
          cupFixtures.push({
            id: `fix_cne_ab_r${p.round}_${idx}`,
            competitionId: 'copa_nordeste',
            competitionName: `Copa do Nordeste ${yr} · Grupo A x B`,
            competitionKind: 'league',
            groupName: 'Grupo A x B',
            round: p.round,
            roundLabel: `Grupos (A x B) · Rodada ${p.round}`,
            date: getSpreadDate(anchors.regionaisStart, anchors.regionaisEnd, p.round, maxAbRound),
            homeClubId: p.homeId,
            awayClubId: p.awayId,
            played: false,
          });
        });

        cdPairings.forEach((p, idx) => {
          cupFixtures.push({
            id: `fix_cne_cd_r${p.round}_${idx}`,
            competitionId: 'copa_nordeste',
            competitionName: `Copa do Nordeste ${yr} · Grupo C x D`,
            competitionKind: 'league',
            groupName: 'Grupo C x D',
            round: p.round,
            roundLabel: `Grupos (C x D) · Rodada ${p.round}`,
            date: getSpreadDate(anchors.regionaisStart, anchors.regionaisEnd, p.round, maxCdRound),
            homeClubId: p.homeId,
            awayClubId: p.awayId,
            played: false,
          });
        });
      }

      // 4. COPA VERDE (Jan -> Jun)
      const nortePool = eligibleBra
        .filter((c) => NORTE_STATES.has(getClubState(c)))
        .sort((a, b) => b.reputation - a.reputation)
        .slice(0, 12);
      if (
        focusClub &&
        focusClub.countryId === 'bra' &&
        NORTE_STATES.has(getClubState(focusClub)) &&
        focusClub.divisionId !== 'reserve_pool' &&
        !nortePool.some((c) => c.id === focusClub.id) &&
        nortePool.length === 12
      ) {
        nortePool[nortePool.length - 1] = focusClub;
      }

      const coPool = eligibleBra
        .filter((c) => CENTRO_OESTE_ES_STATES.has(getClubState(c)))
        .sort((a, b) => b.reputation - a.reputation)
        .slice(0, 12);
      if (
        focusClub &&
        focusClub.countryId === 'bra' &&
        CENTRO_OESTE_ES_STATES.has(getClubState(focusClub)) &&
        focusClub.divisionId !== 'reserve_pool' &&
        !coPool.some((c) => c.id === focusClub.id) &&
        coPool.length === 12
      ) {
        coPool[coPool.length - 1] = focusClub;
      }

      if (nortePool.length === 12 && coPool.length === 12) {
        const cvGroups: { name: string; clubs: Club[] }[] = [
          { name: 'Norte A', clubs: nortePool.filter((_, i) => i % 2 === 0) },
          { name: 'Norte B', clubs: nortePool.filter((_, i) => i % 2 === 1) },
          { name: 'Centro-Oeste A', clubs: coPool.filter((_, i) => i % 2 === 0) },
          { name: 'Centro-Oeste B', clubs: coPool.filter((_, i) => i % 2 === 1) },
        ];
        const cvRows: LeagueStandingRow[] = [];
        cvGroups.forEach((grp) => {
          grp.clubs.forEach((c) => cvRows.push(makeEmptyStandingRow(c.id, 'copa_verde', grp.name)));
          const pairings = buildRoundRobinPairings(
            grp.clubs.map((c) => c.id),
            false
          );
          const maxR = Math.max(1, ...pairings.map((p) => p.round));
          pairings.forEach((p, idx) => {
            cupFixtures.push({
              id: `fix_cv_${grp.name.replace(/\s+/g, '_')}_r${p.round}_${idx}`,
              competitionId: 'copa_verde',
              competitionName: `Copa Verde ${yr} · ${grp.name}`,
              competitionKind: 'league',
              groupName: grp.name,
              round: p.round,
              roundLabel: `${grp.name} · Rodada ${p.round}`,
              date: getSpreadDate(
                addDaysISO(anchors.regionaisStart, 1),
                anchors.regionaisEnd,
                p.round,
                maxR
              ),
              homeClubId: p.homeId,
              awayClubId: p.awayId,
              played: false,
            });
          });
        });
        cupStandings['copa_verde'] = cvRows;
      }

      // 5. COPA SUL-SUDESTE (Segundo escalão — nunca Série A)
      const ssPool: Club[] = [];
      const usedSS = new Set<string>();
      const nonSerieABra = eligibleBra.filter((c) => c.divisionId !== 'bra_a');

      SUL_SUDESTE_STATES.forEach((st) => {
        const candidates = nonSerieABra
          .filter((c) => getClubState(c) === st && !libClubIds.has(c.id))
          .sort((a, b) => b.reputation - a.reputation);
        candidates.slice(0, 2).forEach((c) => {
          ssPool.push(c);
          usedSS.add(c.id);
        });
      });

      if (ssPool.length < 12) {
        const extraSS = nonSerieABra
          .filter(
            (c) =>
              SUL_SUDESTE_STATES.includes(getClubState(c)) &&
              !usedSS.has(c.id) &&
              !libClubIds.has(c.id)
          )
          .sort((a, b) => b.reputation - a.reputation);
        for (const c of extraSS) {
          if (ssPool.length >= 12) break;
          ssPool.push(c);
          usedSS.add(c.id);
        }
      }

      if (
        focusClub &&
        focusClub.countryId === 'bra' &&
        focusClub.divisionId !== 'bra_a' &&
        focusClub.divisionId !== 'reserve_pool' &&
        SUL_SUDESTE_STATES.includes(getClubState(focusClub)) &&
        !usedSS.has(focusClub.id) &&
        ssPool.length === 12
      ) {
        const stateSt = getClubState(focusClub);
        const replaceIdx = ssPool.findIndex((c) => getClubState(c) === stateSt);
        if (replaceIdx >= 0) ssPool[replaceIdx] = focusClub;
        else ssPool[ssPool.length - 1] = focusClub;
      }

      if (ssPool.length === 12) {
        ssPool.sort((a, b) => b.reputation - a.reputation);
        const groupA = ssPool.filter((_, i) => i % 2 === 0);
        const groupB = ssPool.filter((_, i) => i % 2 === 1);
        cupStandings['copa_sul_sudeste'] = [
          ...groupA.map((c) => makeEmptyStandingRow(c.id, 'copa_sul_sudeste', 'Grupo A')),
          ...groupB.map((c) => makeEmptyStandingRow(c.id, 'copa_sul_sudeste', 'Grupo B')),
        ];
        const pairings = buildCrossGroupPairings(
          groupA.map((c) => c.id),
          groupB.map((c) => c.id)
        );
        const maxCssR = Math.max(1, ...pairings.map((p) => p.round));
        pairings.forEach((p, idx) => {
          cupFixtures.push({
            id: `fix_css_r${p.round}_${idx}`,
            competitionId: 'copa_sul_sudeste',
            competitionName: `Copa Sul-Sudeste ${yr} · Grupo A x B`,
            competitionKind: 'league',
            groupName: 'Grupo A x B',
            round: p.round,
            roundLabel: `Grupos (A x B) · Rodada ${p.round}`,
            date: getSpreadDate(
              addDaysISO(anchors.regionaisStart, 2),
              addDaysISO(anchors.regionaisEnd, 3),
              p.round,
              maxCssR
            ),
            homeClubId: p.homeId,
            awayClubId: p.awayId,
            played: false,
          });
        });
      }

      // 6. SUPERCOPA REI & RECOPA SUL-AMERICANA (Fev)
      if (clubsById.has('fla') && clubsById.has('cor')) {
        cupFixtures.push(
          ...buildSingleLegTieFixtures([['fla', 'cor']], {
            idPrefix: 'fix_supercopa_bra',
            competitionId: 'supercopa_brasil',
            competitionName: `Supercopa Rei ${yr}`,
            round: 1,
            roundLabel: 'Final Única · Supercopa Rei',
            date: anchors.supercopas,
          })
        );
      }
      const recopaAway = clubsById.has('lan_arg')
        ? 'lan_arg'
        : clubsById.has('rac_arg')
          ? 'rac_arg'
          : null;
      if (clubsById.has('fla') && recopaAway) {
        cupFixtures.push(
          ...buildSingleLegTieFixtures([['fla', recopaAway]], {
            idPrefix: 'fix_recopa_sul',
            competitionId: 'recopa_sulamericana',
            competitionName: `Recopa Sul-Americana ${yr}`,
            round: 1,
            roundLabel: 'Final · Recopa Sul-Americana',
            date: anchors.recopa,
          })
        );
      }

      // 7. ESTADUAIS DO BRASIL (Jan -> Mar)
      const spAll = clubs.filter((c) => c.countryId === 'bra' && getClubState(c) === 'SP');
      const spA1IdsSet = new Set(PAULISTA_A1_IDS_BASE);
      const spA1Clubs: Club[] = [];
      PAULISTA_A1_IDS_BASE.forEach((id) => {
        const found = spAll.find((c) => c.id === id);
        if (found) spA1Clubs.push(found);
      });
      spAll
        .filter((c) => !spA1IdsSet.has(c.id))
        .sort((a, b) => b.reputation - a.reputation)
        .forEach((c) => {
          if (spA1Clubs.length < 16) {
            spA1Clubs.push(c);
            spA1IdsSet.add(c.id);
          }
        });
      const spA2Clubs = spAll
        .filter((c) => !spA1IdsSet.has(c.id))
        .sort((a, b) => b.reputation - a.reputation)
        .slice(0, 16);

      if (spA1Clubs.length >= 8) {
        cupStandings['est_sp_a1'] = spA1Clubs.map((c) => makeEmptyStandingRow(c.id, 'est_sp_a1'));
        buildRoundRobinPairings(
          spA1Clubs.map((c) => c.id),
          false
        )
          .filter((p) => p.round <= 8)
          .forEach((p, idx) => {
            cupFixtures.push({
              id: `fix_sp_a1_r${p.round}_${idx}`,
              competitionId: 'est_sp_a1',
              competitionName: `Paulistão Série A1 ${yr}`,
              competitionKind: 'league',
              round: p.round,
              roundLabel: `1ª Fase · Rodada ${p.round}`,
              date: getSpreadDate(anchors.estaduaisStart, anchors.estaduaisEnd, p.round, 8),
              homeClubId: p.homeId,
              awayClubId: p.awayId,
              played: false,
            });
          });
      }

      if (spA2Clubs.length >= 8) {
        cupStandings['est_sp_a2'] = spA2Clubs.map((c) => makeEmptyStandingRow(c.id, 'est_sp_a2'));
        buildRoundRobinPairings(
          spA2Clubs.map((c) => c.id),
          false
        )
          .filter((p) => p.round <= 8)
          .forEach((p, idx) => {
            cupFixtures.push({
              id: `fix_sp_a2_r${p.round}_${idx}`,
              competitionId: 'est_sp_a2',
              competitionName: `Paulistão Série A2 ${yr}`,
              competitionKind: 'league',
              round: p.round,
              roundLabel: `1ª Fase · Rodada ${p.round}`,
              date: getSpreadDate(
                addDaysISO(anchors.estaduaisStart, 1),
                addDaysISO(anchors.estaduaisEnd, 1),
                p.round,
                8
              ),
              homeClubId: p.homeId,
              awayClubId: p.awayId,
              played: false,
            });
          });
      }

      ACTIVE_ESTADUAIS_CONFIG.forEach((est) => {
        const pool = clubs
          .filter((c) => c.countryId === 'bra' && getClubState(c) === est.stateCode)
          .sort((a, b) => b.reputation - a.reputation)
          .slice(0, est.maxTeams);
        if (pool.length < 4) return;
        cupStandings[est.id] = pool.map((c) => makeEmptyStandingRow(c.id, est.id));
        const estRounds = buildRoundRobinPairings(
          pool.map((c) => c.id),
          false
        ).filter((p) => p.round <= 7);
        const maxEstR = Math.max(1, ...estRounds.map((p) => p.round));
        estRounds.forEach((p, idx) => {
          cupFixtures.push({
            id: `fix_${est.id}_r${p.round}_${idx}`,
            competitionId: est.id,
            competitionName: `${est.name} ${yr}`,
            competitionKind: 'league',
            round: p.round,
            roundLabel: `1ª Fase · Rodada ${p.round}`,
            date: getSpreadDate(anchors.estaduaisStart, anchors.estaduaisEnd, p.round, maxEstR),
            homeClubId: p.homeId,
            awayClubId: p.awayId,
            played: false,
          });
        });
      });
    }

    // 8. COPAS NACIONAIS AMÉRICA & MUNDO
    NATIONAL_CUPS_CONFIG.filter((cup) => !isEuroSaudiCountry(cup.countryId)).forEach((cup, cupIdx) => {
      const pool = clubs
        .filter((c) => c.countryId === cup.countryId && c.divisionId !== 'reserve_pool')
        .sort((a, b) => b.reputation - a.reputation)
        .slice(0, cup.size);
      focusClubs.forEach((fc) => {
        if (
          fc.countryId === cup.countryId &&
          fc.divisionId !== 'reserve_pool' &&
          !pool.some((c) => c.id === fc.id) &&
          pool.length === cup.size
        ) {
          pool[pool.length - 1] = fc;
        }
      });
      const targetSize = pool.length >= 16 ? 16 : pool.length >= 8 ? 8 : 0;
      if (targetSize === 0) return;
      const trimmed = pool.slice(0, targetSize);
      const pairs: [string, string][] = [];
      for (let i = 0; i < targetSize / 2; i++) {
        pairs.push([trimmed[targetSize - 1 - i].id, trimmed[i].id]);
      }
      const roundLabel =
        targetSize === 16 ? 'Oitavas de Final · Jogo Único' : 'Quartas de Final · Jogo Único';
      const baseCupDate =
        cup.countryId === 'usa'
          ? anchors.usaCups
          : cup.countryId === 'wor'
            ? anchors.worCups
            : anchors.conmebolCups;
      cupFixtures.push(
        ...buildSingleLegTieFixtures(pairs, {
          idPrefix: `fix_${cup.id}_r1`,
          competitionId: cup.id,
          competitionName: cup.name,
          round: 1,
          roundLabel,
          date: addDaysISO(baseCupDate, cupIdx % 4),
        })
      );
      nationalCupsStage[cup.id] = 1;
    });

    // 9. MUNDIAL DE CLUBES FIFA (Quadrienal Jun–Jul)
    if (isClubWorldCupYear(yr) && startDate <= `${yr}-06-15`) {
      const pickTop = (predicate: (c: Club) => boolean, count: number, exclude: Set<string>) =>
        clubs
          .filter((c) => !exclude.has(c.id) && c.divisionId !== 'reserve_pool' && predicate(c))
          .sort((a, b) => b.reputation - a.reputation)
          .slice(0, count);

      const cwcPool: Club[] = [];
      const cwcUsed = new Set<string>();
      const addBatch = (arr: Club[]) => {
        arr.forEach((c) => {
          if (!cwcUsed.has(c.id) && cwcPool.length < 32) {
            cwcUsed.add(c.id);
            cwcPool.push(c);
          }
        });
      };

      const uefaSet = new Set(['eng', 'esp', 'ita', 'ger', 'fra', 'por', 'eur']);
      addBatch(pickTop((c) => uefaSet.has(c.countryId), 12, cwcUsed));
      addBatch(pickTop((c) => CONMEBOL_COUNTRIES.has(c.countryId), 6, cwcUsed));
      addBatch(
        pickTop(
          (c) =>
            c.countryId === 'ksa' ||
            ['ura_jpn', 'kobe_jpn', 'mar_jpn', 'uls_kor', 'ain_uae', 'als_qat'].includes(c.id),
          5,
          cwcUsed
        )
      );
      addBatch(
        pickTop(
          (c) =>
            c.countryId === 'usa' ||
            ['ame_mex', 'mty_mex', 'tig_mex', 'cruz_mex', 'pach_mex', 'chiv_mex', 'tol_mex', 'leon_mex'].includes(
              c.id
            ),
          5,
          cwcUsed
        )
      );
      addBatch(
        pickTop(
          (c) => ['alah_egy', 'wyd_mar', 'esp_tun', 'mam_rsa', 'zam_egy'].includes(c.id),
          3,
          cwcUsed
        )
      );
      addBatch(pickTop((c) => c.id === 'auk_nzl', 1, cwcUsed));
      if (cwcPool.length < 32) addBatch(pickTop(() => true, 32 - cwcPool.length, cwcUsed));
      focusClubs.forEach((fc) => {
        if (fc.divisionId !== 'reserve_pool' && !cwcUsed.has(fc.id) && cwcPool.length === 32) {
          cwcPool[cwcPool.length - 1] = fc;
          cwcUsed.add(fc.id);
        }
      });

      if (cwcPool.length === 32) {
        const cwcStart = anchors.mundial;
        const cwcGroups = ['Grupo A', 'Grupo B', 'Grupo C', 'Grupo D', 'Grupo E', 'Grupo F', 'Grupo G', 'Grupo H'];
        const cwcRows: LeagueStandingRow[] = [];
        cwcGroups.forEach((groupName, gIdx) => {
          const grpClubs = [
            cwcPool[gIdx],
            cwcPool[15 - gIdx],
            cwcPool[16 + gIdx],
            cwcPool[31 - gIdx],
          ];
          grpClubs.forEach((c) => cwcRows.push(makeEmptyStandingRow(c.id, 'mundial', groupName)));
          const pairings = buildRoundRobinPairings(
            grpClubs.map((c) => c.id),
            false
          );
          pairings.forEach((p, idx) => {
            cupFixtures.push({
              id: `fix_cwc_${groupName}_r${p.round}_${idx}`,
              competitionId: 'mundial',
              competitionName: `Mundial de Clubes ${yr} · ${groupName}`,
              competitionKind: 'league',
              groupName,
              round: p.round,
              roundLabel: `${groupName} · Rodada ${p.round}`,
              date: addDaysISO(cwcStart, (p.round - 1) * 4),
              homeClubId: p.homeId,
              awayClubId: p.awayId,
              played: false,
            });
          });
        });
        cupStandings['mundial'] = cwcRows;
      }
    }
  } else {
    // TRACK 'euro_saudi'
    const euroDisplayLabel = `${anchors.euroStartYr}/${String(anchors.euroEndYr).slice(-2)}`;
    const uefaTopIds = new Set(['eng', 'esp', 'ita', 'ger', 'fra', 'por', 'eur']);
    const allUefaTop = clubs
      .filter((c) => uefaTopIds.has(c.countryId) && c.divisionId.endsWith('_1'))
      .sort((a, b) => b.reputation - a.reputation);

    const selectUefaByQuotas = (
      quotas: [string, number][],
      targetTotal: number,
      excluded: Set<string>,
      allowFocusIfTopDiv: boolean
    ): Club[] => {
      const picked: Club[] = [];
      const pickedIds = new Set<string>();
      const byCountry = new Map<string, Club[]>();

      quotas.forEach(([cid, count]) => {
        const list = allUefaTop
          .filter((c) => c.countryId === cid && !excluded.has(c.id) && !pickedIds.has(c.id))
          .slice(0, count);
        list.forEach((c) => {
          pickedIds.add(c.id);
          picked.push(c);
        });
        byCountry.set(cid, list);
      });

      if (allowFocusIfTopDiv) {
        focusClubs.forEach((fc) => {
          if (
            uefaTopIds.has(fc.countryId) &&
            fc.divisionId.endsWith('_1') &&
            !excluded.has(fc.id) &&
            !pickedIds.has(fc.id)
          ) {
            const list = byCountry.get(fc.countryId);
            if (list && list.length > 0 && fc.reputation >= 78) {
              const removed = list[list.length - 1];
              const idx = picked.findIndex((x) => x.id === removed.id);
              if (idx >= 0) picked[idx] = fc;
              list[list.length - 1] = fc;
              pickedIds.delete(removed.id);
              pickedIds.add(fc.id);
            }
          }
        });
      }

      if (picked.length < targetTotal) {
        for (const c of allUefaTop) {
          if (picked.length >= targetTotal) break;
          if (!excluded.has(c.id) && !pickedIds.has(c.id)) {
            picked.push(c);
            pickedIds.add(c.id);
          }
        }
      }

      return picked.slice(0, targetTotal);
    };

    // UEFA CHAMPIONS LEAGUE (36 clubes · Set->Jan)
    const uclQuotas: [string, number][] = [
      ['eng', 5], ['esp', 5], ['ita', 4], ['ger', 4], ['fra', 4], ['por', 2], ['eur', 12],
    ];
    const uclPool = selectUefaByQuotas(uclQuotas, 36, new Set<string>(), true);
    const uclSet = new Set(uclPool.map((c) => c.id));
    if (uclPool.length >= 24) {
      cupStandings['champions'] = uclPool.map((c) => makeEmptyStandingRow(c.id, 'champions'));
      const pairings = buildSwissLeaguePhasePairings(uclPool, 8);
      pairings.forEach((p, idx) => {
        cupFixtures.push({
          id: `fix_ucl_r${p.round}_${idx}`,
          competitionId: 'champions',
          competitionName: `UEFA Champions League ${euroDisplayLabel}`,
          competitionKind: 'league',
          round: p.round,
          roundLabel: `Fase de Liga · Rodada ${p.round}/8`,
          date: getUefaLeaguePhaseDate(
            'champions',
            p.round,
            anchors.euroStartYr,
            anchors.euroEndYr,
            anchors.isSpringSprintForEuro,
            anchors.minD
          ),
          homeClubId: p.homeId,
          awayClubId: p.awayId,
          played: false,
        });
      });
    }

    // UEFA EUROPA LEAGUE (36 clubes · Set->Jan)
    const uelQuotas: [string, number][] = [
      ['eng', 2], ['esp', 2], ['ita', 2], ['ger', 2], ['fra', 2], ['por', 2], ['eur', 8],
    ];
    const uelPool = selectUefaByQuotas(uelQuotas, 36, uclSet, true);
    const uelSet = new Set(uelPool.map((c) => c.id));
    if (uelPool.length >= 24) {
      cupStandings['europa_league'] = uelPool.map((c) => makeEmptyStandingRow(c.id, 'europa_league'));
      const pairings = buildSwissLeaguePhasePairings(uelPool, 8);
      pairings.forEach((p, idx) => {
        cupFixtures.push({
          id: `fix_uel_r${p.round}_${idx}`,
          competitionId: 'europa_league',
          competitionName: `UEFA Europa League ${euroDisplayLabel}`,
          competitionKind: 'league',
          round: p.round,
          roundLabel: `Fase de Liga · Rodada ${p.round}/8`,
          date: getUefaLeaguePhaseDate(
            'europa_league',
            p.round,
            anchors.euroStartYr,
            anchors.euroEndYr,
            anchors.isSpringSprintForEuro,
            anchors.minD
          ),
          homeClubId: p.homeId,
          awayClubId: p.awayId,
          played: false,
        });
      });
    }

    // UEFA CONFERENCE LEAGUE (36 clubes · Set->Dez)
    const uelPlusUcl = new Set([...uclSet, ...uelSet]);
    const ueclQuotas: [string, number][] = [
      ['eng', 1], ['esp', 1], ['ita', 1], ['ger', 1], ['fra', 1], ['por', 1],
    ];
    const ueclPool = selectUefaByQuotas(ueclQuotas, 36, uelPlusUcl, true);
    if (ueclPool.length >= 24) {
      cupStandings['conference_league'] = ueclPool.map((c) =>
        makeEmptyStandingRow(c.id, 'conference_league')
      );
      const pairings = buildSwissLeaguePhasePairings(ueclPool, 6);
      pairings.forEach((p, idx) => {
        cupFixtures.push({
          id: `fix_uecl_r${p.round}_${idx}`,
          competitionId: 'conference_league',
          competitionName: `UEFA Conference League ${euroDisplayLabel}`,
          competitionKind: 'league',
          round: p.round,
          roundLabel: `Fase de Liga · Rodada ${p.round}/6`,
          date: getUefaLeaguePhaseDate(
            'conference_league',
            p.round,
            anchors.euroStartYr,
            anchors.euroEndYr,
            anchors.isSpringSprintForEuro,
            anchors.minD
          ),
          homeClubId: p.homeId,
          awayClubId: p.awayId,
          played: false,
        });
      });
    }

    // SUPERCOPA DA UEFA (Ago)
    if (!anchors.isSpringSprintForEuro && clubsById.has('psg') && clubsById.has('tot')) {
      const homeSc = uclPool[0]?.id || 'psg';
      const awaySc = uelPool[0]?.id || 'tot';
      cupFixtures.push(
        ...buildSingleLegTieFixtures([[homeSc, awaySc]], {
          idPrefix: 'fix_uefa_supercup',
          competitionId: 'uefa_supercup',
          competitionName: `Supercopa da UEFA ${euroDisplayLabel}`,
          round: 1,
          roundLabel: 'Final · Supercopa da UEFA',
          date: anchors.uefaSupercup,
        })
      );
    }

    // COPAS NACIONAIS EUROPA + ARÁBIA SAUDITA (Out -> Mai)
    NATIONAL_CUPS_CONFIG.filter((cup) => isEuroSaudiCountry(cup.countryId)).forEach((cup, cupIdx) => {
      const pool = clubs
        .filter((c) => c.countryId === cup.countryId && c.divisionId !== 'reserve_pool')
        .sort((a, b) => b.reputation - a.reputation)
        .slice(0, cup.size);
      focusClubs.forEach((fc) => {
        if (
          fc.countryId === cup.countryId &&
          fc.divisionId !== 'reserve_pool' &&
          !pool.some((c) => c.id === fc.id) &&
          pool.length === cup.size
        ) {
          pool[pool.length - 1] = fc;
        }
      });
      const targetSize = pool.length >= 16 ? 16 : pool.length >= 8 ? 8 : 0;
      if (targetSize === 0) return;
      const trimmed = pool.slice(0, targetSize);
      const pairs: [string, string][] = [];
      for (let i = 0; i < targetSize / 2; i++) {
        pairs.push([trimmed[targetSize - 1 - i].id, trimmed[i].id]);
      }
      const roundLabel =
        targetSize === 16 ? 'Oitavas de Final · Jogo Único' : 'Quartas de Final · Jogo Único';
      cupFixtures.push(
        ...buildSingleLegTieFixtures(pairs, {
          idPrefix: `fix_${cup.id}_r1`,
          competitionId: cup.id,
          competitionName: cup.name,
          round: 1,
          roundLabel,
          date: addDaysISO(anchors.euroCups, cupIdx % 4),
        })
      );
      nationalCupsStage[cup.id] = 1;
    });
  }

  return {
    fixtures,
    standings,
    cupFixtures,
    cupStandings,
    copaBrasilEntrants,
    nationalCupsStage,
    copaBrasilStageVal,
    libertadoresStageVal,
    sulAmericanaStageVal,
  };
}

export function buildContinentalAndCupFixtures2026(
  clubs: Club[],
  focusClubId: string | string[] | null,
  startDate = '2027-01-10'
): {
  fixtures: MatchFixture[];
  standings: Record<string, LeagueStandingRow[]>;
  copaBrasilEntrants?: { f1: string[]; f2: string[]; f3: string[]; f5: string[] };
  nationalCupsStage: Record<string, number>;
} {
  const am = buildTrackData('americas_world', clubs, focusClubId, startDate);
  const eu = buildTrackData('euro_saudi', clubs, focusClubId, startDate);
  return {
    fixtures: [...am.cupFixtures, ...eu.cupFixtures],
    standings: { ...am.cupStandings, ...eu.cupStandings },
    copaBrasilEntrants: am.copaBrasilEntrants,
    nationalCupsStage: { ...am.nationalCupsStage, ...eu.nationalCupsStage },
  };
}

export function createInitialSeasonState(
  clubs: Club[],
  focusClubId: string | string[] | null,
  startDate = '2027-01-10'
): SeasonState {
  const anchors = getSeasonAnchorDates(startDate);
  const am = buildTrackData('americas_world', clubs, focusClubId, startDate);
  const eu = buildTrackData('euro_saudi', clubs, focusClubId, startDate);

  const fixtures = [...am.fixtures, ...am.cupFixtures, ...eu.fixtures, ...eu.cupFixtures].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const standings: Record<string, LeagueStandingRow[]> = {
    ...am.standings,
    ...am.cupStandings,
    ...eu.standings,
    ...eu.cupStandings,
  };

  return {
    seasonYear: anchors.yr,
    americasYear: anchors.yr,
    euroYear: anchors.euroStartYr,
    euroEndYear: anchors.euroEndYr,
    lastAgedYear: anchors.yr,
    lastSeasonChampions: {},
    fixtures,
    standings,
    playerStats: {},
    competitionPlayerStats: {},
    transfers: [],
    incomingOffers: [],
    transferListedIds: [],
    serieCPhase2Generated: false,
    serieCFinalGenerated: false,
    serieDKnockoutRound: 0,
    copaBrasilStage: am.copaBrasilStageVal,
    copaBrasilEntrants: am.copaBrasilEntrants,
    copaNordesteStage: standings['copa_nordeste'] ? 1 : 0,
    copaVerdeStage: standings['copa_verde'] ? 1 : 0,
    copaSulSudesteStage: standings['copa_sul_sudeste'] ? 1 : 0,
    preLibertadoresStage: fixtures.some((f) => f.competitionId === 'pre_libertadores') ? 1 : 0,
    libertadoresStage: am.libertadoresStageVal,
    sulAmericanaStage: am.sulAmericanaStageVal,
    championsStage: standings['champions'] ? 1 : 0,
    europaLeagueStage: standings['europa_league'] ? 1 : 0,
    conferenceLeagueStage: standings['conference_league'] ? 1 : 0,
    recopaStage: fixtures.some((f) => f.competitionId === 'recopa_sulamericana') ? 1 : 0,
    supercopaBrasilStage: fixtures.some((f) => f.competitionId === 'supercopa_brasil') ? 1 : 0,
    uefaSuperCupStage: fixtures.some((f) => f.competitionId === 'uefa_supercup') ? 1 : 0,
    paulistaA1Stage: standings['est_sp_a1'] ? 1 : 0,
    paulistaA2Stage: standings['est_sp_a2'] ? 1 : 0,
    estaduaisStage: standings['est_sp_a1'] || standings['est_rj'] ? 1 : 0,
    nationalCupsStage: { ...am.nationalCupsStage, ...eu.nationalCupsStage },
    intercontinentalStage: 0,
    mundialStage: standings['mundial'] ? 1 : 0,
    copaBrasilViceClubId: null,
    rejectedBidsByPlayerId: {},
    championRecords: [],
    careerChampionHistory: [],
  };
}

export function ensureSeasonState(save: CareerSave): SeasonState {
  if (save.seasonState && save.seasonState.fixtures && save.seasonState.standings) {
    return save.seasonState;
  }
  return createInitialSeasonState(save.clubs, save.currentClubId, save.currentDate);
}

const PT_COLLATOR = new Intl.Collator('pt-BR');

export function sortStandingsRows(rows: LeagueStandingRow[], clubsMap: Map<string, Club>): LeagueStandingRow[] {
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    const sgA = a.goalsFor - a.goalsAgainst;
    const sgB = b.goalsFor - b.goalsAgainst;
    if (sgB !== sgA) return sgB - sgA;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    const nameA = clubsMap.get(a.clubId)?.name || '';
    const nameB = clubsMap.get(b.clubId)?.name || '';
    return PT_COLLATOR.compare(nameA, nameB);
  });
}

export function getNextMatchForClub(
  seasonState: SeasonState,
  clubId: string | null
): MatchFixture | null {
  if (!clubId) return null;
  let earliest: MatchFixture | null = null;
  const list = seasonState.fixtures;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (!f.played && (f.homeClubId === clubId || f.awayClubId === clubId)) {
      if (!earliest || f.date < earliest.date) {
        earliest = f;
      }
    }
  }
  return earliest;
}

export function getNextUnplayedDate(
  seasonState: SeasonState,
  clubId: string | null,
  fallbackDate: string
): string {
  const clubMatch = getNextMatchForClub(seasonState, clubId);
  if (clubMatch) return clubMatch.date;
  let earliestDate: string | null = null;
  const list = seasonState.fixtures;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (!f.played && (!earliestDate || f.date < earliestDate)) {
      earliestDate = f.date;
    }
  }
  return earliestDate || addDaysISO(fallbackDate, 7);
}

export function rolloverTrackSeason(
  save: CareerSave,
  track: 'americas_world' | 'euro_saudi',
  options?: { advanceDateToStart?: boolean; silent?: boolean }
): CareerSave {
  const prevState = ensureSeasonState(save);
  const clubsMap = new Map(save.clubs.map((c) => [c.id, c]));

  const swaps = new Map<string, string>();
  const groupSwaps = new Map<string, string | undefined>();
  const applyPromoRelegation = (upperDivId: string, lowerDivId: string, count: number) => {
    if (count <= 0) return;
    const upRows = sortStandingsRows(prevState.standings[upperDivId] || [], clubsMap);
    const lowRows = sortStandingsRows(prevState.standings[lowerDivId] || [], clubsMap);
    const actualCount = Math.min(count, Math.floor(Math.min(upRows.length, lowRows.length) / 2));
    if (actualCount <= 0) return;
    for (let i = 0; i < actualCount; i++) {
      swaps.set(upRows[upRows.length - 1 - i].clubId, lowerDivId);
      swaps.set(lowRows[i].clubId, upperDivId);
    }
  };

  if (track === 'americas_world') {
    applyPromoRelegation('bra_a', 'bra_b', 4);
    const qB = sortStandingsRows(prevState.standings['bra_c_qB'] || [], clubsMap);
    const qC = sortStandingsRows(prevState.standings['bra_c_qC'] || [], clubsMap);
    const braBRows = sortStandingsRows(prevState.standings['bra_b'] || [], clubsMap);
    if (qB.length >= 2 && qC.length >= 2 && braBRows.length >= 20) {
      const cPromoted = [qB[0].clubId, qB[1].clubId, qC[0].clubId, qC[1].clubId];
      cPromoted.forEach((id) => swaps.set(id, 'bra_b'));
      for (let i = 0; i < 4; i++) {
        swaps.set(braBRows[braBRows.length - 1 - i].clubId, 'bra_c');
      }
    } else {
      applyPromoRelegation('bra_b', 'bra_c', 4);
    }

    const braCRows = sortStandingsRows(prevState.standings['bra_c'] || [], clubsMap);
    const cRelegatedIds: string[] = [];
    for (let i = braCRows.length - 1; i >= 0 && cRelegatedIds.length < 4; i--) {
      const cid = braCRows[i].clubId;
      if (!swaps.has(cid)) cRelegatedIds.push(cid);
    }
    const dPromotedIds: string[] = [];
    const dSemiFixtures = prevState.fixtures.filter(
      (f) => f.competitionId === 'bra_d_ko' && f.id.startsWith('fix_bra_d_sf')
    );
    if (dSemiFixtures.length > 0) {
      const semiSet = new Set<string>();
      dSemiFixtures.forEach((f) => {
        semiSet.add(f.homeClubId);
        semiSet.add(f.awayClubId);
      });
      semiSet.forEach((id) => {
        if (dPromotedIds.length < 4 && !swaps.has(id)) dPromotedIds.push(id);
      });
    }
    if (dPromotedIds.length < 4) {
      const dRowsAll = sortStandingsRows(prevState.standings['bra_d'] || [], clubsMap);
      for (let i = 0; i < dRowsAll.length && dPromotedIds.length < 4; i++) {
        const id = dRowsAll[i].clubId;
        if (!dPromotedIds.includes(id) && !swaps.has(id)) dPromotedIds.push(id);
      }
    }
    if (cRelegatedIds.length === 4 && dPromotedIds.length === 4) {
      const vacatedGroups = dPromotedIds.map(
        (id, idx) => clubsMap.get(id)?.groupName || `Grupo A${idx + 1}`
      );
      dPromotedIds.forEach((id) => {
        swaps.set(id, 'bra_c');
        groupSwaps.set(id, undefined);
      });
      cRelegatedIds.forEach((id, idx) => {
        swaps.set(id, 'bra_d');
        groupSwaps.set(id, vacatedGroups[idx] || `Grupo A${idx + 1}`);
      });
    }

    getPlayableCountries()
      .filter((country) => country.id !== 'bra' && !isEuroSaudiCountry(country.id))
      .forEach((country) => {
        const divs = getDivisionsByCountry(country.id);
        for (let i = 0; i < divs.length - 1; i++) {
          const upper = divs[i];
          const lower = divs[i + 1];
          const spots = upper.relegationSpots || lower.promotionSpots || 2;
          applyPromoRelegation(upper.id, lower.id, spots);
        }
      });
  } else {
    getPlayableCountries()
      .filter((country) => isEuroSaudiCountry(country.id))
      .forEach((country) => {
        const divs = getDivisionsByCountry(country.id);
        for (let i = 0; i < divs.length - 1; i++) {
          const upper = divs[i];
          const lower = divs[i + 1];
          const spots = upper.relegationSpots || lower.promotionSpots || 2;
          applyPromoRelegation(upper.id, lower.id, spots);
        }
      });
  }

  const nextClubs = save.clubs.map((c) => {
    const nextDiv = swaps.get(c.id) || c.divisionId;
    const hasGroupSwap = groupSwaps.has(c.id);
    return {
      ...c,
      divisionId: nextDiv,
      groupName: hasGroupSwap ? groupSwaps.get(c.id) : c.groupName,
      boardConfidence: Math.max(55, Math.min(95, c.boardConfidence || 75)),
    };
  });

  const prevAmericasYr = prevState.americasYear || prevState.seasonYear || Number(save.currentDate.slice(0, 4)) || 2027;
  const prevEuroEndYr = prevState.euroEndYear || prevState.seasonYear || 2027;

  const newAmericasYr = track === 'americas_world' ? prevAmericasYr + 1 : prevAmericasYr;
  const newEuroStartYr = track === 'euro_saudi' ? prevEuroEndYr : prevState.euroYear || 2026;
  const newEuroEndYr = track === 'euro_saudi' ? prevEuroEndYr + 1 : prevEuroEndYr;

  const targetTrackStartDate =
    track === 'americas_world' ? `${newAmericasYr}-01-10` : `${newEuroStartYr}-07-15`;
  const effectiveTrackBuildDate = options?.advanceDateToStart
    ? targetTrackStartDate
    : save.currentDate >= `${newAmericasYr}-01-01` && track === 'americas_world'
      ? clampMinDate(targetTrackStartDate, save.currentDate)
      : track === 'euro_saudi'
        ? clampMinDate(`${newEuroStartYr}-06-25`, save.currentDate)
        : targetTrackStartDate;

  const newDate = options?.advanceDateToStart ? targetTrackStartDate : save.currentDate;
  const agingRefYear = track === 'americas_world' ? newAmericasYr : newEuroEndYr;
  const shouldAgePlayers = (prevState.lastAgedYear || 0) < agingRefYear;

  const newlyRetired: RetiredPlayerRecord[] = [];
  const retiredIds = new Set<string>();
  const retiredNamesSummary: string[] = [];
  const nextClubsMap = new Map(nextClubs.map((c) => [c.id, c]));

  const nextPlayersRaw: Player[] = [];
  save.players.forEach((p, idx) => {
    const pBelongsToTrack = track === 'euro_saudi'
      ? Boolean(p.clubId && isEuroSaudiCountry(clubsMap.get(p.clubId)?.countryId))
      : Boolean(!p.clubId || !isEuroSaudiCountry(clubsMap.get(p.clubId)?.countryId));

    const newAge = shouldAgePlayers ? p.age + 1 : p.age;
    const mustRetire =
      newAge > 50 ||
      (pBelongsToTrack &&
        shouldAgePlayers &&
        (newAge >= 50 || (p.age >= 35 && p.retirementIntent === 'aposenta_fim_temporada')));

    if (mustRetire) {
      retiredIds.add(p.id);
      const clubObj = p.clubId ? nextClubsMap.get(p.clubId) : undefined;
      newlyRetired.push({
        id: p.id,
        name: p.name,
        age: Math.min(50, newAge),
        nationality: p.nationality,
        lastClubId: p.clubId,
        lastClubName: clubObj?.name || 'Sem Clube',
        primaryPosition: p.primaryPosition,
        overall: p.overall,
        year: agingRefYear,
      });
      if (p.clubId === save.currentClubId || p.overall >= 79) {
        retiredNamesSummary.push(`${p.name} (${Math.min(50, newAge)}a, ${clubObj?.shortName || 'Livre'})`);
      }
      return;
    }

    let newOvr = p.overall;
    if (shouldAgePlayers) {
      if (newAge <= 23 && newOvr < p.potential) {
        newOvr = Math.min(p.potential, newOvr + (idx % 2 === 0 ? 1 : 2));
      } else if (newAge >= 34 && newOvr > 58) {
        newOvr = newOvr - 1;
      }
    }
    const contractCheckYr = track === 'americas_world' ? newAmericasYr : newEuroEndYr;
    const newEndYear =
      pBelongsToTrack && p.contractEndYear < contractCheckYr && p.clubId !== save.currentClubId
        ? contractCheckYr + 1 + (idx % 3)
        : p.contractEndYear;

    const updatedPlayerForIntent: Player = {
      ...p,
      age: newAge,
      overall: newOvr,
    };
    const nextRetirementIntent =
      newAge >= 35
        ? shouldAgePlayers || !p.retirementIntent
          ? evaluateRetirementDecisionForAge(updatedPlayerForIntent)
          : p.retirementIntent
        : 'ativo';

    nextPlayersRaw.push({
      ...p,
      age: newAge,
      overall: newOvr,
      fitness: pBelongsToTrack ? 100 : p.fitness,
      injuryDaysLeft: pBelongsToTrack ? 0 : p.injuryDaysLeft,
      suspendedMatches: pBelongsToTrack ? 0 : p.suspendedMatches,
      accumulatedFatigue: pBelongsToTrack ? 0 : p.accumulatedFatigue ?? 0,
      fatigueRestMatches: pBelongsToTrack ? 0 : p.fatigueRestMatches ?? 0,
      yellowCardsByComp: pBelongsToTrack ? {} : p.yellowCardsByComp,
      suspendedByComp: pBelongsToTrack ? {} : p.suspendedByComp,
      retirementIntent: nextRetirementIntent,
      contractEndYear: newEndYear,
    });
  });

  // Garante reposição mínima da base para manter todo elenco ativo com pelo menos 25 atletas
  let nextPlayers = nextPlayersRaw;
  {
    const clubSquadStats = new Map<string, { count: number; gks: number }>();
    nextPlayers.forEach((p) => {
      if (!p.clubId) return;
      const cur = clubSquadStats.get(p.clubId) || { count: 0, gks: 0 };
      cur.count += 1;
      if (p.primaryPosition === 'GOL') cur.gks += 1;
      clubSquadStats.set(p.clubId, cur);
    });
    const addedReplacements: Player[] = [];
    let seq = 1;
    nextClubs.forEach((c) => {
      if (c.divisionId === 'reserve_pool') return;
      const st = clubSquadStats.get(c.id) || { count: 0, gks: 0 };
      let gks = st.gks;
      let total = st.count;
      if (gks === 0) {
        addedReplacements.push(createRetirementReplacementPlayer(c, 'GOL', agingRefYear, seq++));
        gks += 1;
        total += 1;
      }
      const neededPositions: Array<'ZAG' | 'MC' | 'ATA' | 'LD' | 'VOL' | 'PE'> = [
        'ZAG', 'MC', 'ATA', 'LD', 'VOL', 'PE',
      ];
      while (total < 25) {
        const pos = neededPositions[seq % neededPositions.length];
        addedReplacements.push(createRetirementReplacementPlayer(c, pos, agingRefYear, seq++));
        total += 1;
      }
    });
    if (addedReplacements.length > 0) {
      nextPlayers = [...nextPlayers, ...addedReplacements];
    }
  }

  const focusIds: string[] = [];
  if (save.currentClubId) focusIds.push(save.currentClubId);
  (save.humanCoaches || []).forEach((h) => {
    if (h.currentClubId && !focusIds.includes(h.currentClubId)) focusIds.push(h.currentClubId);
  });

  const builtTrack = buildTrackData(track, nextClubs, focusIds, effectiveTrackBuildDate);

  // Preserve the OTHER track's fixtures, standings, competitionPlayerStats & championRecords
  const belongsToThisTrackComp = (compId: string) =>
    track === 'euro_saudi'
      ? isEuroSaudiCompetition(compId)
      : !isEuroSaudiCompetition(compId);

  const preservedFixtures = prevState.fixtures.filter((f) => !belongsToThisTrackComp(f.competitionId));
  const preservedStandings: Record<string, LeagueStandingRow[]> = {};
  Object.entries(prevState.standings).forEach(([k, v]) => {
    if (!belongsToThisTrackComp(k)) preservedStandings[k] = v;
  });

  const preservedCompStats: Record<string, Record<string, import('../types/game').PlayerSeasonStats>> = {};
  Object.entries(prevState.competitionPlayerStats || {}).forEach(([k, v]) => {
    if (!belongsToThisTrackComp(k)) preservedCompStats[k] = v;
  });

  // Snapshot outgoing international champions for Intercontinental cross-hemisphere matching
  const prevChampions = prevState.championRecords || [];
  const nextLastChamps = { ...(prevState.lastSeasonChampions || {}) };
  const findChamp = (cid: string) => prevChampions.find((r) => r.competitionId === cid)?.clubId;
  if (findChamp('champions')) nextLastChamps.ucl = findChamp('champions');
  if (findChamp('europa_league')) nextLastChamps.uel = findChamp('europa_league');
  if (findChamp('ksa_1')) nextLastChamps.ksa_1 = findChamp('ksa_1');
  if (findChamp('libertadores')) nextLastChamps.libertadores = findChamp('libertadores');
  if (findChamp('usa_1')) nextLastChamps.usa_1 = findChamp('usa_1');

  const preservedChamps = prevChampions.filter((r) => !belongsToThisTrackComp(r.competitionId));

  const nextNationalCupsStage = { ...(prevState.nationalCupsStage || {}) };
  Object.entries(builtTrack.nationalCupsStage).forEach(([k, v]) => {
    nextNationalCupsStage[k] = v;
  });

  const mergedFixtures = [...preservedFixtures, ...builtTrack.fixtures, ...builtTrack.cupFixtures].sort(
    (a, b) => a.date.localeCompare(b.date)
  );
  const mergedStandings: Record<string, LeagueStandingRow[]> = {
    ...preservedStandings,
    ...builtTrack.standings,
    ...builtTrack.cupStandings,
  };

  let nextYouth = prevState.youthAcademy;
  if (shouldAgePlayers && prevState.youthAcademy) {
    const agedYouth: typeof prevState.youthAcademy = {};
    Object.entries(prevState.youthAcademy).forEach(([cid, list]) => {
      agedYouth[cid] = list
        .map((y) => ({
          ...y,
          age: y.age + 1,
          development: Math.min(100, y.development + 20),
          overall: Math.min(y.potential, y.overall + 2),
        }))
        .filter((y) => y.age <= 20);
    });
    nextYouth = agedYouth;
  }

  // Renova contratos de patrocínio para os clubes do hemisfério que iniciou nova temporada
  const nextActiveSponsors: Record<string, SponsorshipContract> = {};
  if (prevState.activeSponsors) {
    Object.entries(prevState.activeSponsors).forEach(([cid, contract]) => {
      const cCountry = nextClubsMap.get(cid)?.countryId;
      const clubInTrack =
        track === 'euro_saudi' ? isEuroSaudiCountry(cCountry) : !isEuroSaudiCountry(cCountry);
      if (!clubInTrack) {
        nextActiveSponsors[cid] = contract;
      }
    });
  }

  const nextSeasonState: SeasonState = {
    ...prevState,
    seasonYear: track === 'americas_world' ? newAmericasYr : prevState.seasonYear,
    americasYear: newAmericasYr,
    euroYear: newEuroStartYr,
    euroEndYear: newEuroEndYr,
    lastAgedYear: shouldAgePlayers ? agingRefYear : prevState.lastAgedYear,
    lastSeasonChampions: nextLastChamps,
    fixtures: mergedFixtures,
    standings: mergedStandings,
    playerStats: options?.advanceDateToStart ? {} : prevState.playerStats,
    competitionPlayerStats: preservedCompStats,
    nationalCupsStage: nextNationalCupsStage,
    championRecords: preservedChamps,
    careerChampionHistory: prevState.careerChampionHistory || [],
    youthAcademy: nextYouth,
    activeSponsors: nextActiveSponsors,
    retiredPlayers: [...newlyRetired, ...(prevState.retiredPlayers || [])].slice(0, 120),
    ...(track === 'americas_world'
      ? {
          serieCPhase2Generated: false,
          serieCFinalGenerated: false,
          serieDKnockoutRound: 0,
          copaBrasilStage: builtTrack.copaBrasilStageVal,
          copaBrasilEntrants: builtTrack.copaBrasilEntrants,
          copaNordesteStage: mergedStandings['copa_nordeste'] ? 1 : 0,
          copaVerdeStage: mergedStandings['copa_verde'] ? 1 : 0,
          copaSulSudesteStage: mergedStandings['copa_sul_sudeste'] ? 1 : 0,
          preLibertadoresStage: mergedFixtures.some((f) => f.competitionId === 'pre_libertadores') ? 1 : 0,
          libertadoresStage: builtTrack.libertadoresStageVal,
          sulAmericanaStage: builtTrack.sulAmericanaStageVal,
          recopaStage: mergedFixtures.some((f) => f.competitionId === 'recopa_sulamericana') ? 1 : 0,
          supercopaBrasilStage: mergedFixtures.some((f) => f.competitionId === 'supercopa_brasil') ? 1 : 0,
          paulistaA1Stage: mergedStandings['est_sp_a1'] ? 1 : 0,
          paulistaA2Stage: mergedStandings['est_sp_a2'] ? 1 : 0,
          estaduaisStage: mergedStandings['est_sp_a1'] || mergedStandings['est_rj'] ? 1 : 0,
          intercontinentalStage: 0,
          mundialStage: mergedStandings['mundial'] ? 1 : 0,
          copaBrasilViceClubId: null,
        }
      : {
          championsStage: mergedStandings['champions'] ? 1 : 0,
          europaLeagueStage: mergedStandings['europa_league'] ? 1 : 0,
          conferenceLeagueStage: mergedStandings['conference_league'] ? 1 : 0,
          uefaSuperCupStage: mergedFixtures.some((f) => f.competitionId === 'uefa_supercup') ? 1 : 0,
        }),
  };

  // Remove jogadores aposentados das escalações humanas
  let nextTactics = save.tactics;
  if (retiredIds.size > 0 && save.currentClubId) {
    const cleanMain = {
      ...save.tactics,
      starters: save.tactics.starters.filter((s) => !retiredIds.has(s.playerId)),
      benchIds: save.tactics.benchIds.filter((id) => !retiredIds.has(id)),
    };
    nextTactics = sanitizeTacticsForMatch(
      cleanMain,
      nextPlayers.filter((p) => p.clubId === save.currentClubId)
    ).tactics;
  }

  const nextHumanCoaches = save.humanCoaches?.map((slot) => {
    if (!slot.currentClubId || retiredIds.size === 0) return slot;
    const cleaned = {
      ...slot.tactics,
      starters: slot.tactics.starters.filter((s) => !retiredIds.has(s.playerId)),
      benchIds: slot.tactics.benchIds.filter((id) => !retiredIds.has(id)),
    };
    return {
      ...slot,
      tactics: sanitizeTacticsForMatch(
        cleaned,
        nextPlayers.filter((p) => p.clubId === slot.currentClubId)
      ).tactics,
    };
  });

  const primaryClub = save.currentClubId
    ? nextClubs.find((c) => c.id === save.currentClubId)
    : null;
  const primaryInEuro = isEuroSaudiCountry(primaryClub?.countryId);
  const seasonLabel = primaryInEuro
    ? `${newEuroStartYr}/${String(newEuroEndYr).slice(-2)}`
    : String(newAmericasYr);

  const trackLabel =
    track === 'euro_saudi'
      ? `Temporada Europeia e Árabe ${newEuroStartYr}/${String(newEuroEndYr).slice(-2)}`
      : `Temporada Américas & Mundo ${newAmericasYr}`;

  const cwcMsg =
    track === 'americas_world' && isClubWorldCupYear(newAmericasYr)
      ? ` Ano de Mundial de Clubes FIFA (32 clubes em Junho)!`
      : '';

  const retiredNotice =
    retiredNamesSummary.length > 0
      ? ` Aposentadorias registradas: ${retiredNamesSummary.slice(0, 4).join(', ')}${
          retiredNamesSummary.length > 4 ? ` e +${retiredNamesSummary.length - 4}` : ''
        }.`
      : '';

  const addedNews = options?.silent
    ? save.news
    : [
        {
          id: `news_season_${track}_${newDate}_${Date.now()}`,
          date: newDate,
          category: 'Competição' as const,
          title: `${trackLabel} aberta oficialmente!`,
          summary: `Acessos, rebaixamentos e patrocínios da temporada renovados.${cwcMsg}${retiredNotice}`,
          read: false,
        },
        ...save.news,
      ].slice(0, 35);

  const rolledSave: CareerSave = {
    ...save,
    season: seasonLabel,
    currentDate: newDate,
    clubs: nextClubs,
    players: nextPlayers,
    tactics: nextTactics,
    humanCoaches: nextHumanCoaches,
    seasonState: nextSeasonState,
    news: addedNews,
    updatedAt: new Date().toISOString(),
  };

  return bootstrapSeasonAIControl(rolledSave, {
    track,
    includeOpeningMarketWave: true,
    silent: options?.silent,
  });
}

export function startNextSeason(save: CareerSave): CareerSave {
  const primaryClub = save.currentClubId
    ? save.clubs.find((c) => c.id === save.currentClubId)
    : null;
  const track: 'americas_world' | 'euro_saudi' = isEuroSaudiCountry(primaryClub?.countryId)
    ? 'euro_saudi'
    : 'americas_world';
  return rolloverTrackSeason(save, track, { advanceDateToStart: true });
}
