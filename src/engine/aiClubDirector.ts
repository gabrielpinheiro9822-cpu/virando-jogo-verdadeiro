import {
  CareerSave,
  Club,
  NewsItem,
  Player,
  PositionCode,
  SeasonState,
  SponsorshipContract,
} from '../types/game';
import {
  createRetirementReplacementPlayer,
  createSponsorshipContract,
  generateSponsorOffersForClub,
} from '../utils/financeAndTraining';
import { getHumanCoaches } from '../utils/multiCoach';
import {
  allocShirtNumberFromSet,
  runWeeklyMarketAndTransferRequests,
} from '../utils/transferEngine';

const EURO_SAUDI_COUNTRY_IDS = new Set([
  'eng',
  'esp',
  'ita',
  'ger',
  'fra',
  'por',
  'eur',
  'ksa',
]);

function isEuroSaudiId(countryId?: string | null): boolean {
  return Boolean(countryId && EURO_SAUDI_COUNTRY_IDS.has(countryId));
}

function stableStringHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getTrackSeasonLabel(club: Club, seasonState: SeasonState, fallbackDate: string): string {
  const amYr =
    seasonState.americasYear ||
    seasonState.seasonYear ||
    Number(fallbackDate.slice(0, 4)) ||
    2027;
  const euStart = seasonState.euroYear || amYr - 1;
  const euEnd = seasonState.euroEndYear || euStart + 1;
  if (isEuroSaudiId(club.countryId)) {
    return `${euStart}/${String(euEnd).slice(-2)}`;
  }
  return String(amYr);
}

function getTrackRefYear(club: Club, seasonState: SeasonState, fallbackDate: string): number {
  const amYr =
    seasonState.americasYear ||
    seasonState.seasonYear ||
    Number(fallbackDate.slice(0, 4)) ||
    2027;
  if (isEuroSaudiId(club.countryId)) {
    return seasonState.euroEndYear || amYr;
  }
  return amYr;
}

function buildHumanClubSet(save: CareerSave): Set<string> {
  const set = new Set<string>();
  if (save.currentClubId) set.add(save.currentClubId);
  getHumanCoaches(save).forEach((slot) => {
    if (slot.currentClubId) set.add(slot.currentClubId);
  });
  return set;
}

const OUTFIELD_FILL_POSITIONS: PositionCode[] = [
  'ZAG',
  'MC',
  'ATA',
  'LD',
  'LE',
  'VOL',
  'PE',
  'PD',
  'MEI',
];

function ensureAISquadAndSponsors(params: {
  clubs: Club[];
  players: Player[];
  seasonState: SeasonState;
  currentDate: string;
  humanClubIds: Set<string>;
  track: 'americas_world' | 'euro_saudi' | 'all';
  minSquad: number;
  minGks: number;
  renewExpiringCore: boolean;
  isBootstrap: boolean;
  daysElapsed?: number;
  weeksCrossed?: number;
}): {
  clubs: Club[];
  players: Player[];
  seasonState: SeasonState;
  signedSponsorsCount: number;
} {
  const {
    clubs,
    players,
    seasonState,
    currentDate,
    humanClubIds,
    track,
    minSquad,
    minGks,
    renewExpiringCore,
    isBootstrap,
    daysElapsed = 0,
    weeksCrossed = 0,
  } = params;

  const clubsMap = new Map<string, Club>();
  for (let i = 0; i < clubs.length; i++) {
    clubsMap.set(clubs[i].id, clubs[i]);
  }

  // O(P) single-pass indexation
  const squadStatsByClub = new Map<
    string,
    { total: number; gks: number; overPct: number[]; maxOvrList: number[] }
  >();
  const usedNumbersByClub = new Map<string, Set<number>>();

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p.clubId) continue;
    let st = squadStatsByClub.get(p.clubId);
    if (!st) {
      st = { total: 0, gks: 0, overPct: [], maxOvrList: [] };
      squadStatsByClub.set(p.clubId, st);
    }
    st.total += 1;
    if (p.primaryPosition === 'GOL') st.gks += 1;
    st.maxOvrList.push(p.overall);

    if (p.shirtNumber) {
      let nums = usedNumbersByClub.get(p.clubId);
      if (!nums) {
        nums = new Set<number>();
        usedNumbersByClub.set(p.clubId, nums);
      }
      nums.add(p.shirtNumber);
    }
  }

  const coreCutoffByClub = new Map<string, number>();
  squadStatsByClub.forEach((st, cid) => {
    st.maxOvrList.sort((a, b) => b - a);
    coreCutoffByClub.set(cid, st.maxOvrList[Math.min(12, st.maxOvrList.length - 1)] ?? 66);
  });

  // Standing form lookup for AI board confidence calibration
  const formByClub = new Map<string, ('V' | 'E' | 'D')[]>();
  if (!isBootstrap && weeksCrossed > 0) {
    Object.values(seasonState.standings || {}).forEach((rows) => {
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (r.form && r.form.length > 0 && !formByClub.has(r.clubId)) {
          formByClub.set(r.clubId, r.form);
        }
      }
    });
  }

  // 1. Sponsors + Ticket Price + Board Confidence for active AI clubs
  const nextActiveSponsors: Record<string, SponsorshipContract> = {
    ...(seasonState.activeSponsors || {}),
  };
  let signedSponsorsCount = 0;
  let clubsModified = false;

  const nextClubs = clubs.map((club) => {
    if (club.divisionId === 'reserve_pool' || humanClubIds.has(club.id)) {
      return club;
    }
    const inTrack =
      track === 'all' ||
      (track === 'euro_saudi' ? isEuroSaudiId(club.countryId) : !isEuroSaudiId(club.countryId));

    let nextBudget = club.budget;
    let nextConfidence = club.boardConfidence;
    let nextTicket = club.ticketPrice;
    let changed = false;

    if (inTrack) {
      const seasonLabel = getTrackSeasonLabel(club, seasonState, currentDate);
      const existing = nextActiveSponsors[club.id];
      if (!existing || existing.seasonLabel !== seasonLabel) {
        const offers = generateSponsorOffersForClub(club, seasonLabel);
        if (offers.length > 0) {
          const pickIdx = stableStringHash(`${club.id}_${seasonLabel}`) % Math.min(3, offers.length);
          const chosen = offers[pickIdx] || offers[0];
          const contract = {
            ...createSponsorshipContract(club.id, chosen, seasonLabel, currentDate),
            id: `spon_${club.id}_${seasonLabel.replace(/\W/g, '')}`,
          };
          nextActiveSponsors[club.id] = contract;
          nextBudget = Math.round(nextBudget + chosen.signingBonus * 0.35);
          signedSponsorsCount += 1;
          changed = true;
        }
      }
    }

    if (!nextTicket || nextTicket <= 0) {
      nextTicket = Math.max(25, Math.round((club.reputation || 65) * 1.15));
      changed = true;
    }

    if (!isBootstrap && weeksCrossed > 0) {
      const recentForm = formByClub.get(club.id);
      if (recentForm && recentForm.length > 0) {
        const last = recentForm[recentForm.length - 1];
        const delta = last === 'V' ? 1 : last === 'D' ? -1 : 0;
        const adjusted = Math.max(38, Math.min(96, nextConfidence + delta));
        if (adjusted !== nextConfidence) {
          nextConfidence = adjusted;
          changed = true;
        }
      }
    }

    if (!changed) return club;
    clubsModified = true;
    return {
      ...club,
      budget: nextBudget,
      boardConfidence: nextConfidence,
      ticketPrice: nextTicket,
    };
  });

  // 2. AI Player conditioning, progression & core contract extensions (single O(P) pass)
  let playersModified = false;
  const nextPlayers = players.map((p, idx) => {
    if (!p.clubId || humanClubIds.has(p.clubId)) return p;
    const club = clubsMap.get(p.clubId);
    if (!club || club.divisionId === 'reserve_pool') return p;

    const refYr = getTrackRefYear(club, seasonState, currentDate);
    const coreCut = coreCutoffByClub.get(p.clubId) ?? club.reputation;

    let nextContract = p.contractEndYear;
    let nextSalary = p.weeklySalary;
    let nextMorale = p.morale;
    let nextXp = p.evolutionXp ?? 0;
    let nextOvr = p.overall;
    let pChanged = false;

    // Contract management: avoid unintentional AI core drain
    if (nextContract < refYr) {
      nextContract = refYr + 1 + (idx % 3);
      pChanged = true;
    } else if (
      renewExpiringCore &&
      nextContract <= refYr &&
      (p.overall >= coreCut || p.overall >= club.reputation - 4) &&
      p.morale >= 62 &&
      p.retirementIntent !== 'aposenta_fim_temporada'
    ) {
      const shouldRenewNow = isBootstrap ? idx % 2 === 0 : ((idx + weeksCrossed) % 5 === 0);
      if (shouldRenewNow) {
        nextContract = refYr + 2 + (idx % 2);
        nextSalary = Math.max(2000, Math.round((p.weeklySalary * 1.08) / 500) * 500);
        nextMorale = Math.min(92, p.morale + 5);
        pChanged = true;
      }
    }

    // Ongoing AI conditioning, morale stabilization & young player training progression
    if (!isBootstrap && daysElapsed > 0) {
      if (nextMorale < 72 && p.injuryDaysLeft === 0) {
        nextMorale = Math.min(76, nextMorale + Math.max(1, Math.round(daysElapsed * 0.6)));
        pChanged = true;
      }
      if (p.age <= 23 && p.overall < p.potential && p.injuryDaysLeft === 0) {
        const xpGain = Math.min(14, Math.max(1, Math.round(daysElapsed * 1.6)));
        nextXp += xpGain;
        if (nextXp >= 100) {
          nextXp -= 100;
          nextOvr = Math.min(p.potential, nextOvr + 1);
        }
        pChanged = true;
      }
    }

    if (!pChanged) return p;
    playersModified = true;
    return {
      ...p,
      contractEndYear: nextContract,
      weeklySalary: nextSalary,
      morale: nextMorale,
      evolutionXp: nextXp,
      overall: nextOvr,
    };
  });

  // 3. Squad depth protection (>= minGks GKs, >= minSquad players) for active AI clubs
  const addedPlayers: Player[] = [];
  let seq = 1;
  for (let i = 0; i < nextClubs.length; i++) {
    const club = nextClubs[i];
    if (club.divisionId === 'reserve_pool' || humanClubIds.has(club.id)) continue;

    const st = squadStatsByClub.get(club.id);
    let total = st?.total || 0;
    let gks = st?.gks || 0;
    if (gks >= minGks && total >= minSquad) continue;

    const refYr = getTrackRefYear(club, seasonState, currentDate);
    let usedNums = usedNumbersByClub.get(club.id);
    if (!usedNums) {
      usedNums = new Set<number>();
      usedNumbersByClub.set(club.id, usedNums);
    }

    while (gks < minGks) {
      const created = createRetirementReplacementPlayer(club, 'GOL', refYr, seq++);
      created.shirtNumber = allocShirtNumberFromSet(usedNums, 'GOL');
      addedPlayers.push(created);
      gks += 1;
      total += 1;
    }

    while (total < minSquad) {
      const pos = OUTFIELD_FILL_POSITIONS[seq % OUTFIELD_FILL_POSITIONS.length];
      const created = createRetirementReplacementPlayer(club, pos, refYr, seq++);
      created.shirtNumber = allocShirtNumberFromSet(usedNums, pos);
      addedPlayers.push(created);
      total += 1;
    }
  }

  const finalPlayers =
    addedPlayers.length > 0
      ? [...nextPlayers, ...addedPlayers]
      : playersModified
        ? nextPlayers
        : players;

  const nextSeasonState: SeasonState =
    signedSponsorsCount > 0
      ? {
          ...seasonState,
          activeSponsors: nextActiveSponsors,
        }
      : seasonState;

  return {
    clubs: clubsModified ? nextClubs : clubs,
    players: finalPlayers,
    seasonState: nextSeasonState,
    signedSponsorsCount,
  };
}

/**
 * Bootstraps full AI control right when a career starts or when a hemisphere season rolls over:
 * - Signs seasonal Master Sponsors for all active non-human clubs
 * - Ensures squad depth (>= 2 GKs, >= 22 players) and contract integrity
 * - Executes an opening transfer market wave so deals, listings, and rumors exist from Day 1
 */
export function bootstrapSeasonAIControl(
  save: CareerSave,
  options?: {
    track?: 'americas_world' | 'euro_saudi' | 'all';
    includeOpeningMarketWave?: boolean;
    silent?: boolean;
  }
): CareerSave {
  const baseSeason = save.seasonState;
  if (!baseSeason) return save;

  const track = options?.track || 'all';
  const humanClubIds = buildHumanClubSet(save);
  const humanStarterIds = new Set<string>();
  (save.tactics?.starters || []).forEach((s) => humanStarterIds.add(s.playerId));
  getHumanCoaches(save).forEach((slot) => {
    (slot.tactics?.starters || []).forEach((s) => humanStarterIds.add(s.playerId));
  });

  const ensured = ensureAISquadAndSponsors({
    clubs: save.clubs,
    players: save.players,
    seasonState: baseSeason,
    currentDate: save.currentDate,
    humanClubIds,
    track,
    minSquad: 22,
    minGks: 2,
    renewExpiringCore: true,
    isBootstrap: true,
  });

  let nextClubs = ensured.clubs;
  let nextPlayers = ensured.players;
  let nextSeasonState = ensured.seasonState;
  let addedNews: NewsItem[] = [];

  if (options?.includeOpeningMarketWave !== false) {
    const marketResult = runWeeklyMarketAndTransferRequests({
      clubs: nextClubs,
      players: nextPlayers,
      seasonState: nextSeasonState,
      targetDate: save.currentDate,
      humanClubIds,
      userClubId: save.currentClubId,
      humanStarterIds,
      forceRun: true,
      openingWave: true,
    });
    nextClubs = marketResult.clubs;
    nextPlayers = marketResult.players;
    nextSeasonState = marketResult.seasonState;
    addedNews = marketResult.addedNews;
  }

  const nextNews = [...addedNews, ...save.news];
  if (!options?.silent && (ensured.signedSponsorsCount > 0 || addedNews.length > 0)) {
    nextNews.unshift({
      id: `news_ai_boot_${save.currentDate}_${track}`,
      date: save.currentDate,
      category: 'Mercado',
      title: `Diretorias ativas: ${save.season} começa com mercado e patrocínios em movimento`,
      summary: `Clubes da liga fecharam seus patrocínios máster e já movimentam elencos, renovações e contratações nesta abertura de temporada.`,
      read: false,
    });
  }

  return {
    ...save,
    clubs: nextClubs,
    players: nextPlayers,
    seasonState: nextSeasonState,
    news: nextNews.slice(0, 35),
  };
}

/**
 * Ongoing AI club maintenance invoked during calendar progression:
 * - Keeps active AI clubs sponsored & financially calibrated
 * - Protects AI squad depth against injuries/sales
 * - Advances AI conditioning, morale & youth prospect training XP
 * - Renews core AI starters' expiring contracts realistically
 */
export function runPeriodicAIClubMaintenance(params: {
  clubs: Club[];
  players: Player[];
  seasonState: SeasonState;
  targetDate: string;
  humanClubIds: Set<string>;
  daysElapsed: number;
  weeksCrossed: number;
}): {
  clubs: Club[];
  players: Player[];
  seasonState: SeasonState;
} {
  const { clubs, players, seasonState, targetDate, humanClubIds, daysElapsed, weeksCrossed } = params;
  const res = ensureAISquadAndSponsors({
    clubs,
    players,
    seasonState,
    currentDate: targetDate,
    humanClubIds,
    track: 'all',
    minSquad: 19,
    minGks: 2,
    renewExpiringCore: weeksCrossed > 0,
    isBootstrap: false,
    daysElapsed,
    weeksCrossed,
  });

  return {
    clubs: res.clubs,
    players: res.players,
    seasonState: res.seasonState,
  };
}
