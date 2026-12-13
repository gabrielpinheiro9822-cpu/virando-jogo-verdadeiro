import {
  CareerSave,
  Club,
  LeagueStandingRow,
  MatchEvent,
  MatchFixture,
  NewsItem,
  Player,
  SeasonState,
  StaffMember,
  TacticsConfig,
} from '../types/game';
import { addDaysISO, formatCurrency } from '../utils/formatters';
import { evaluatePositionAdaptation } from '../utils/tacticsHelpers';
import {
  ACTIVE_ESTADUAIS_CONFIG,
  buildLibertadoresGroupStage,
  buildSingleLegTieFixtures,
  buildSulAmericanaGroupStage,
  buildTwoLeggedTieFixtures,
  clampMinDate,
  isEuroSaudiCompetition,
  NATIONAL_CUPS_CONFIG,
  rolloverTrackSeason,
  sortStandingsRows,
} from './seasonEngine';
import { getHumanCoaches } from '../utils/multiCoach';
import { evolvePlayersAfterMatches } from '../utils/playerEvolution';
import { getCompetitionCardRule, getRefereeForFixture } from '../data/referees';
import {
  applyFolgaRestDay,
  calculateClubWeeklyExpenses,
  executeWeeklyTrainingSession,
  getClubTrainingSchedule,
  getClubTrainingWeekState,
  isPlayerSuspendedForCompetition,
  resolveTrainingPlanForDate,
  TRAINING_DAY_PLAN_LABELS,
} from '../utils/financeAndTraining';
import { canonicalizeTrophyName, extractYearFromDateOrName } from '../utils/trophyHelpers';
import { runWeeklyMarketAndTransferRequests } from '../utils/transferEngine';
import { runPeriodicAIClubMaintenance } from './aiClubDirector';

export interface LiveMatchPlan {
  mentality: 'Defensivo' | 'Equilibrado' | 'Ofensivo' | 'Tudo ou Nada';
  activeStarters: { player: Player; effectiveness: number }[];
  activeBench: Player[];
  subsUsed: number;
}

function getClubBestStrengthFromList(
  clubSquad: Player[],
  competitionId?: string,
  isPreSorted = false
): {
  att: number;
  mid: number;
  def: number;
  gk: number;
  lineup: Player[];
} {
  const squad = clubSquad.filter(
    (p) =>
      p.injuryDaysLeft <= 0 &&
      !isPlayerSuspendedForCompetition(p, competitionId) &&
      (p.fatigueRestMatches ?? 0) <= 0
  );
  if (!isPreSorted) {
    squad.sort((a, b) => b.overall - a.overall);
  }

  const gk = squad.find((p) => p.primaryPosition === 'GOL') || squad[0];
  const outfield = squad.filter((p) => p.id !== gk?.id).slice(0, 10);
  const lineup = gk ? [gk, ...outfield] : outfield;

  const avg = (arr: Player[], fallback: number) =>
    arr.length > 0
      ? arr.reduce((s, p) => s + p.overall * (0.75 + (p.fitness / 100) * 0.25), 0) / arr.length
      : fallback;

  const defs = outfield.filter((p) => ['ZAG', 'LD', 'LE', 'VOL'].includes(p.primaryPosition));
  const mids = outfield.filter((p) => ['VOL', 'MC', 'MEI'].includes(p.primaryPosition));
  const atts = outfield.filter((p) => ['ATA', 'PD', 'PE', 'MEI'].includes(p.primaryPosition));

  const base = avg(lineup, 64);
  return {
    gk: gk ? gk.overall : base,
    def: avg(defs, base),
    mid: avg(mids, base),
    att: avg(atts, base),
    lineup,
  };
}

function getClubBestStrength(
  clubId: string,
  players: Player[],
  competitionId?: string
): {
  att: number;
  mid: number;
  def: number;
  gk: number;
  lineup: Player[];
} {
  return getClubBestStrengthFromList(
    players.filter((p) => p.clubId === clubId),
    competitionId
  );
}

export function getStrengthFromUserTactics(
  tactics: TacticsConfig,
  players: Player[],
  mentalityOverride?: LiveMatchPlan['mentality']
): { att: number; mid: number; def: number; gk: number; lineup: Player[] } {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const lineup: Player[] = [];
  let gk = 68;
  const defs: number[] = [];
  const mids: number[] = [];
  const atts: number[] = [];

  for (const slot of tactics.starters) {
    const p = playerMap.get(slot.playerId);
    if (!p) continue;
    lineup.push(p);
    const { adaptationPercent } = evaluatePositionAdaptation(p, slot.assignedRole);
    const fatigueFactor = 0.72 + (p.fitness / 100) * 0.28;
    const moraleFactor = 0.94 + (p.morale / 100) * 0.1;
    const effOvr = p.overall * (adaptationPercent / 100) * fatigueFactor * moraleFactor;

    if (slot.assignedRole === 'GOL') {
      gk = effOvr;
    } else if (['ZAG', 'LD', 'LE'].includes(slot.assignedRole)) {
      defs.push(effOvr);
    } else if (['VOL', 'MC', 'MEI'].includes(slot.assignedRole)) {
      mids.push(effOvr);
    } else {
      atts.push(effOvr);
    }
  }

  const avgNums = (arr: number[], fb: number) =>
    arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : fb;
  const base = avgNums([...defs, ...mids, ...atts], 66);

  const mentality = mentalityOverride || tactics.mentality;
  const attBonus = mentality === 'Tudo ou Nada' ? 6 : mentality === 'Ofensivo' ? 3 : mentality === 'Defensivo' ? -3 : 0;
  const defBonus = mentality === 'Defensivo' ? 4 : mentality === 'Tudo ou Nada' ? -5 : mentality === 'Ofensivo' ? -2 : 0;

  return {
    gk,
    def: avgNums(defs, base) + defBonus,
    mid: avgNums(mids, base),
    att: avgNums(atts, base) + attBonus,
    lineup,
  };
}

function pickWeightedScorer(lineup: Player[]): { scorer: Player; assist?: Player } {
  const weighted = lineup.map((p) => {
    const weight =
      p.primaryPosition === 'ATA'
        ? 45
        : p.primaryPosition === 'PD' || p.primaryPosition === 'PE'
        ? 28
        : p.primaryPosition === 'MEI'
        ? 22
        : p.primaryPosition === 'MC' || p.primaryPosition === 'VOL'
        ? 10
        : p.primaryPosition === 'GOL'
        ? 0.2
        : 4;
    return { p, weight };
  });
  const total = weighted.reduce((s, item) => s + item.weight, 0) || 1;
  let roll = Math.random() * total;
  let scorer = lineup[0];
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) {
      scorer = item.p;
      break;
    }
  }
  const assistPool = lineup.filter((p) => p.id !== scorer?.id && p.primaryPosition !== 'GOL');
  const assist =
    assistPool.length > 0 && Math.random() < 0.72
      ? assistPool[Math.floor(Math.random() * assistPool.length)]
      : undefined;
  return { scorer, assist };
}

export type StrengthSnapshot = { att: number; mid: number; def: number; gk: number; lineup: Player[] };

export function simulateMatchInstant(
  fixture: MatchFixture,
  clubs: Club[],
  players: Player[],
  userClubId?: string | null,
  userTactics?: TacticsConfig,
  clubsMapOpt?: Map<string, Club>,
  playersByClubOpt?: Map<string, Player[]>,
  userStrengthOpt?: StrengthSnapshot,
  humanTacticsByClub?: Map<string, { tactics: TacticsConfig; strength: StrengthSnapshot }>
): MatchFixture {
  const homeClub = clubsMapOpt
    ? clubsMapOpt.get(fixture.homeClubId)
    : clubs.find((c) => c.id === fixture.homeClubId);
  const awayClub = clubsMapOpt
    ? clubsMapOpt.get(fixture.awayClubId)
    : clubs.find((c) => c.id === fixture.awayClubId);
  if (!homeClub || !awayClub) return { ...fixture, played: true, homeGoals: 0, awayGoals: 0 };

  const homeHuman = humanTacticsByClub?.get(homeClub.id);
  const awayHuman = humanTacticsByClub?.get(awayClub.id);

  const referee = getRefereeForFixture(fixture);

  const homeStr = homeHuman
    ? homeHuman.strength
    : userClubId === homeClub.id && userTactics
      ? userStrengthOpt || getStrengthFromUserTactics(userTactics, players)
      : playersByClubOpt
      ? getClubBestStrengthFromList(playersByClubOpt.get(homeClub.id) || [], fixture.competitionId, true)
      : getClubBestStrength(homeClub.id, players, fixture.competitionId);

  const awayStr = awayHuman
    ? awayHuman.strength
    : userClubId === awayClub.id && userTactics
      ? userStrengthOpt || getStrengthFromUserTactics(userTactics, players)
      : playersByClubOpt
      ? getClubBestStrengthFromList(playersByClubOpt.get(awayClub.id) || [], fixture.competitionId, true)
      : getClubBestStrength(awayClub.id, players, fixture.competitionId);

  const homeAttack = homeStr.att * 0.55 + homeStr.mid * 0.45 + 3.5;
  const awayDefense = awayStr.def * 0.65 + awayStr.gk * 0.35;

  const awayAttack = awayStr.att * 0.55 + awayStr.mid * 0.45;
  const homeDefense = homeStr.def * 0.65 + homeStr.gk * 0.35 + 2.5;

  const expectedHome = Math.max(0.35, Math.min(3.8, 1.25 + (homeAttack - awayDefense) * 0.065));
  const expectedAway = Math.max(0.3, Math.min(3.5, 1.05 + (awayAttack - homeDefense) * 0.065));

  const sampleGoals = (lambda: number) => {
    let g = 0;
    const step = lambda / 6;
    for (let i = 0; i < 6; i++) {
      if (Math.random() < step) g++;
    }
    return Math.min(7, g);
  };

  let homeGoals = sampleGoals(expectedHome);
  let awayGoals = sampleGoals(expectedAway);

  const isSingleLegKnockout = fixture.competitionKind === 'cup' && fixture.allowDraw !== true;
  const isFinalLabel =
    /\bfinal\b/i.test(fixture.roundLabel) && !/oitavas|quartas|semi/i.test(fixture.roundLabel);
  let wentToExtraTime = false;
  let homePenalties: number | undefined;
  let awayPenalties: number | undefined;
  let penaltyWinnerClubId: string | undefined;

  const events: MatchEvent[] = [];
  for (let i = 0; i < homeGoals; i++) {
    const { scorer, assist } = pickWeightedScorer(homeStr.lineup);
    if (scorer) {
      events.push({
        minute: 4 + Math.floor(Math.random() * 86),
        type: 'goal',
        teamSide: 'home',
        clubId: homeClub.id,
        playerName: scorer.name,
        assistName: assist?.name,
        description: `GOL! ${scorer.name} marca para o ${homeClub.shortName}!`,
      });
    }
  }
  for (let i = 0; i < awayGoals; i++) {
    const { scorer, assist } = pickWeightedScorer(awayStr.lineup);
    if (scorer) {
      events.push({
        minute: 4 + Math.floor(Math.random() * 86),
        type: 'goal',
        teamSide: 'away',
        clubId: awayClub.id,
        playerName: scorer.name,
        assistName: assist?.name,
        description: `GOL! ${scorer.name} marca para o ${awayClub.shortName}!`,
      });
    }
  }

  // Single-leg cup knockout tiebreaker (ET if final, then penalties)
  if (isSingleLegKnockout && homeGoals === awayGoals) {
    if (isFinalLabel) {
      wentToExtraTime = true;
      if (Math.random() < 0.28) {
        homeGoals++;
        const { scorer, assist } = pickWeightedScorer(homeStr.lineup);
        if (scorer) {
          events.push({
            minute: 95 + Math.floor(Math.random() * 24),
            type: 'goal',
            teamSide: 'home',
            clubId: homeClub.id,
            playerName: scorer.name,
            assistName: assist?.name,
            description: `GOL na prorrogação! ${scorer.name} (${homeClub.shortName})!`,
          });
        }
      }
      if (Math.random() < 0.25) {
        awayGoals++;
        const { scorer, assist } = pickWeightedScorer(awayStr.lineup);
        if (scorer) {
          events.push({
            minute: 95 + Math.floor(Math.random() * 24),
            type: 'goal',
            teamSide: 'away',
            clubId: awayClub.id,
            playerName: scorer.name,
            assistName: assist?.name,
            description: `GOL na prorrogação! ${scorer.name} (${awayClub.shortName})!`,
          });
        }
      }
    }

    if (homeGoals === awayGoals) {
      const repHome = homeClub.reputation || 70;
      const repAway = awayClub.reputation || 70;
      const homeWins = Math.random() < Math.max(0.3, Math.min(0.7, 0.5 + (repHome - repAway) * 0.008));
      const baseWin = 4 + Math.floor(Math.random() * 2);
      const baseLose = baseWin - 1 - (Math.random() < 0.35 ? 1 : 0);
      homePenalties = homeWins ? baseWin : Math.max(2, baseLose);
      awayPenalties = homeWins ? Math.max(2, baseLose) : baseWin;
      penaltyWinnerClubId = homeWins ? homeClub.id : awayClub.id;
    }
  }

  const strictFactor = 0.65 + referee.strictness * 0.06;
  const cardRule = getCompetitionCardRule(fixture.competitionId);

  [...homeStr.lineup, ...awayStr.lineup].forEach((p) => {
    const isHome = p.clubId === homeClub.id;
    const clubId = p.clubId || homeClub.id;
    const posCardMult =
      p.primaryPosition === 'ZAG' || p.primaryPosition === 'VOL'
        ? 1.32
        : p.primaryPosition === 'LD' || p.primaryPosition === 'LE'
        ? 1.15
        : p.primaryPosition === 'GOL'
        ? 0.25
        : 0.92;
    const tempFactor = 0.8 + ((100 - (p.personality?.temperament ?? 70)) / 100) * 0.55;
    const yellowProb = Math.min(0.24, 0.075 * strictFactor * posCardMult * tempFactor);

    if (Math.random() < yellowProb) {
      const min1 = 6 + Math.floor(Math.random() * 68);
      events.push({
        minute: min1,
        type: 'yellow',
        teamSide: isHome ? 'home' : 'away',
        clubId,
        playerName: p.name,
        description: `Cartão amarelo para ${p.name} (Árbitro: ${referee.name})`,
      });

      // Raro 2º cartão amarelo levando à expulsão
      const secondYellowProb = cardRule.twoYellowsIsRed ? 0.055 * strictFactor : 0;
      if (Math.random() < secondYellowProb) {
        const min2 = Math.min(90, min1 + 5 + Math.floor(Math.random() * (88 - min1)));
        events.push({
          minute: min2,
          type: 'red',
          isSecondYellow: true,
          suspensionMatches: 1,
          teamSide: isHome ? 'home' : 'away',
          clubId,
          playerName: p.name,
          description: `Segundo amarelo! Cartão vermelho para ${p.name}!`,
        });
      }
    } else if (Math.random() < 0.0045 * strictFactor * posCardMult * tempFactor) {
      // Cartão vermelho direto por falta grave / último homem
      const susp = Math.random() < 0.22 ? 2 : Math.max(1, cardRule.directRedBanMatches || 1);
      events.push({
        minute: 18 + Math.floor(Math.random() * 71),
        type: 'red',
        suspensionMatches: susp,
        teamSide: isHome ? 'home' : 'away',
        clubId,
        playerName: p.name,
        description: `Cartão vermelho direto! ${p.name} expulso por ${referee.name}!`,
      });
    }
  });

  events.sort((a, b) => a.minute - b.minute);

  const occFactor = Math.min(0.96, 0.42 + (homeClub.fanbaseSize + awayClub.reputation) / 260);
  const attendance = Math.round(homeClub.stadiumCapacity * occFactor);
  const ticketRevenue = attendance * homeClub.ticketPrice;

  return {
    ...fixture,
    played: true,
    homeGoals,
    awayGoals,
    homePenalties,
    awayPenalties,
    penaltyWinnerClubId,
    wentToExtraTime,
    attendance,
    ticketRevenue,
    refereeId: referee.id,
    refereeName: referee.name,
    refereeCountry: referee.nationality,
    refereeStrictness: referee.strictness,
    refereeStyle: referee.style,
    events,
  };
}

export function getCanonicalCompetitionId(competitionId: string): string {
  if (!competitionId) return 'other';
  if (competitionId.startsWith('bra_c_')) return 'bra_c';
  if (competitionId === 'bra_d_ko') return 'bra_d';
  if (competitionId.endsWith('_ko')) return competitionId.slice(0, -3);
  return competitionId;
}

function addPlayerStatDelta(
  map: Record<string, import('../types/game').PlayerSeasonStats>,
  player: Player,
  delta: { goals?: number; assists?: number; yellowCards?: number; redCards?: number; matches?: number }
) {
  const prev = map[player.id] || {
    playerId: player.id,
    clubId: player.clubId || '',
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    matches: 0,
  };
  map[player.id] = {
    ...prev,
    clubId: player.clubId || prev.clubId,
    goals: prev.goals + (delta.goals || 0),
    assists: prev.assists + (delta.assists || 0),
    yellowCards: prev.yellowCards + (delta.yellowCards || 0),
    redCards: prev.redCards + (delta.redCards || 0),
    matches: prev.matches + (delta.matches || 0),
  };
}

function recordFixturePlayerStats(
  globalStats: Record<string, import('../types/game').PlayerSeasonStats>,
  compStatsAll: Record<string, Record<string, import('../types/game').PlayerSeasonStats>>,
  fixture: MatchFixture,
  playersByClub: Map<string, Player[]>,
  playerByNameAndClub: Map<string, Player>
) {
  const canonicalCompId = getCanonicalCompetitionId(fixture.competitionId);
  let compBucket = compStatsAll[canonicalCompId];
  if (!compBucket) {
    compBucket = {};
    compStatsAll[canonicalCompId] = compBucket;
  }

  const appearedIds = new Set<string>();
  const markAppeared = (pl: Player) => {
    if (appearedIds.has(pl.id)) return;
    appearedIds.add(pl.id);
    addPlayerStatDelta(globalStats, pl, { matches: 1 });
    addPlayerStatDelta(compBucket, pl, { matches: 1 });
  };

  [fixture.homeClubId, fixture.awayClubId].forEach((cid) => {
    const squad = playersByClub.get(cid);
    if (!squad || squad.length === 0) return;
    let picked = 0;
    for (let i = 0; i < squad.length && picked < 14; i++) {
      const p = squad[i];
      if (
        p.injuryDaysLeft <= 0 &&
        !isPlayerSuspendedForCompetition(p, fixture.competitionId) &&
        (p.fatigueRestMatches ?? 0) <= 0
      ) {
        markAppeared(p);
        picked++;
      }
    }
    if (picked === 0) {
      for (let i = 0; i < Math.min(11, squad.length); i++) {
        markAppeared(squad[i]);
      }
    }
  });

  if (fixture.events) {
    for (const ev of fixture.events) {
      const target = playerByNameAndClub.get(`${ev.clubId}::${ev.playerName}`);
      if (target) {
        markAppeared(target);
        const delta = {
          goals: ev.type === 'goal' ? 1 : 0,
          yellowCards: ev.type === 'yellow' ? 1 : 0,
          redCards: ev.type === 'red' ? 1 : 0,
        };
        addPlayerStatDelta(globalStats, target, delta);
        addPlayerStatDelta(compBucket, target, delta);
      }
      if (ev.assistName) {
        const assister = playerByNameAndClub.get(`${ev.clubId}::${ev.assistName}`);
        if (assister) {
          markAppeared(assister);
          addPlayerStatDelta(globalStats, assister, { assists: 1 });
          addPlayerStatDelta(compBucket, assister, { assists: 1 });
        }
      }
    }
  }
}

function applyPostMatchDisciplinaryAndFatigue(
  players: Player[],
  completedFixtures: MatchFixture[],
  humanTacticsByClub?: Map<string, TacticsConfig>
): Player[] {
  if (completedFixtures.length === 0) return players;

  const touchedClubIds = new Set<string>();
  completedFixtures.forEach((f) => {
    touchedClubIds.add(f.homeClubId);
    touchedClubIds.add(f.awayClubId);
  });

  const workingById = new Map<string, Player>();
  const squadIdsByClub = new Map<string, string[]>();
  const squadIdSetByClub = new Map<string, Set<string>>();
  const playerIdByNameAndClub = new Map<string, string>();

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (p.clubId && touchedClubIds.has(p.clubId)) {
      workingById.set(p.id, p);
      let list = squadIdsByClub.get(p.clubId);
      let idSet = squadIdSetByClub.get(p.clubId);
      if (!list || !idSet) {
        list = [];
        idSet = new Set();
        squadIdsByClub.set(p.clubId, list);
        squadIdSetByClub.set(p.clubId, idSet);
      }
      list.push(p.id);
      idSet.add(p.id);
      playerIdByNameAndClub.set(`${p.clubId}::${p.name}`, p.id);
    }
  }

  // Sort each club's ID list ONCE descending by overall so per-fixture loops never re-sort
  squadIdsByClub.forEach((ids) => {
    ids.sort((a, b) => (workingById.get(b)?.overall ?? 0) - (workingById.get(a)?.overall ?? 0));
  });

  const orderedFixtures = [...completedFixtures].sort((a, b) => a.date.localeCompare(b.date));

  for (const fx of orderedFixtures) {
    const canon = getCanonicalCompetitionId(fx.competitionId);
    const rule = getCompetitionCardRule(fx.competitionId);

    // Map card events in this fixture by player ID
    const eventsByPlayerId = new Map<
      string,
      { yellows: number; secondYellowRed: boolean; directRedBan: number }
    >();
    if (rule.competitionId !== 'friendly') {
      for (const ev of fx.events || []) {
        if (ev.type !== 'yellow' && ev.type !== 'red') continue;
        const pid = playerIdByNameAndClub.get(`${ev.clubId}::${ev.playerName}`);
        if (!pid) continue;
        const cur = eventsByPlayerId.get(pid) || {
          yellows: 0,
          secondYellowRed: false,
          directRedBan: 0,
        };
        if (ev.type === 'yellow') {
          cur.yellows += 1;
        } else if (ev.type === 'red') {
          if (ev.isSecondYellow) {
            cur.secondYellowRed = true;
          } else {
            cur.directRedBan += ev.suspensionMatches || rule.directRedBanMatches || 1;
          }
        }
        eventsByPlayerId.set(pid, cur);
      }
    }

    for (const cid of [fx.homeClubId, fx.awayClubId]) {
      const squadIds = squadIdsByClub.get(cid);
      const squadIdSet = squadIdSetByClub.get(cid);
      if (!squadIds || squadIds.length === 0 || !squadIdSet) continue;

      const squad = squadIds.map((id) => workingById.get(id)!).filter(Boolean);
      const available = squad.filter(
        (p) =>
          p.injuryDaysLeft <= 0 &&
          !isPlayerSuspendedForCompetition(p, fx.competitionId) &&
          (p.fatigueRestMatches ?? 0) <= 0
      );

      const starterSet = new Set<string>();
      const subSet = new Set<string>();

      const humanTactics = humanTacticsByClub?.get(cid);
      if (humanTactics && humanTactics.starters.length > 0) {
        const availableSet = new Set(available.map((a) => a.id));
        humanTactics.starters.forEach((s) => {
          if (availableSet.has(s.playerId)) starterSet.add(s.playerId);
        });
        humanTactics.benchIds
          .filter((id) => availableSet.has(id) && !starterSet.has(id))
          .slice(0, 3)
          .forEach((id) => subSet.add(id));
      }

      // Fallback / IA: top 11 disponíveis são titulares, próximos 3 entram no jogo
      if (starterSet.size < 11) {
        const gk = available.find((p) => p.primaryPosition === 'GOL' && !starterSet.has(p.id));
        if (gk && starterSet.size < 11) starterSet.add(gk.id);
        for (const p of available) {
          if (starterSet.size >= 11) break;
          if (!starterSet.has(p.id)) starterSet.add(p.id);
        }
      }
      if (subSet.size === 0) {
        for (const p of available) {
          if (subSet.size >= 3) break;
          if (!starterSet.has(p.id)) subSet.add(p.id);
        }
      }

      // Also mark anyone with an event in the match as a participant
      eventsByPlayerId.forEach((_, pid) => {
        if (squadIdSet.has(pid) && !starterSet.has(pid) && !subSet.has(pid)) {
          subSet.add(pid);
        }
      });

      for (const p of squad) {
        const isStarter = starterSet.has(p.id);
        const isSub = subSet.has(p.id);
        const played = isStarter || isSub;

        let nextFitness = p.fitness;
        let nextFatigue = p.accumulatedFatigue ?? 0;
        let nextRest = p.fatigueRestMatches ?? 0;

        const nextSuspendedByComp = { ...(p.suspendedByComp || {}) };
        const nextYellowsByComp = { ...(p.yellowCardsByComp || {}) };

        // 1. Cumpre suspensão se estava suspenso nesta competição (amistosos não cumprem)
        let servedLegacyBan = false;
        if (rule.competitionId !== 'friendly') {
          if ((nextSuspendedByComp[canon] ?? 0) > 0) {
            const rem = nextSuspendedByComp[canon] - 1;
            if (rem > 0) nextSuspendedByComp[canon] = rem;
            else delete nextSuspendedByComp[canon];
          } else if (!p.suspendedByComp && p.suspendedMatches > 0) {
            servedLegacyBan = true;
          }
        }

        // 2. Recuperação ou desgaste acumulado
        if (nextRest > 0 && !played) {
          nextRest = Math.max(0, nextRest - 1);
          nextFatigue = Math.max(0, nextFatigue - 42);
          nextFitness = Math.min(100, nextFitness + 24);
        } else if (p.injuryDaysLeft > 0) {
          // Lesionado não joga
        } else if (played) {
          const stamina = p.attributes?.physical?.stamina ?? 72;
          const staminaSavings = Math.round((stamina - 65) * 0.14);
          const baseFatigueGain =
            p.primaryPosition === 'GOL' ? 6 : isSub ? 10 : 18;
          const fatigueGain = Math.max(4, baseFatigueGain - staminaSavings);
          nextFatigue = Math.min(100, nextFatigue + fatigueGain);

          const fitnessDrop =
            p.primaryPosition === 'GOL' ? 3 : isSub ? 5 : 9 + Math.floor(Math.random() * 5);
          nextFitness = Math.max(42, nextFitness - fitnessDrop);

          if (nextFatigue >= 86 || (nextFitness <= 45 && nextFatigue >= 72)) {
            nextRest = nextFatigue >= 95 ? 2 : 1;
          }
        } else {
          // Reserva que ficou fora da partida descansa e reduz cansaço
          nextFatigue = Math.max(0, nextFatigue - 18);
          nextFitness = Math.min(100, nextFitness + 10);
        }

        // 3. Aplica cartões da partida de acordo com a regra da competição
        const evSummary = eventsByPlayerId.get(p.id);
        if (evSummary && rule.competitionId !== 'friendly') {
          if (evSummary.directRedBan > 0) {
            nextSuspendedByComp[canon] = (nextSuspendedByComp[canon] || 0) + evSummary.directRedBan;
          }
          if (evSummary.secondYellowRed || (evSummary.yellows >= 2 && rule.twoYellowsIsRed)) {
            // 2 amarelos no mesmo jogo viram vermelho (1 jogo de gancho), sem somar no acúmulo de amarelos
            nextSuspendedByComp[canon] = (nextSuspendedByComp[canon] || 0) + 1;
          } else if (evSummary.yellows === 1) {
            const totalY = (nextYellowsByComp[canon] || 0) + 1;
            if (totalY >= rule.yellowThreshold) {
              nextYellowsByComp[canon] = 0;
              nextSuspendedByComp[canon] = (nextSuspendedByComp[canon] || 0) + 1;
            } else {
              nextYellowsByComp[canon] = totalY;
            }
          }
        }

        const totalCompBans = Object.values(nextSuspendedByComp).reduce((s, v) => s + v, 0);
        const nextSuspendedMatches =
          Object.keys(nextSuspendedByComp).length > 0
            ? totalCompBans
            : servedLegacyBan
              ? Math.max(0, p.suspendedMatches - 1)
              : p.suspendedMatches;

        workingById.set(p.id, {
          ...p,
          fitness: nextFitness,
          accumulatedFatigue: nextFatigue,
          fatigueRestMatches: nextRest,
          yellowCardsByComp: nextYellowsByComp,
          suspendedByComp: nextSuspendedByComp,
          suspendedMatches: nextSuspendedMatches,
        });
      }
    }
  }

  return players.map((p) => workingById.get(p.id) || p);
}

export function applySimulatedFixtureToState(
  seasonState: SeasonState,
  completedFixture: MatchFixture,
  clubs: Club[],
  players: Player[],
  stripEventsAfterStats = false,
  humanTacticsByClub?: Map<string, TacticsConfig>
): {
  nextSeasonState: SeasonState;
  updatedClubs: Club[];
  updatedPlayers: Player[];
} {
  const hg = completedFixture.homeGoals ?? 0;
  const ag = completedFixture.awayGoals ?? 0;

  const storedFixture =
    stripEventsAfterStats && completedFixture.events
      ? { ...completedFixture, events: undefined }
      : completedFixture;

  const nextFixtures = seasonState.fixtures.map((f) =>
    f.id === completedFixture.id ? storedFixture : f
  );

  const nextStandings = { ...seasonState.standings };
  if (completedFixture.competitionKind === 'league' && nextStandings[completedFixture.competitionId]) {
    const divRows = nextStandings[completedFixture.competitionId].map((row) => {
      if (row.clubId !== completedFixture.homeClubId && row.clubId !== completedFixture.awayClubId) {
        return row;
      }
      const isHome = row.clubId === completedFixture.homeClubId;
      const gf = isHome ? hg : ag;
      const ga = isHome ? ag : hg;
      const win = gf > ga ? 1 : 0;
      const draw = gf === ga ? 1 : 0;
      const loss = gf < ga ? 1 : 0;
      const pts = win * 3 + draw;
      const formTag: 'V' | 'E' | 'D' = win ? 'V' : draw ? 'E' : 'D';
      return {
        ...row,
        played: row.played + 1,
        wins: row.wins + win,
        draws: row.draws + draw,
        losses: row.losses + loss,
        goalsFor: row.goalsFor + gf,
        goalsAgainst: row.goalsAgainst + ga,
        points: row.points + pts,
        form: [...row.form, formTag].slice(-5),
      };
    });
    const clubsMap = new Map(clubs.map((c) => [c.id, c]));
    nextStandings[completedFixture.competitionId] = sortStandingsRows(divRows, clubsMap);
  }

  const nextPlayerStats = { ...seasonState.playerStats };
  const nextCompPlayerStats: Record<string, Record<string, import('../types/game').PlayerSeasonStats>> = {
    ...(seasonState.competitionPlayerStats || {}),
  };
  const canonicalId = getCanonicalCompetitionId(completedFixture.competitionId);
  if (nextCompPlayerStats[canonicalId]) {
    nextCompPlayerStats[canonicalId] = { ...nextCompPlayerStats[canonicalId] };
  }
  const homeId = completedFixture.homeClubId;
  const awayId = completedFixture.awayClubId;
  const playerByNameAndClub = new Map<string, Player>();
  const playersByClubSingle = new Map<string, Player[]>();
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (p.clubId === homeId || p.clubId === awayId) {
      playerByNameAndClub.set(`${p.clubId}::${p.name}`, p);
      const arr = playersByClubSingle.get(p.clubId) || [];
      arr.push(p);
      playersByClubSingle.set(p.clubId, arr);
    }
  }
  playersByClubSingle.forEach((arr) => arr.sort((a, b) => b.overall - a.overall));

  recordFixturePlayerStats(
    nextPlayerStats,
    nextCompPlayerStats,
    completedFixture,
    playersByClubSingle,
    playerByNameAndClub
  );

  const sponsorHomeBonus = seasonState.activeSponsors?.[homeId]?.perMatchIncome || 0;
  const sponsorAwayBonus = seasonState.activeSponsors?.[awayId]?.perMatchIncome || 0;
  const revHome = (completedFixture.ticketRevenue || 0) + sponsorHomeBonus;
  const revAway = sponsorAwayBonus;
  const updatedClubs =
    revHome > 0 || revAway > 0
      ? clubs.map((c) => {
          if (c.id === homeId && revHome > 0) return { ...c, budget: c.budget + revHome };
          if (c.id === awayId && revAway > 0) return { ...c, budget: c.budget + revAway };
          return c;
        })
      : clubs;

  const perfDelta = new Map<string, { goals: number; assists: number }>();
  (completedFixture.events || []).forEach((ev) => {
    if (ev.type === 'goal') {
      const scorer = playerByNameAndClub.get(`${ev.clubId}::${ev.playerName}`);
      if (scorer) {
        const cur = perfDelta.get(scorer.id) || { goals: 0, assists: 0 };
        perfDelta.set(scorer.id, { ...cur, goals: cur.goals + 1 });
      }
      if (ev.assistName) {
        const assister = playerByNameAndClub.get(`${ev.clubId}::${ev.assistName}`);
        if (assister) {
          const curA = perfDelta.get(assister.id) || { goals: 0, assists: 0 };
          perfDelta.set(assister.id, { ...curA, assists: curA.assists + 1 });
        }
      }
    }
  });

  const postMatchPlayers = applyPostMatchDisciplinaryAndFatigue(
    players,
    [completedFixture],
    humanTacticsByClub
  );

  const singleClubMatchCount = new Map<string, number>([
    [homeId, 1],
    [awayId, 1],
  ]);
  const updatedPlayers = evolvePlayersAfterMatches(postMatchPlayers, singleClubMatchCount, perfDelta, 0);

  return {
    nextSeasonState: {
      ...seasonState,
      fixtures: nextFixtures,
      standings: nextStandings,
      playerStats: nextPlayerStats,
      competitionPlayerStats: nextCompPlayerStats,
    },
    updatedClubs,
    updatedPlayers,
  };
}

export function applyFixtureBatchToState(
  seasonState: SeasonState,
  completedFixtures: MatchFixture[],
  clubs: Club[],
  players: Player[],
  humanClubIds: Set<string> = new Set(),
  humanTacticsByClub?: Map<string, TacticsConfig>
): {
  nextSeasonState: SeasonState;
  updatedClubs: Club[];
  updatedPlayers: Player[];
} {
  if (completedFixtures.length === 0) {
    return {
      nextSeasonState: seasonState,
      updatedClubs: clubs,
      updatedPlayers: players,
    };
  }

  const clubsMap = new Map<string, Club>();
  clubs.forEach((c) => clubsMap.set(c.id, c));

  const completedById = new Map<string, MatchFixture>();
  completedFixtures.forEach((f) => completedById.set(f.id, f));

  const nextFixtures = seasonState.fixtures.map((f) => {
    const done = completedById.get(f.id);
    if (!done) return f;
    const isHumanMatch = humanClubIds.has(done.homeClubId) || humanClubIds.has(done.awayClubId);
    return !isHumanMatch && done.events ? { ...done, events: undefined } : done;
  });

  const nextStandings: Record<string, LeagueStandingRow[]> = { ...seasonState.standings };
  const rowMapByComp = new Map<string, Map<string, LeagueStandingRow>>();
  const touchedDivs = new Set<string>();

  const getDivRowMap = (compId: string) => {
    let map = rowMapByComp.get(compId);
    if (!map && nextStandings[compId]) {
      map = new Map<string, LeagueStandingRow>();
      const cloned = nextStandings[compId].map((r) => {
        const copy = { ...r, form: [...r.form] };
        map!.set(copy.clubId, copy);
        return copy;
      });
      nextStandings[compId] = cloned;
      rowMapByComp.set(compId, map);
    }
    return map;
  };

  const playerByNameAndClub = new Map<string, Player>();
  const playersByClubBatch = new Map<string, Player[]>();
  players.forEach((p) => {
    if (p.clubId) {
      playerByNameAndClub.set(`${p.clubId}::${p.name}`, p);
      const arr = playersByClubBatch.get(p.clubId) || [];
      arr.push(p);
      playersByClubBatch.set(p.clubId, arr);
    }
  });
  playersByClubBatch.forEach((arr) => arr.sort((a, b) => b.overall - a.overall));

  const nextPlayerStats = { ...seasonState.playerStats };
  const nextCompPlayerStats: Record<string, Record<string, import('../types/game').PlayerSeasonStats>> = {};
  Object.entries(seasonState.competitionPlayerStats || {}).forEach(([k, v]) => {
    nextCompPlayerStats[k] = { ...v };
  });
  const clubBudgetDelta = new Map<string, number>();
  const clubMatchCount = new Map<string, number>();

  for (const done of completedFixtures) {
    const hg = done.homeGoals ?? 0;
    const ag = done.awayGoals ?? 0;

    if (done.competitionKind === 'league' && nextStandings[done.competitionId]) {
      const rowMap = getDivRowMap(done.competitionId);
      if (rowMap) {
        touchedDivs.add(done.competitionId);
        const homeRow = rowMap.get(done.homeClubId);
        const awayRow = rowMap.get(done.awayClubId);
        if (homeRow) {
          const win = hg > ag ? 1 : 0;
          const draw = hg === ag ? 1 : 0;
          const loss = hg < ag ? 1 : 0;
          const res: 'V' | 'E' | 'D' = win ? 'V' : draw ? 'E' : 'D';
          homeRow.played += 1;
          homeRow.wins += win;
          homeRow.draws += draw;
          homeRow.losses += loss;
          homeRow.goalsFor += hg;
          homeRow.goalsAgainst += ag;
          homeRow.points += win * 3 + draw;
          homeRow.form = [...homeRow.form, res].slice(-5);
        }
        if (awayRow) {
          const win = ag > hg ? 1 : 0;
          const draw = ag === hg ? 1 : 0;
          const loss = ag < hg ? 1 : 0;
          const res: 'V' | 'E' | 'D' = win ? 'V' : draw ? 'E' : 'D';
          awayRow.played += 1;
          awayRow.wins += win;
          awayRow.draws += draw;
          awayRow.losses += loss;
          awayRow.goalsFor += ag;
          awayRow.goalsAgainst += hg;
          awayRow.points += win * 3 + draw;
          awayRow.form = [...awayRow.form, res].slice(-5);
        }
      }
    }

    recordFixturePlayerStats(
      nextPlayerStats,
      nextCompPlayerStats,
      done,
      playersByClubBatch,
      playerByNameAndClub
    );

    if (done.ticketRevenue) {
      clubBudgetDelta.set(done.homeClubId, (clubBudgetDelta.get(done.homeClubId) || 0) + done.ticketRevenue);
    }
    const homeSponsorMatch = seasonState.activeSponsors?.[done.homeClubId]?.perMatchIncome || 0;
    const awaySponsorMatch = seasonState.activeSponsors?.[done.awayClubId]?.perMatchIncome || 0;
    if (homeSponsorMatch > 0) {
      clubBudgetDelta.set(done.homeClubId, (clubBudgetDelta.get(done.homeClubId) || 0) + homeSponsorMatch);
    }
    if (awaySponsorMatch > 0) {
      clubBudgetDelta.set(done.awayClubId, (clubBudgetDelta.get(done.awayClubId) || 0) + awaySponsorMatch);
    }

    clubMatchCount.set(done.homeClubId, (clubMatchCount.get(done.homeClubId) || 0) + 1);
    clubMatchCount.set(done.awayClubId, (clubMatchCount.get(done.awayClubId) || 0) + 1);
  }

  touchedDivs.forEach((compId) => {
    nextStandings[compId] = sortStandingsRows(nextStandings[compId], clubsMap);
  });

  const updatedClubs =
    clubBudgetDelta.size > 0
      ? clubs.map((c) => {
          const delta = clubBudgetDelta.get(c.id);
          return delta ? { ...c, budget: c.budget + delta } : c;
        })
      : clubs;

  const batchPerfDelta = new Map<string, { goals: number; assists: number }>();
  for (const done of completedFixtures) {
    for (const ev of done.events || []) {
      if (ev.type === 'goal') {
        const scorer = playerByNameAndClub.get(`${ev.clubId}::${ev.playerName}`);
        if (scorer) {
          const cur = batchPerfDelta.get(scorer.id) || { goals: 0, assists: 0 };
          batchPerfDelta.set(scorer.id, { ...cur, goals: cur.goals + 1 });
        }
        if (ev.assistName) {
          const assister = playerByNameAndClub.get(`${ev.clubId}::${ev.assistName}`);
          if (assister) {
            const curA = batchPerfDelta.get(assister.id) || { goals: 0, assists: 0 };
            batchPerfDelta.set(assister.id, { ...curA, assists: curA.assists + 1 });
          }
        }
      }
    }
  }

  const postMatchPlayers = applyPostMatchDisciplinaryAndFatigue(
    players,
    completedFixtures,
    humanTacticsByClub
  );

  const updatedPlayers = evolvePlayersAfterMatches(postMatchPlayers, clubMatchCount, batchPerfDelta, 0);

  return {
    nextSeasonState: {
      ...seasonState,
      fixtures: nextFixtures,
      standings: nextStandings,
      playerStats: nextPlayerStats,
      competitionPlayerStats: nextCompPlayerStats,
    },
    updatedClubs,
    updatedPlayers,
  };
}

function resolveKnockoutTies(
  fixtures: MatchFixture[],
  clubsMap: Map<string, Club>
): { winners: string[]; losers: string[] } {
  const byTie = new Map<string, MatchFixture[]>();
  fixtures.forEach((f) => {
    const key = f.tieId || f.id;
    const arr = byTie.get(key) || [];
    arr.push(f);
    byTie.set(key, arr);
  });

  const winners: string[] = [];
  const losers: string[] = [];

  byTie.forEach((legs) => {
    legs.sort((a, b) => (a.leg || 1) - (b.leg || 1));
    if (legs.length === 1) {
      const f = legs[0];
      const hg = f.homeGoals ?? 0;
      const ag = f.awayGoals ?? 0;
      if (hg > ag) {
        winners.push(f.homeClubId);
        losers.push(f.awayClubId);
      } else if (ag > hg) {
        winners.push(f.awayClubId);
        losers.push(f.homeClubId);
      } else if (f.penaltyWinnerClubId) {
        const pw = f.penaltyWinnerClubId;
        winners.push(pw);
        losers.push(pw === f.homeClubId ? f.awayClubId : f.homeClubId);
      } else {
        winners.push(f.homeClubId);
        losers.push(f.awayClubId);
      }
      return;
    }

    const l1 = legs[0];
    const l2 = legs[1];
    const teamA = l1.homeClubId;
    const teamB = l1.awayClubId;
    const aggA = (l1.homeGoals ?? 0) + (l2.awayGoals ?? 0);
    const aggB = (l1.awayGoals ?? 0) + (l2.homeGoals ?? 0);

    if (aggA > aggB) {
      winners.push(teamA);
      losers.push(teamB);
    } else if (aggB > aggA) {
      winners.push(teamB);
      losers.push(teamA);
    } else if (l2.penaltyWinnerClubId) {
      const pw = l2.penaltyWinnerClubId;
      winners.push(pw);
      losers.push(pw === teamA ? teamB : teamA);
    } else {
      // Deterministic penalty simulation weighted slightly by club reputation
      const repA = clubsMap.get(teamA)?.reputation || 70;
      const repB = clubsMap.get(teamB)?.reputation || 70;
      const score = ((l2.id.charCodeAt(l2.id.length - 1) % 100) / 100);
      const pA = 0.5 + (repA - repB) * 0.01;
      if (score < pA) {
        winners.push(teamA);
        losers.push(teamB);
      } else {
        winners.push(teamB);
        losers.push(teamA);
      }
    }
  });

  return { winners, losers };
}

function pairSequential(ids: string[]): [string, string][] {
  const pairs: [string, string][] = [];
  for (let i = 0; i + 1 < ids.length; i += 2) {
    pairs.push([ids[i], ids[i + 1]]);
  }
  return pairs;
}

function awardChampion(
  clubs: Club[],
  save: CareerSave,
  championClubId: string,
  competitionId: string,
  competitionName: string,
  date: string,
  activeSponsors?: SeasonState['activeSponsors']
): {
  clubs: Club[];
  coach: CareerSave['coach'];
  humanCoaches?: CareerSave['humanCoaches'];
  newsItem: NewsItem | null;
} {
  const champ = clubs.find((c) => c.id === championClubId);
  if (!champ) return { clubs, coach: save.coach, humanCoaches: save.humanCoaches, newsItem: null };

  const titleSponsorBonus = activeSponsors?.[championClubId]?.titleBonus || 0;
  const year = extractYearFromDateOrName(date, competitionName, 2027);
  const canonicalComp = canonicalizeTrophyName(competitionName, competitionId);
  const isMajorIntl =
    competitionId === 'libertadores' ||
    competitionId === 'champions' ||
    competitionId === 'mundial' ||
    competitionId === 'intercontinental';
  const repBoost = isMajorIntl ? 2 : 1;

  const updatedClubs = clubs.map((c) => {
    if (c.id !== championClubId) return c;
    const existingIdx = c.simulatedTitles.findIndex(
      (t) => canonicalizeTrophyName(t.competition, competitionId) === canonicalComp
    );
    let simulatedTitles = c.simulatedTitles;
    if (existingIdx >= 0) {
      const existing = c.simulatedTitles[existingIdx];
      if (!existing.years.includes(year)) {
        simulatedTitles = c.simulatedTitles.map((t, idx) =>
          idx === existingIdx
            ? {
                ...t,
                competition: canonicalComp,
                count: t.count + 1,
                years: [...t.years, year].sort((a, b) => a - b),
              }
            : t
        );
      }
    } else {
      simulatedTitles = [
        ...c.simulatedTitles,
        { competition: canonicalComp, count: 1, years: [year], isSimulated: true },
      ];
    }
    return {
      ...c,
      reputation: Math.min(99, (c.reputation || 70) + repBoost),
      budget: c.budget + titleSponsorBonus,
      simulatedTitles,
    };
  });

  const applyTrophyToCoach = (cProfile: CareerSave['coach']): CareerSave['coach'] => ({
    ...cProfile,
    reputationScore: Math.min(100, cProfile.reputationScore + 3),
    careerStats: {
      ...cProfile.careerStats,
      titles: cProfile.careerStats.titles + 1,
    },
    jobHistory: cProfile.jobHistory.map((j) =>
      j.endDate === null ? { ...j, titlesWon: j.titlesWon + 1 } : j
    ),
    trophies: [
      {
        id: `trophy_${competitionId}_${Date.now()}`,
        season: save.season,
        competition: competitionName,
        clubName: champ.name,
        date,
      },
      ...(cProfile.trophies || []),
    ],
  });

  let updatedCoach = save.coach;
  if (save.currentClubId === championClubId) {
    updatedCoach = applyTrophyToCoach(save.coach);
  }

  let updatedHumanCoaches = save.humanCoaches;
  if (save.humanCoaches && save.humanCoaches.length > 0) {
    updatedHumanCoaches = save.humanCoaches.map((slot) =>
      slot.currentClubId === championClubId
        ? { ...slot, coach: applyTrophyToCoach(slot.coach) }
        : slot
    );
  }

  const sponsorText =
    titleSponsorBonus > 0
      ? ` Bônus de título do patrocinador: +${formatCurrency(titleSponsorBonus)}.`
      : '';

  return {
    clubs: updatedClubs,
    coach: updatedCoach,
    humanCoaches: updatedHumanCoaches,
    newsItem: {
      id: `news_champ_${competitionId}_${Date.now()}`,
      date,
      category: 'Competição',
      title: `${champ.name} conquista o título: ${competitionName}!`,
      summary: `Campanha encerrada com volta olímpica na temporada ${save.season}.${sponsorText}`,
      read: false,
    },
  };
}

export function progressSeasonCompetitions(
  save: CareerSave,
  seasonState: SeasonState,
  clubs: Club[],
  refDate: string
): {
  seasonState: SeasonState;
  clubs: Club[];
  coach: CareerSave['coach'];
  humanCoaches?: CareerSave['humanCoaches'];
  addedNews: NewsItem[];
  generatedNewFixtures: boolean;
} {
  const nextSeason = { ...seasonState };
  const yr = nextSeason.seasonYear || Number(refDate.slice(0, 4)) || 2027;
  const americasYr = nextSeason.americasYear || yr;
  const euroStartYr = nextSeason.euroYear || americasYr - 1;
  const euroEndYr = nextSeason.euroEndYear || americasYr;
  const euroDisplayLabel = `${euroStartYr}/${String(euroEndYr).slice(-2)}`;
  const isSpringEuroSprint = euroEndYr === americasYr && refDate < `${americasYr}-06-25`;
  const minNextDate = (target: string, minDays = 4) =>
    clampMinDate(target, addDaysISO(refDate, minDays));
  let nextClubs = clubs;
  let nextCoach = save.coach;
  let nextHumanCoaches = save.humanCoaches;
  const addedNews: NewsItem[] = [];
  const clubsMap = new Map(clubs.map((c) => [c.id, c]));
  const newFixtures: MatchFixture[] = [];
  const newStandings = { ...nextSeason.standings };
  const championRecords = [...(nextSeason.championRecords || [])];
  const championSet = new Set(championRecords.map((r) => r.competitionId));
  const careerChampionHistory = [...(nextSeason.careerChampionHistory || [])];
  const historyKeySet = new Set(
    careerChampionHistory.map((h) => `${h.competitionId}::${h.year}`)
  );

  // Index fixtures by competitionId ONCE (turns ~35 full scans into 1 O(n) pass)
  const fixturesByComp = new Map<string, MatchFixture[]>();
  for (let i = 0; i < nextSeason.fixtures.length; i++) {
    const f = nextSeason.fixtures[i];
    let arr = fixturesByComp.get(f.competitionId);
    if (!arr) {
      arr = [];
      fixturesByComp.set(f.competitionId, arr);
    }
    arr.push(f);
  }
  const getCompFix = (compId: string) => fixturesByComp.get(compId) || [];

  const registerTitle = (
    competitionId: string,
    competitionName: string,
    clubId: string,
    customSummary?: string,
    runnerUpClubId?: string
  ) => {
    if (championSet.has(competitionId)) return;
    championSet.add(competitionId);
    championRecords.push({ competitionId, competitionName, clubId, runnerUpClubId, date: refDate });
    const titleYear = extractYearFromDateOrName(refDate, competitionName, yr);
    const histKey = `${competitionId}::${titleYear}`;
    if (!historyKeySet.has(histKey)) {
      historyKeySet.add(histKey);
      careerChampionHistory.push({
        competitionId,
        competitionName,
        clubId,
        runnerUpClubId,
        date: refDate,
        year: titleYear,
      });
    }
    const res = awardChampion(
      nextClubs,
      { ...save, coach: nextCoach, humanCoaches: nextHumanCoaches },
      clubId,
      competitionId,
      competitionName,
      refDate,
      nextSeason.activeSponsors
    );
    nextClubs = res.clubs;
    nextCoach = res.coach;
    nextHumanCoaches = res.humanCoaches;
    if (res.newsItem) {
      addedNews.push(
        customSummary ? { ...res.newsItem, summary: customSummary } : res.newsItem
      );
    }
  };

  // 0. LIGAS NACIONAIS (1ª e 2ª divisões de todos os países)
  const regularLeagues: { id: string; name: string }[] = [
    { id: 'bra_a', name: `Brasileirão Série A ${americasYr}` },
    { id: 'bra_b', name: `Brasileirão Série B ${americasYr}` },
    { id: 'arg_1', name: `Liga Profesional Argentina ${americasYr}` },
    { id: 'arg_2', name: `Primera Nacional ${americasYr}` },
    { id: 'uru_1', name: `Campeonato Uruguayo ${americasYr}` },
    { id: 'uru_2', name: `Segunda División Uruguai ${americasYr}` },
    { id: 'col_1', name: `Liga BetPlay Colômbia ${americasYr}` },
    { id: 'col_2', name: `Torneo BetPlay Colômbia ${americasYr}` },
    { id: 'chi_1', name: `Liga de Primera Chile ${americasYr}` },
    { id: 'chi_2', name: `Primera B Chile ${americasYr}` },
    { id: 'ecu_1', name: `LigaPro Equador ${americasYr}` },
    { id: 'ecu_2', name: `LigaPro Serie B Equador ${americasYr}` },
    { id: 'par_1', name: `División de Honor Paraguai ${americasYr}` },
    { id: 'par_2', name: `División Intermedia Paraguai ${americasYr}` },
    { id: 'per_1', name: `Liga 1 Peru ${americasYr}` },
    { id: 'per_2', name: `Liga 2 Peru ${americasYr}` },
    { id: 'bol_1', name: `División Profesional Bolívia ${americasYr}` },
    { id: 'bol_2', name: `Copa Simón Bolívar ${americasYr}` },
    { id: 'ven_1', name: `Liga FUTVE Venezuela ${americasYr}` },
    { id: 'ven_2', name: `Liga FUTVE 2 Venezuela ${americasYr}` },
    { id: 'eng_1', name: `Premier League ${euroDisplayLabel}` },
    { id: 'eng_2', name: `EFL Championship ${euroDisplayLabel}` },
    { id: 'esp_1', name: `La Liga ${euroDisplayLabel}` },
    { id: 'esp_2', name: `La Liga Hypermotion ${euroDisplayLabel}` },
    { id: 'ita_1', name: `Serie A Itália ${euroDisplayLabel}` },
    { id: 'ita_2', name: `Serie BKT Itália ${euroDisplayLabel}` },
    { id: 'ger_1', name: `Bundesliga ${euroDisplayLabel}` },
    { id: 'ger_2', name: `2. Bundesliga ${euroDisplayLabel}` },
    { id: 'fra_1', name: `Ligue 1 ${euroDisplayLabel}` },
    { id: 'fra_2', name: `Ligue 2 BKT ${euroDisplayLabel}` },
    { id: 'por_1', name: `Liga Portugal ${euroDisplayLabel}` },
    { id: 'por_2', name: `Liga Portugal 2 ${euroDisplayLabel}` },
    { id: 'eur_1', name: `Liga Outros Europa ${euroDisplayLabel}` },
    { id: 'eur_2', name: `Liga Europa Challenger ${euroDisplayLabel}` },
    { id: 'usa_1', name: `Major League Soccer ${americasYr}` },
    { id: 'usa_2', name: `USL Championship ${americasYr}` },
    { id: 'ksa_1', name: `Saudi Pro League ${euroDisplayLabel}` },
    { id: 'ksa_2', name: `Saudi First Division ${euroDisplayLabel}` },
    { id: 'wor_1', name: `Liga Outros do Mundo ${americasYr}` },
    { id: 'wor_2', name: `Liga Mundial B ${americasYr}` },
  ];
  regularLeagues.forEach((lg) => {
    if (championSet.has(lg.id)) return;
    const fix = getCompFix(lg.id);
    if (fix.length > 0 && fix.every((f) => f.played)) {
      const sorted = sortStandingsRows(nextSeason.standings[lg.id] || [], clubsMap);
      if (sorted[0]) registerTitle(lg.id, lg.name, sorted[0].clubId, undefined, sorted[1]?.clubId);
    }
  });

  // 1. SÉRIE C: 1ª Fase (Abr-Ago) -> Quadrangulares (Set-Out) -> Final (Out-Nov)
  if (!nextSeason.serieCPhase2Generated) {
    const serieCFix = getCompFix('bra_c');
    if (serieCFix.length > 0 && serieCFix.every((f) => f.played)) {
      const rows = sortStandingsRows(nextSeason.standings['bra_c'] || [], clubsMap);
      if (rows.length >= 8) {
        const gB = [rows[0].clubId, rows[3].clubId, rows[4].clubId, rows[7].clubId];
        const gC = [rows[1].clubId, rows[2].clubId, rows[5].clubId, rows[6].clubId];

        const makeQuad = (ids: string[], compId: string, groupName: string) => {
          newStandings[compId] = ids.map((id) => ({
            clubId: id,
            divisionId: compId,
            groupName,
            played: 0,
            wins: 0,
            draws: 0,
            losses: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            points: 0,
            form: [],
          }));
          const out: MatchFixture[] = [];
          const base = minNextDate(`${americasYr}-09-12`, 5);
          let r = 1;
          for (let leg = 0; leg < 2; leg++) {
            const pairs = [
              [ids[0], ids[3]],
              [ids[1], ids[2]],
              [ids[0], ids[2]],
              [ids[3], ids[1]],
              [ids[0], ids[1]],
              [ids[2], ids[3]],
            ];
            for (let i = 0; i < pairs.length; i += 2) {
              const dt = addDaysISO(base, (r - 1) * 4);
              [pairs[i], pairs[i + 1]].forEach(([a, b], idx) => {
                out.push({
                  id: `fix_${compId}_r${r}_${idx}`,
                  competitionId: compId,
                  competitionName: `Série C · Quadrangular ${groupName}`,
                  competitionKind: 'league',
                  groupName,
                  round: r,
                  roundLabel: `Quadrangular ${groupName} · Rodada ${r}`,
                  date: dt,
                  homeClubId: leg === 0 ? a : b,
                  awayClubId: leg === 0 ? b : a,
                  played: false,
                });
              });
              r++;
            }
          }
          return out;
        };

        newFixtures.push(
          ...makeQuad(gB, 'bra_c_qB', 'Grupo B'),
          ...makeQuad(gC, 'bra_c_qC', 'Grupo C')
        );
        nextSeason.serieCPhase2Generated = true;
      }
    }
  } else if (!nextSeason.serieCFinalGenerated) {
    const qBFix = getCompFix('bra_c_qB');
    const qCFix = getCompFix('bra_c_qC');
    if (
      qBFix.length > 0 &&
      qCFix.length > 0 &&
      qBFix.every((f) => f.played) &&
      qCFix.every((f) => f.played)
    ) {
      const topB = sortStandingsRows(nextSeason.standings['bra_c_qB'] || [], clubsMap)[0];
      const topC = sortStandingsRows(nextSeason.standings['bra_c_qC'] || [], clubsMap)[0];
      if (topB && topC) {
        const cFinLeg1 = minNextDate(`${americasYr}-10-31`, 5);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures([[topB.clubId, topC.clubId]], {
            idPrefix: 'fix_bra_c_final',
            competitionId: 'bra_c_final',
            competitionName: `Série C ${americasYr} · Final`,
            round: 1,
            stageLabel: 'Final Série C',
            leg1Date: cFinLeg1,
            leg2Date: addDaysISO(cFinLeg1, 8),
          })
        );
        nextSeason.serieCFinalGenerated = true;
      }
    }
  } else {
    const cFinal = getCompFix('bra_c_final');
    if (cFinal.length > 0 && cFinal.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(cFinal, clubsMap);
      if (winners[0]) registerTitle('bra_c', `Brasileirão Série C ${americasYr}`, winners[0], undefined, losers[0]);
    }
  }

  // 2. SÉRIE D: 16 Grupos -> 64-avos -> 32-avos -> Oitavas -> Quartas -> Semis + Playoffs (6 acessos) -> Final
  const dStage = nextSeason.serieDKnockoutRound || 0;
  if (dStage === 0) {
    const dGroupFix = getCompFix('bra_d');
    if (dGroupFix.length > 0 && dGroupFix.every((f) => f.played)) {
      const allDRows = nextSeason.standings['bra_d'] || [];
      const byGroup = new Map<string, LeagueStandingRow[]>();
      allDRows.forEach((r) => {
        const g = r.groupName || 'Grupo A1';
        const list = byGroup.get(g) || [];
        list.push(r);
        byGroup.set(g, list);
      });
      const pairs: [string, string][] = [];
      for (let i = 1; i <= 15; i += 2) {
        const g1 = sortStandingsRows(byGroup.get(`Grupo A${i}`) || [], clubsMap);
        const g2 = sortStandingsRows(byGroup.get(`Grupo A${i + 1}`) || [], clubsMap);
        if (g1.length >= 4 && g2.length >= 4) {
          pairs.push([g2[3].clubId, g1[0].clubId]);
          pairs.push([g1[3].clubId, g2[0].clubId]);
          pairs.push([g2[2].clubId, g1[1].clubId]);
          pairs.push([g1[2].clubId, g2[1].clubId]);
        }
      }
      if (pairs.length > 0) {
        const d1Leg1 = minNextDate(`${americasYr}-07-18`, 5);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(pairs, {
            idPrefix: 'fix_bra_d_r1',
            competitionId: 'bra_d_ko',
            competitionName: `Série D ${americasYr} · Mata-Mata`,
            round: 1,
            stageLabel: '64-avos de Final',
            leg1Date: d1Leg1,
            leg2Date: addDaysISO(d1Leg1, 7),
          })
        );
        nextSeason.serieDKnockoutRound = 1;
      }
    }
  } else if (dStage >= 1 && dStage <= 5) {
    const stageFix = getCompFix('bra_d_ko').filter((f) => f.round === dStage);
    if (stageFix.length > 0 && stageFix.every((f) => f.played)) {
      if (dStage < 4) {
        const { winners } = resolveKnockoutTies(stageFix, clubsMap);
        const nextRound = dStage + 1;
        const labels: Record<number, string> = {
          2: '32-avos de Final',
          3: 'Oitavas de Final',
          4: 'Quartas de Final (Vale Acesso)',
        };
        const dTarget: Record<number, string> = {
          2: `${americasYr}-08-01`,
          3: `${americasYr}-08-15`,
          4: `${americasYr}-08-30`,
        };
        const dLeg1 = minNextDate(dTarget[nextRound], 4);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(pairSequential(winners), {
            idPrefix: `fix_bra_d_r${nextRound}`,
            competitionId: 'bra_d_ko',
            competitionName: `Série D ${americasYr} · Mata-Mata`,
            round: nextRound,
            stageLabel: labels[nextRound],
            leg1Date: dLeg1,
            leg2Date: addDaysISO(dLeg1, 7),
          })
        );
        nextSeason.serieDKnockoutRound = nextRound;
      } else if (dStage === 4) {
        const { winners, losers } = resolveKnockoutTies(stageFix, clubsMap);
        const sfLeg1 = minNextDate(`${americasYr}-09-19`, 4);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(pairSequential(winners), {
            idPrefix: 'fix_bra_d_sf',
            competitionId: 'bra_d_ko',
            competitionName: `Série D ${americasYr} · Semifinais`,
            round: 5,
            stageLabel: 'Semifinais',
            leg1Date: sfLeg1,
            leg2Date: addDaysISO(sfLeg1, 7),
          }),
          ...buildTwoLeggedTieFixtures(pairSequential(losers), {
            idPrefix: 'fix_bra_d_po',
            competitionId: 'bra_d_ko',
            competitionName: `Série D ${americasYr} · Playoffs do Acesso`,
            round: 5,
            stageLabel: 'Playoff de Acesso (5ª/6ª vaga)',
            leg1Date: sfLeg1,
            leg2Date: addDaysISO(sfLeg1, 7),
          })
        );
        nextSeason.serieDKnockoutRound = 5;
      } else if (dStage === 5) {
        const sfOnly = stageFix.filter((f) => f.id.startsWith('fix_bra_d_sf'));
        const { winners } = resolveKnockoutTies(sfOnly, clubsMap);
        if (winners.length >= 2) {
          const finLeg1 = minNextDate(`${americasYr}-10-18`, 5);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures([[winners[0], winners[1]]], {
              idPrefix: 'fix_bra_d_final',
              competitionId: 'bra_d_ko',
              competitionName: `Série D ${americasYr} · Final`,
              round: 6,
              stageLabel: 'Final Série D',
              leg1Date: finLeg1,
              leg2Date: addDaysISO(finLeg1, 7),
            })
          );
          nextSeason.serieDKnockoutRound = 6;
        }
      }
    }
  } else if (dStage === 6) {
    const dFinal = getCompFix('bra_d_ko').filter((f) => f.round === 6);
    if (dFinal.length > 0 && dFinal.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(dFinal, clubsMap);
      if (winners[0]) registerTitle('bra_d', `Brasileirão Série D ${americasYr}`, winners[0], undefined, losers[0]);
    }
  }

  // 3. COPA DO BRASIL (Formato Real 126 clubes · 9 Fases · 2 Vagas Libertadores · Final em Jogo Único)
  const cdbStage = nextSeason.copaBrasilStage || 1;
  const cdbFix = getCompFix('copa_brasil').filter((f) => f.round === cdbStage);
  if (cdbFix.length > 0 && cdbFix.every((f) => f.played)) {
    const { winners, losers } = resolveKnockoutTies(cdbFix, clubsMap);
    const entrants = nextSeason.copaBrasilEntrants;

    if (cdbStage === 1) {
      const f2Add = entrants?.f2 || nextClubs
        .filter((c) => c.countryId === 'bra' && (c.divisionId === 'bra_c' || c.divisionId === 'bra_b') && !winners.includes(c.id))
        .slice(0, 34)
        .map((c) => c.id);
      const pool = [...winners, ...f2Add];
      newFixtures.push(
        ...buildSingleLegTieFixtures(pairSequential(pool), {
          idPrefix: 'fix_cdb_s2',
          competitionId: 'copa_brasil',
          competitionName: `Copa do Brasil ${americasYr}`,
          round: 2,
          roundLabel: `2ª Fase · Jogo Único (${pool.length} clubes)`,
          date: minNextDate(`${americasYr}-03-04`, 6),
        })
      );
      nextSeason.copaBrasilStage = 2;
    } else if (cdbStage === 2) {
      const f3Add = entrants?.f3 || nextClubs
        .filter((c) => c.countryId === 'bra' && c.divisionId === 'bra_b' && !winners.includes(c.id))
        .slice(0, 4)
        .map((c) => c.id);
      const pool = [...winners, ...f3Add];
      newFixtures.push(
        ...buildSingleLegTieFixtures(pairSequential(pool), {
          idPrefix: 'fix_cdb_s3',
          competitionId: 'copa_brasil',
          competitionName: `Copa do Brasil ${americasYr}`,
          round: 3,
          roundLabel: `3ª Fase · Jogo Único (${pool.length} clubes)`,
          date: minNextDate(`${americasYr}-03-25`, 6),
        })
      );
      nextSeason.copaBrasilStage = 3;
    } else if (cdbStage === 3) {
      newFixtures.push(
        ...buildSingleLegTieFixtures(pairSequential(winners), {
          idPrefix: 'fix_cdb_s4',
          competitionId: 'copa_brasil',
          competitionName: `Copa do Brasil ${americasYr}`,
          round: 4,
          roundLabel: `4ª Fase · Jogo Único (${winners.length} clubes)`,
          date: minNextDate(`${americasYr}-04-15`, 6),
        })
      );
      nextSeason.copaBrasilStage = 4;
    } else if (cdbStage === 4) {
      const f5Add = entrants?.f5 || nextClubs
        .filter((c) => c.divisionId === 'bra_a' && !winners.includes(c.id))
        .map((c) => c.id);
      const pool = [...winners, ...f5Add];
      const f5Leg1 = minNextDate(`${americasYr}-05-06`, 6);
      newFixtures.push(
        ...buildTwoLeggedTieFixtures(pairSequential(pool), {
          idPrefix: 'fix_cdb_s5',
          competitionId: 'copa_brasil',
          competitionName: `Copa do Brasil ${americasYr}`,
          round: 5,
          stageLabel: '5ª Fase (16-avos)',
          leg1Date: f5Leg1,
          leg2Date: minNextDate(`${americasYr}-05-20`, 13),
        })
      );
      nextSeason.copaBrasilStage = 5;
    } else if (cdbStage >= 5 && cdbStage <= 7) {
      const nextRound = cdbStage + 1;
      const stageNames: Record<number, string> = {
        6: 'Oitavas de Final',
        7: 'Quartas de Final',
        8: 'Semifinais',
      };
      const stageDates: Record<number, [string, string]> = {
        6: [`${americasYr}-07-29`, `${americasYr}-08-12`],
        7: [`${americasYr}-09-02`, `${americasYr}-09-16`],
        8: [`${americasYr}-10-21`, `${americasYr}-11-04`],
      };
      newFixtures.push(
        ...buildTwoLeggedTieFixtures(pairSequential(winners), {
          idPrefix: `fix_cdb_s${nextRound}`,
          competitionId: 'copa_brasil',
          competitionName: `Copa do Brasil ${americasYr}`,
          round: nextRound,
          stageLabel: stageNames[nextRound],
          leg1Date: minNextDate(stageDates[nextRound][0], 6),
          leg2Date: minNextDate(stageDates[nextRound][1], 13),
        })
      );
      nextSeason.copaBrasilStage = nextRound;
    } else if (cdbStage === 8) {
      if (winners.length >= 2) {
        newFixtures.push(
          ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
            idPrefix: 'fix_cdb_s9',
            competitionId: 'copa_brasil',
            competitionName: `Copa do Brasil ${americasYr}`,
            round: 9,
            roundLabel: 'Final · Jogo Único',
            date: minNextDate(`${americasYr}-12-06`, 7),
          })
        );
        nextSeason.copaBrasilStage = 9;
      }
    } else if (cdbStage === 9) {
      if (winners[0]) {
        const viceId = losers[0] || null;
        if (viceId) nextSeason.copaBrasilViceClubId = viceId;
        const champName = clubsMap.get(winners[0])?.name || winners[0];
        const viceName = viceId ? clubsMap.get(viceId)?.name || viceId : '';
        const summary = viceName
          ? `${champName} conquista a Copa do Brasil (vaga direta nos grupos da Libertadores) e o vice ${viceName} garante a 2ª vaga da competição na Pré-Libertadores ${americasYr + 1}.`
          : undefined;
        registerTitle('copa_brasil', `Copa do Brasil ${americasYr}`, winners[0], summary, viceId || undefined);
      }
    }
  }

  // 4. REGIONAIS DO BRASIL
  // 4A. COPA DO NORDESTE (Grupos -> Quartas jogo único -> Semis ida/volta -> Final ida/volta)
  const cneStage = nextSeason.copaNordesteStage || 0;
  if (cneStage === 1) {
    const cneFix = getCompFix('copa_nordeste');
    if (cneFix.length > 0 && cneFix.every((f) => f.played)) {
      const rows = nextSeason.standings['copa_nordeste'] || [];
      const top = (g: string) =>
        sortStandingsRows(rows.filter((r) => r.groupName === g), clubsMap);
      const gA = top('Grupo A');
      const gB = top('Grupo B');
      const gC = top('Grupo C');
      const gD = top('Grupo D');
      if (gA.length >= 2 && gB.length >= 2 && gC.length >= 2 && gD.length >= 2) {
        const qfPairs: [string, string][] = [
          [gA[0].clubId, gB[1].clubId],
          [gB[0].clubId, gA[1].clubId],
          [gC[0].clubId, gD[1].clubId],
          [gD[0].clubId, gC[1].clubId],
        ];
        newFixtures.push(
          ...buildSingleLegTieFixtures(qfPairs, {
            idPrefix: 'fix_cne_qf',
            competitionId: 'copa_nordeste_ko',
            competitionName: `Copa do Nordeste ${americasYr} · Quartas`,
            round: 2,
            roundLabel: 'Quartas · Jogo Único',
            date: minNextDate(`${americasYr}-04-08`, 5),
          })
        );
        nextSeason.copaNordesteStage = 2;
      }
    }
  } else if (cneStage === 2) {
    const qfFix = getCompFix('copa_nordeste_ko').filter((f) => f.round === 2);
    if (qfFix.length > 0 && qfFix.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(qfFix, clubsMap);
      if (winners.length >= 4) {
        const sfLeg1 = minNextDate(`${americasYr}-04-22`, 5);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(pairSequential(winners), {
            idPrefix: 'fix_cne_sf',
            competitionId: 'copa_nordeste_ko',
            competitionName: `Copa do Nordeste ${americasYr} · Semifinais`,
            round: 3,
            stageLabel: 'Semifinais',
            leg1Date: sfLeg1,
            leg2Date: addDaysISO(sfLeg1, 7),
          })
        );
        nextSeason.copaNordesteStage = 3;
      }
    }
  } else if (cneStage === 3) {
    const sfFix = getCompFix('copa_nordeste_ko').filter((f) => f.round === 3);
    if (sfFix.length > 0 && sfFix.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(sfFix, clubsMap);
      if (winners.length >= 2) {
        const finLeg1 = minNextDate(`${americasYr}-05-20`, 6);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures([[winners[0], winners[1]]], {
            idPrefix: 'fix_cne_final',
            competitionId: 'copa_nordeste_ko',
            competitionName: `Copa do Nordeste ${americasYr} · Final`,
            round: 4,
            stageLabel: 'Final Copa do Nordeste',
            leg1Date: finLeg1,
            leg2Date: addDaysISO(finLeg1, 7),
          })
        );
        nextSeason.copaNordesteStage = 4;
      }
    }
  } else if (cneStage === 4) {
    const fin = getCompFix('copa_nordeste_ko').filter((f) => f.round === 4);
    if (fin.length > 0 && fin.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
      if (winners[0]) registerTitle('copa_nordeste', `Copa do Nordeste ${americasYr}`, winners[0], undefined, losers[0]);
    }
  }

  // 4B. COPA VERDE (Grupos Norte+CO -> Semis Regionais -> Finais Regionais -> Final Nacional)
  const cvStage = nextSeason.copaVerdeStage || 0;
  if (cvStage === 1) {
    const cvFix = getCompFix('copa_verde');
    if (cvFix.length > 0 && cvFix.every((f) => f.played)) {
      const rows = nextSeason.standings['copa_verde'] || [];
      const top = (g: string) =>
        sortStandingsRows(rows.filter((r) => r.groupName === g), clubsMap);
      const nA = top('Norte A');
      const nB = top('Norte B');
      const cA = top('Centro-Oeste A');
      const cB = top('Centro-Oeste B');
      if (nA.length >= 2 && nB.length >= 2 && cA.length >= 2 && cB.length >= 2) {
        const cvSfDate = minNextDate(`${americasYr}-04-09`, 5);
        newFixtures.push(
          ...buildSingleLegTieFixtures(
            [
              [nA[0].clubId, nB[1].clubId],
              [nB[0].clubId, nA[1].clubId],
            ],
            {
              idPrefix: 'fix_cv_norte_sf',
              competitionId: 'copa_verde_ko',
              competitionName: `Copa Verde ${americasYr} · Semis Copa Norte`,
              round: 2,
              roundLabel: 'Semi Copa Norte · Único',
              date: cvSfDate,
            }
          ),
          ...buildSingleLegTieFixtures(
            [
              [cA[0].clubId, cB[1].clubId],
              [cB[0].clubId, cA[1].clubId],
            ],
            {
              idPrefix: 'fix_cv_co_sf',
              competitionId: 'copa_verde_ko',
              competitionName: `Copa Verde ${americasYr} · Semis Centro-Oeste`,
              round: 2,
              roundLabel: 'Semi Centro-Oeste · Único',
              date: cvSfDate,
            }
          )
        );
        nextSeason.copaVerdeStage = 2;
      }
    }
  } else if (cvStage === 2) {
    const sfFix = getCompFix('copa_verde_ko').filter((f) => f.round === 2);
    if (sfFix.length > 0 && sfFix.every((f) => f.played)) {
      const norteWinners = resolveKnockoutTies(sfFix.filter((f) => f.id.startsWith('fix_cv_norte_sf')), clubsMap).winners;
      const coWinners = resolveKnockoutTies(sfFix.filter((f) => f.id.startsWith('fix_cv_co_sf')), clubsMap).winners;
      if (norteWinners.length >= 2 && coWinners.length >= 2) {
        const cvRegDate = minNextDate(`${americasYr}-04-29`, 6);
        newFixtures.push(
          ...buildSingleLegTieFixtures([[norteWinners[0], norteWinners[1]]], {
            idPrefix: 'fix_cv_norte_fin',
            competitionId: 'copa_verde_ko',
            competitionName: `Copa Verde ${americasYr} · Final Copa Norte`,
            round: 3,
            roundLabel: 'Final Copa Norte · Único',
            date: cvRegDate,
          }),
          ...buildSingleLegTieFixtures([[coWinners[0], coWinners[1]]], {
            idPrefix: 'fix_cv_co_fin',
            competitionId: 'copa_verde_ko',
            competitionName: `Copa Verde ${americasYr} · Final Centro-Oeste`,
            round: 3,
            roundLabel: 'Final Centro-Oeste · Único',
            date: cvRegDate,
          })
        );
        nextSeason.copaVerdeStage = 3;
      }
    }
  } else if (cvStage === 3) {
    const regFin = getCompFix('copa_verde_ko').filter((f) => f.round === 3);
    if (regFin.length > 0 && regFin.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(regFin, clubsMap);
      if (winners.length >= 2) {
        newFixtures.push(
          ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
            idPrefix: 'fix_cv_final',
            competitionId: 'copa_verde_ko',
            competitionName: `Copa Verde ${americasYr} · Final Nacional`,
            round: 4,
            roundLabel: 'Final Copa Verde · Jogo Único',
            date: minNextDate(`${americasYr}-05-14`, 6),
          })
        );
        nextSeason.copaVerdeStage = 4;
      }
    }
  } else if (cvStage === 4) {
    const fin = getCompFix('copa_verde_ko').filter((f) => f.round === 4);
    if (fin.length > 0 && fin.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
      if (winners[0]) registerTitle('copa_verde', `Copa Verde ${americasYr}`, winners[0], undefined, losers[0]);
    }
  }

  // 4C. COPA SUL-SUDESTE (Grupos A x B -> Semis ida/volta -> Final ida/volta)
  const cssStage = nextSeason.copaSulSudesteStage || 0;
  if (cssStage === 1) {
    const cssFix = getCompFix('copa_sul_sudeste');
    if (cssFix.length > 0 && cssFix.every((f) => f.played)) {
      const rows = nextSeason.standings['copa_sul_sudeste'] || [];
      const gA = sortStandingsRows(rows.filter((r) => r.groupName === 'Grupo A'), clubsMap);
      const gB = sortStandingsRows(rows.filter((r) => r.groupName === 'Grupo B'), clubsMap);
      if (gA.length >= 2 && gB.length >= 2) {
        const cssSfLeg1 = minNextDate(`${americasYr}-04-23`, 5);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(
            [
              [gB[1].clubId, gA[0].clubId],
              [gA[1].clubId, gB[0].clubId],
            ],
            {
              idPrefix: 'fix_css_sf',
              competitionId: 'copa_sul_sudeste_ko',
              competitionName: `Copa Sul-Sudeste ${americasYr} · Semifinais`,
              round: 2,
              stageLabel: 'Semifinais',
              leg1Date: cssSfLeg1,
              leg2Date: addDaysISO(cssSfLeg1, 7),
            }
          )
        );
        nextSeason.copaSulSudesteStage = 2;
      }
    }
  } else if (cssStage === 2) {
    const sfFix = getCompFix('copa_sul_sudeste_ko').filter((f) => f.round === 2);
    if (sfFix.length > 0 && sfFix.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(sfFix, clubsMap);
      if (winners.length >= 2) {
        const cssFinLeg1 = minNextDate(`${americasYr}-05-27`, 6);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures([[winners[0], winners[1]]], {
            idPrefix: 'fix_css_final',
            competitionId: 'copa_sul_sudeste_ko',
            competitionName: `Copa Sul-Sudeste ${americasYr} · Final`,
            round: 3,
            stageLabel: 'Final Sul-Sudeste',
            leg1Date: cssFinLeg1,
            leg2Date: addDaysISO(cssFinLeg1, 7),
          })
        );
        nextSeason.copaSulSudesteStage = 3;
      }
    }
  } else if (cssStage === 3) {
    const fin = getCompFix('copa_sul_sudeste_ko').filter((f) => f.round === 3);
    if (fin.length > 0 && fin.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
      if (winners[0]) registerTitle('copa_sul_sudeste', `Copa Sul-Sudeste ${americasYr}`, winners[0], undefined, losers[0]);
    }
  }

  // 4D. PRÉ-LIBERTADORES (Fev-Mar -> Grupos Abr-Mai)
  const preLibStage = nextSeason.preLibertadoresStage || 0;
  if (preLibStage === 1) {
    const p1Fix = getCompFix('pre_libertadores').filter((f) => f.round === 1);
    if (p1Fix.length > 0 && p1Fix.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(p1Fix, clubsMap);
      if (winners.length >= 8) {
        const preLeg1 = minNextDate(`${americasYr}-02-25`, 5);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(pairSequential(winners), {
            idPrefix: 'fix_prelib_f2',
            competitionId: 'pre_libertadores',
            competitionName: `Pré-Libertadores ${americasYr} · Fase Final`,
            round: 2,
            stageLabel: 'Fase Final Preliminar',
            leg1Date: preLeg1,
            leg2Date: minNextDate(`${americasYr}-03-04`, 12),
          })
        );
        nextSeason.preLibertadoresStage = 2;
      }
    }
  } else if (preLibStage === 2) {
    const p2Fix = getCompFix('pre_libertadores').filter((f) => f.round === 2);
    if (p2Fix.length > 0 && p2Fix.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(p2Fix, clubsMap);
      const libGroupDate = minNextDate(`${americasYr}-04-07`, 5);
      const sulGroupDate = minNextDate(`${americasYr}-04-08`, 6);

      const directLibIds = (newStandings['libertadores'] || []).map((r) => r.clubId);
      const libAll32 = Array.from(new Set([...directLibIds, ...winners])).slice(0, 32);
      if (libAll32.length === 32 && getCompFix('libertadores').length === 0) {
        const builtLib = buildLibertadoresGroupStage(
          libAll32,
          clubsMap,
          libGroupDate,
          clampMinDate(`${americasYr}-05-26`, addDaysISO(libGroupDate, 35))
        );
        newStandings['libertadores'] = builtLib.standings;
        newFixtures.push(...builtLib.fixtures);
        nextSeason.libertadoresStage = 1;
      }

      const directSulIds = (newStandings['sul_americana'] || []).map((r) => r.clubId);
      const sulAll32 = Array.from(new Set([...directSulIds, ...losers])).slice(0, 32);
      if (sulAll32.length === 32 && getCompFix('sul_americana').length === 0) {
        const builtSul = buildSulAmericanaGroupStage(
          sulAll32,
          clubsMap,
          sulGroupDate,
          clampMinDate(`${americasYr}-05-27`, addDaysISO(sulGroupDate, 35))
        );
        newStandings['sul_americana'] = builtSul.standings;
        newFixtures.push(...builtSul.fixtures);
        nextSeason.sulAmericanaStage = 1;
      }

      nextSeason.preLibertadoresStage = 3;
      const qualifiedNames = winners.map((id) => clubsMap.get(id)?.shortName || id).join(', ');
      addedNews.push({
        id: `news_prelib_done_${Date.now()}`,
        date: refDate,
        category: 'Competição',
        title: 'Pré-Libertadores define os 4 últimos classificados aos grupos!',
        summary: `${qualifiedNames} avançam para a Fase de Grupos da Libertadores ${americasYr}; os eliminados seguem para a Copa Sul-Americana.`,
        read: false,
      });
    }
  }

  // 5. COPA LIBERTADORES (Grupos Abr-Mai -> Oitavas Ago -> Quartas Set -> Semis Out -> Final Nov)
  const libStage = nextSeason.libertadoresStage || 0;
  if (libStage === 1) {
    const groupFix = getCompFix('libertadores');
    if (groupFix.length > 0 && groupFix.every((f) => f.played)) {
      const rows = nextSeason.standings['libertadores'] || [];
      const groups = [
        'Grupo A', 'Grupo B', 'Grupo C', 'Grupo D',
        'Grupo E', 'Grupo F', 'Grupo G', 'Grupo H',
      ];
      const top1: string[] = [];
      const top2: string[] = [];
      groups.forEach((g) => {
        const sorted = sortStandingsRows(rows.filter((r) => r.groupName === g), clubsMap);
        if (sorted[0]) top1.push(sorted[0].clubId);
        if (sorted[1]) top2.push(sorted[1].clubId);
      });

      if (top1.length === 8 && top2.length === 8) {
        const r16Pairs: [string, string][] = [
          [top2[1], top1[0]],
          [top2[0], top1[1]],
          [top2[3], top1[2]],
          [top2[2], top1[3]],
          [top2[5], top1[4]],
          [top2[4], top1[5]],
          [top2[7], top1[6]],
          [top2[6], top1[7]],
        ];
        const r16Leg1 = minNextDate(`${americasYr}-08-11`, 6);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(r16Pairs, {
            idPrefix: 'fix_lib_r16',
            competitionId: 'libertadores_ko',
            competitionName: `Libertadores ${americasYr} · Oitavas`,
            round: 2,
            stageLabel: 'Oitavas de Final',
            leg1Date: r16Leg1,
            leg2Date: addDaysISO(r16Leg1, 7),
          })
        );
        nextSeason.libertadoresStage = 2;
      } else if (top1.length === 4 && top2.length === 4) {
        const qfPairs: [string, string][] = [
          [top2[1], top1[0]],
          [top2[3], top1[2]],
          [top2[0], top1[1]],
          [top2[2], top1[3]],
        ];
        const qfLeg1 = minNextDate(`${americasYr}-09-15`, 6);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(qfPairs, {
            idPrefix: 'fix_lib_qf',
            competitionId: 'libertadores_ko',
            competitionName: `Libertadores ${americasYr} · Quartas`,
            round: 3,
            stageLabel: 'Quartas de Final',
            leg1Date: qfLeg1,
            leg2Date: addDaysISO(qfLeg1, 7),
          })
        );
        nextSeason.libertadoresStage = 3;
      }
    }
  } else if (libStage >= 2 && libStage <= 4) {
    const stageFix = getCompFix('libertadores_ko').filter((f) => f.round === libStage);
    if (stageFix.length > 0 && stageFix.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(stageFix, clubsMap);
      const nextR = libStage + 1;
      if (nextR === 3 && winners.length >= 8) {
        const qfLeg1 = minNextDate(`${americasYr}-09-15`, 6);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(pairSequential(winners), {
            idPrefix: 'fix_lib_qf',
            competitionId: 'libertadores_ko',
            competitionName: `Libertadores ${americasYr} · Quartas`,
            round: 3,
            stageLabel: 'Quartas de Final',
            leg1Date: qfLeg1,
            leg2Date: addDaysISO(qfLeg1, 7),
          })
        );
        nextSeason.libertadoresStage = 3;
      } else if (nextR === 4 && winners.length >= 4) {
        const sfLeg1 = minNextDate(`${americasYr}-10-20`, 6);
        newFixtures.push(
          ...buildTwoLeggedTieFixtures(pairSequential(winners), {
            idPrefix: 'fix_lib_sf',
            competitionId: 'libertadores_ko',
            competitionName: `Libertadores ${americasYr} · Semifinais`,
            round: 4,
            stageLabel: 'Semifinais',
            leg1Date: sfLeg1,
            leg2Date: addDaysISO(sfLeg1, 7),
          })
        );
        nextSeason.libertadoresStage = 4;
      } else if (nextR === 5 && winners.length >= 2) {
        newFixtures.push(
          ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
            idPrefix: 'fix_lib_final',
            competitionId: 'libertadores_ko',
            competitionName: `Libertadores ${americasYr} · Final Única`,
            round: 5,
            roundLabel: 'Final Única · Campo Neutro',
            date: minNextDate(`${americasYr}-11-27`, 7),
          })
        );
        nextSeason.libertadoresStage = 5;
      }
    }
  } else if (libStage === 5) {
    const fin = getCompFix('libertadores_ko').filter((f) => f.round === 5);
    if (fin.length > 0 && fin.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
      if (winners[0]) registerTitle('libertadores', `Copa Libertadores ${americasYr}`, winners[0], undefined, losers[0]);
    }
  }

  // 6. CHAMPIONS LEAGUE, EUROPA LEAGUE & CONFERENCE LEAGUE (Set->Mai · Temporada Europeia)
  const advanceUefaLeagueCup = (
    compId: string,
    koId: string,
    compName: string,
    stageField: 'championsStage' | 'europaLeagueStage' | 'conferenceLeagueStage',
    finalTargetDate: string
  ) => {
    const stage = nextSeason[stageField] || 0;
    const rows = nextSeason.standings[compId] || [];
    const poTarget = `${euroEndYr}-${isSpringEuroSprint ? '03-16' : '02-16'}`;
    const r16Target = `${euroEndYr}-${isSpringEuroSprint ? '04-01' : '03-09'}`;
    const qfTarget = `${euroEndYr}-${isSpringEuroSprint ? '04-20' : '04-06'}`;
    const sfTarget = `${euroEndYr}-${isSpringEuroSprint ? '05-06' : '04-27'}`;

    if (stage === 1) {
      const leagueFix = getCompFix(compId);
      if (leagueFix.length > 0 && leagueFix.every((f) => f.played)) {
        const sorted = sortStandingsRows(rows, clubsMap).map((r) => r.clubId);
        if (sorted.length >= 24) {
          const playoffPairs: [string, string][] = [
            [sorted[23], sorted[8]],
            [sorted[22], sorted[9]],
            [sorted[21], sorted[10]],
            [sorted[20], sorted[11]],
            [sorted[19], sorted[12]],
            [sorted[18], sorted[13]],
            [sorted[17], sorted[14]],
            [sorted[16], sorted[15]],
          ];
          const poLeg1 = minNextDate(poTarget, 5);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(playoffPairs, {
              idPrefix: `fix_${koId}_po`,
              competitionId: koId,
              competitionName: `${compName} · Playoffs`,
              round: 2,
              stageLabel: 'Playoffs 16-avos',
              leg1Date: poLeg1,
              leg2Date: addDaysISO(poLeg1, 7),
            })
          );
          nextSeason[stageField] = 2;
        } else if (sorted.length >= 8) {
          const qualified = [
            sorted[0], sorted[7],
            sorted[3], sorted[4],
            sorted[1], sorted[6],
            sorted[2], sorted[5],
          ];
          const qfLeg1 = minNextDate(qfTarget, 5);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(pairSequential(qualified), {
              idPrefix: `fix_${koId}_qf`,
              competitionId: koId,
              competitionName: `${compName} · Quartas`,
              round: 4,
              stageLabel: 'Quartas de Final',
              leg1Date: qfLeg1,
              leg2Date: addDaysISO(qfLeg1, 7),
            })
          );
          nextSeason[stageField] = 4;
        }
      }
    } else if (stage === 2) {
      const stageFix = getCompFix(koId).filter((f) => f.round === 2);
      if (stageFix.length > 0 && stageFix.every((f) => f.played)) {
        const { winners } = resolveKnockoutTies(stageFix, clubsMap);
        const hasPlayoffPrefix = stageFix.some((f) => f.id.includes('_po_'));
        if (hasPlayoffPrefix) {
          const top8 = sortStandingsRows(rows, clubsMap)
            .slice(0, 8)
            .map((r) => r.clubId);
          if (top8.length === 8 && winners.length >= 8) {
            const r16Pairs: [string, string][] = top8.map((seedClubId, idx) => [
              winners[7 - idx],
              seedClubId,
            ]);
            const r16Leg1 = minNextDate(r16Target, 5);
            newFixtures.push(
              ...buildTwoLeggedTieFixtures(r16Pairs, {
                idPrefix: `fix_${koId}_r16`,
                competitionId: koId,
                competitionName: `${compName} · Oitavas`,
                round: 3,
                stageLabel: 'Oitavas de Final',
                leg1Date: r16Leg1,
                leg2Date: addDaysISO(r16Leg1, 7),
              })
            );
            nextSeason[stageField] = 3;
          }
        } else if (winners.length >= 4) {
          const sfLeg1 = minNextDate(sfTarget, 5);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(pairSequential(winners), {
              idPrefix: `fix_${koId}_sf`,
              competitionId: koId,
              competitionName: `${compName} · Semifinais`,
              round: 5,
              stageLabel: 'Semifinais',
              leg1Date: sfLeg1,
              leg2Date: addDaysISO(sfLeg1, 7),
            })
          );
          nextSeason[stageField] = 5;
        }
      }
    } else if (stage >= 3 && stage <= 5) {
      const stageFix = getCompFix(koId).filter((f) => f.round === stage);
      if (stageFix.length > 0 && stageFix.every((f) => f.played)) {
        const { winners } = resolveKnockoutTies(stageFix, clubsMap);
        const nextR = stage + 1;
        if (nextR === 4 && winners.length >= 8) {
          const qfLeg1 = minNextDate(qfTarget, 5);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(pairSequential(winners), {
              idPrefix: `fix_${koId}_qf`,
              competitionId: koId,
              competitionName: `${compName} · Quartas`,
              round: 4,
              stageLabel: 'Quartas de Final',
              leg1Date: qfLeg1,
              leg2Date: addDaysISO(qfLeg1, 7),
            })
          );
          nextSeason[stageField] = 4;
        } else if (nextR === 5 && winners.length >= 4) {
          const sfLeg1 = minNextDate(sfTarget, 5);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(pairSequential(winners), {
              idPrefix: `fix_${koId}_sf`,
              competitionId: koId,
              competitionName: `${compName} · Semifinais`,
              round: 5,
              stageLabel: 'Semifinais',
              leg1Date: sfLeg1,
              leg2Date: addDaysISO(sfLeg1, 7),
            })
          );
          nextSeason[stageField] = 5;
        } else if (nextR === 6 && winners.length >= 2) {
          newFixtures.push(
            ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
              idPrefix: `fix_${koId}_final`,
              competitionId: koId,
              competitionName: `${compName} · Final Única`,
              round: 6,
              roundLabel: 'Final Única · Campo Neutro',
              date: minNextDate(finalTargetDate, 5),
            })
          );
          nextSeason[stageField] = 6;
        } else if (nextR === 4 && winners.length === 2) {
          newFixtures.push(
            ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
              idPrefix: `fix_${koId}_final`,
              competitionId: koId,
              competitionName: `${compName} · Final Única`,
              round: 6,
              roundLabel: 'Final Única · Campo Neutro',
              date: minNextDate(finalTargetDate, 5),
            })
          );
          nextSeason[stageField] = 6;
        }
      }
    } else if (stage === 6) {
      const fin = getCompFix(koId).filter((f) => f.round === 6 || f.id.includes('_final_'));
      if (fin.length > 0 && fin.every((f) => f.played)) {
        const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
        if (winners[0]) registerTitle(compId, compName, winners[0], undefined, losers[0]);
      }
    }
  };

  advanceUefaLeagueCup(
    'champions',
    'champions_ko',
    `UEFA Champions League ${euroDisplayLabel}`,
    'championsStage',
    `${euroEndYr}-05-29`
  );

  // 6A. MUNDIAL DE CLUBES FIFA (32 clubes em 8 grupos · Jun-Jul · 4 em 4 anos)
  const munStage = nextSeason.mundialStage || 0;
  if (munStage === 1) {
    const munGroupFix = getCompFix('mundial');
    if (munGroupFix.length > 0 && munGroupFix.every((f) => f.played)) {
      const rows = nextSeason.standings['mundial'] || [];
      const groups = ['Grupo A', 'Grupo B', 'Grupo C', 'Grupo D', 'Grupo E', 'Grupo F', 'Grupo G', 'Grupo H'];
      const top1: string[] = [];
      const top2: string[] = [];
      groups.forEach((g) => {
        const sorted = sortStandingsRows(rows.filter((r) => r.groupName === g), clubsMap);
        if (sorted[0]) top1.push(sorted[0].clubId);
        if (sorted[1]) top2.push(sorted[1].clubId);
      });
      if (top1.length === 8 && top2.length === 8) {
        const r16Pairs: [string, string][] = [
          [top1[0], top2[1]],
          [top1[2], top2[3]],
          [top1[4], top2[5]],
          [top1[6], top2[7]],
          [top1[1], top2[0]],
          [top1[3], top2[2]],
          [top1[5], top2[4]],
          [top1[7], top2[6]],
        ];
        newFixtures.push(
          ...buildSingleLegTieFixtures(r16Pairs, {
            idPrefix: 'fix_mundial_r16',
            competitionId: 'mundial_ko',
            competitionName: `Mundial de Clubes ${americasYr} · Oitavas`,
            round: 2,
            roundLabel: 'Oitavas de Final · Jogo Único',
            date: minNextDate(`${americasYr}-06-27`, 3),
          })
        );
        nextSeason.mundialStage = 2;
      }
    }
  } else if (munStage >= 2 && munStage <= 4) {
    const stageFix = getCompFix('mundial_ko').filter((f) => f.round === munStage);
    if (stageFix.length > 0 && stageFix.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(stageFix, clubsMap);
      const nextR = munStage + 1;
      if (nextR === 3 && winners.length >= 8) {
        newFixtures.push(
          ...buildSingleLegTieFixtures(pairSequential(winners), {
            idPrefix: 'fix_mundial_qf',
            competitionId: 'mundial_ko',
            competitionName: `Mundial de Clubes ${americasYr} · Quartas`,
            round: 3,
            roundLabel: 'Quartas de Final · Jogo Único',
            date: minNextDate(`${americasYr}-07-03`, 4),
          })
        );
        nextSeason.mundialStage = 3;
      } else if (nextR === 4 && winners.length >= 4) {
        newFixtures.push(
          ...buildSingleLegTieFixtures(pairSequential(winners), {
            idPrefix: 'fix_mundial_sf',
            competitionId: 'mundial_ko',
            competitionName: `Mundial de Clubes ${americasYr} · Semifinais`,
            round: 4,
            roundLabel: 'Semifinais · Jogo Único',
            date: minNextDate(`${americasYr}-07-08`, 4),
          })
        );
        nextSeason.mundialStage = 4;
      } else if (nextR === 5 && winners.length >= 2) {
        newFixtures.push(
          ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
            idPrefix: 'fix_mundial_final',
            competitionId: 'mundial_ko',
            competitionName: `Mundial de Clubes ${americasYr} · Final`,
            round: 5,
            roundLabel: 'Final · Jogo Único',
            date: minNextDate(`${americasYr}-07-13`, 5),
          })
        );
        nextSeason.mundialStage = 5;
      }
    }
  } else if (munStage === 5) {
    const fin = getCompFix('mundial_ko').filter((f) => f.round === 5);
    if (fin.length > 0 && fin.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
      if (winners[0]) registerTitle('mundial', `Mundial de Clubes FIFA ${americasYr}`, winners[0], undefined, losers[0]);
    }
  }

  // 6B. COPA SUL-AMERICANA (Grupos Abr-Mai -> Oitavas Ago -> Quartas Set -> Semis Out -> Final Nov)
  const advance8GroupCup = (
    compId: string,
    koId: string,
    compName: string,
    stageField: 'sulAmericanaStage' | 'europaLeagueStage' | 'conferenceLeagueStage'
  ) => {
    const stage = nextSeason[stageField] || 0;
    if (stage === 1) {
      const groupFix = getCompFix(compId);
      if (groupFix.length > 0 && groupFix.every((f) => f.played)) {
        const rows = nextSeason.standings[compId] || [];
        const groups = ['Grupo A', 'Grupo B', 'Grupo C', 'Grupo D', 'Grupo E', 'Grupo F', 'Grupo G', 'Grupo H'];
        const top1: string[] = [];
        const top2: string[] = [];
        groups.forEach((g) => {
          const sorted = sortStandingsRows(rows.filter((r) => r.groupName === g), clubsMap);
          if (sorted[0]) top1.push(sorted[0].clubId);
          if (sorted[1]) top2.push(sorted[1].clubId);
        });
        if (top1.length === 8 && top2.length === 8) {
          const r16Pairs: [string, string][] = [
            [top2[1], top1[0]],
            [top2[0], top1[1]],
            [top2[3], top1[2]],
            [top2[2], top1[3]],
            [top2[5], top1[4]],
            [top2[4], top1[5]],
            [top2[7], top1[6]],
            [top2[6], top1[7]],
          ];
          const r16Leg1 = minNextDate(`${americasYr}-08-12`, 6);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(r16Pairs, {
              idPrefix: `fix_${koId}_r16`,
              competitionId: koId,
              competitionName: `${compName} · Oitavas`,
              round: 2,
              stageLabel: 'Oitavas de Final',
              leg1Date: r16Leg1,
              leg2Date: addDaysISO(r16Leg1, 7),
            })
          );
          nextSeason[stageField] = 2;
        }
      }
    } else if (stage >= 2 && stage <= 4) {
      const stageFix = getCompFix(koId).filter((f) => f.round === stage);
      if (stageFix.length > 0 && stageFix.every((f) => f.played)) {
        const { winners } = resolveKnockoutTies(stageFix, clubsMap);
        const nextR = stage + 1;
        if (nextR === 3 && winners.length >= 8) {
          const qfLeg1 = minNextDate(`${americasYr}-09-16`, 6);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(pairSequential(winners), {
              idPrefix: `fix_${koId}_qf`,
              competitionId: koId,
              competitionName: `${compName} · Quartas`,
              round: 3,
              stageLabel: 'Quartas de Final',
              leg1Date: qfLeg1,
              leg2Date: addDaysISO(qfLeg1, 7),
            })
          );
          nextSeason[stageField] = 3;
        } else if (nextR === 4 && winners.length >= 4) {
          const sfLeg1 = minNextDate(`${americasYr}-10-21`, 6);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures(pairSequential(winners), {
              idPrefix: `fix_${koId}_sf`,
              competitionId: koId,
              competitionName: `${compName} · Semifinais`,
              round: 4,
              stageLabel: 'Semifinais',
              leg1Date: sfLeg1,
              leg2Date: addDaysISO(sfLeg1, 7),
            })
          );
          nextSeason[stageField] = 4;
        } else if (nextR === 5 && winners.length >= 2) {
          newFixtures.push(
            ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
              idPrefix: `fix_${koId}_final`,
              competitionId: koId,
              competitionName: `${compName} · Final Única`,
              round: 5,
              roundLabel: 'Final Única · Campo Neutro',
              date: minNextDate(`${americasYr}-11-20`, 7),
            })
          );
          nextSeason[stageField] = 5;
        }
      }
    } else if (stage === 5) {
      const fin = getCompFix(koId).filter((f) => f.round === 5);
      if (fin.length > 0 && fin.every((f) => f.played)) {
        const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
        if (winners[0]) registerTitle(compId, compName, winners[0], undefined, losers[0]);
      }
    }
  };

  advance8GroupCup('sul_americana', 'sul_americana_ko', `Copa Sul-Americana ${americasYr}`, 'sulAmericanaStage');
  const isGroupedUel = (nextSeason.standings['europa_league'] || []).some((r) => Boolean(r.groupName));
  if (isGroupedUel) {
    advance8GroupCup('europa_league', 'europa_league_ko', `UEFA Europa League ${euroDisplayLabel}`, 'europaLeagueStage');
  } else {
    advanceUefaLeagueCup(
      'europa_league',
      'europa_league_ko',
      `UEFA Europa League ${euroDisplayLabel}`,
      'europaLeagueStage',
      `${euroEndYr}-05-20`
    );
  }
  const isGroupedUecl = (nextSeason.standings['conference_league'] || []).some((r) => Boolean(r.groupName));
  if (isGroupedUecl) {
    advance8GroupCup('conference_league', 'conference_league_ko', `UEFA Conference League ${euroDisplayLabel}`, 'conferenceLeagueStage');
  } else {
    advanceUefaLeagueCup(
      'conference_league',
      'conference_league_ko',
      `UEFA Conference League ${euroDisplayLabel}`,
      'conferenceLeagueStage',
      `${euroEndYr}-05-26`
    );
  }

  // 7. RECOPAS & SUPERCOPAS
  const recopaSingles: { id: string; name: string; stageField: 'supercopaBrasilStage' | 'recopaStage' | 'uefaSuperCupStage' }[] = [
    { id: 'supercopa_brasil', name: `Supercopa Rei ${americasYr}`, stageField: 'supercopaBrasilStage' },
    { id: 'recopa_sulamericana', name: `Recopa Sul-Americana ${americasYr}`, stageField: 'recopaStage' },
    { id: 'uefa_supercup', name: `Supercopa da UEFA ${euroDisplayLabel}`, stageField: 'uefaSuperCupStage' },
  ];
  recopaSingles.forEach((rc) => {
    if (championSet.has(rc.id)) return;
    const fin = getCompFix(rc.id);
    if (fin.length > 0 && fin.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
      if (winners[0]) {
        registerTitle(rc.id, rc.name, winners[0], undefined, losers[0]);
        nextSeason[rc.stageField] = 2;
      }
    }
  });

  // 8. PAULISTÃO SÉRIE A1 & SÉRIE A2 (Jan -> Mar)
  const advancePaulista = (
    compId: 'est_sp_a1' | 'est_sp_a2',
    koId: string,
    compName: string,
    stageField: 'paulistaA1Stage' | 'paulistaA2Stage'
  ) => {
    const stage = nextSeason[stageField] || 0;
    if (stage === 1) {
      const fix = getCompFix(compId);
      if (fix.length > 0 && fix.every((f) => f.played)) {
        const sorted = sortStandingsRows(nextSeason.standings[compId] || [], clubsMap);
        if (sorted.length >= 8) {
          const qfPairs: [string, string][] = [
            [sorted[0].clubId, sorted[7].clubId],
            [sorted[3].clubId, sorted[4].clubId],
            [sorted[1].clubId, sorted[6].clubId],
            [sorted[2].clubId, sorted[5].clubId],
          ];
          newFixtures.push(
            ...buildSingleLegTieFixtures(qfPairs, {
              idPrefix: `fix_${koId}_qf`,
              competitionId: koId,
              competitionName: `${compName} · Quartas`,
              round: 2,
              roundLabel: 'Quartas de Final · Jogo Único',
              date: minNextDate(`${americasYr}-02-28`, 4),
            })
          );
          nextSeason[stageField] = 2;
        }
      }
    } else if (stage === 2) {
      const qf = getCompFix(koId).filter((f) => f.round === 2);
      if (qf.length > 0 && qf.every((f) => f.played)) {
        const { winners } = resolveKnockoutTies(qf, clubsMap);
        if (winners.length >= 4) {
          newFixtures.push(
            ...buildSingleLegTieFixtures(pairSequential(winners), {
              idPrefix: `fix_${koId}_sf`,
              competitionId: koId,
              competitionName: `${compName} · Semifinais`,
              round: 3,
              roundLabel: 'Semifinais · Jogo Único',
              date: minNextDate(`${americasYr}-03-07`, 4),
            })
          );
          nextSeason[stageField] = 3;
        }
      }
    } else if (stage === 3) {
      const sf = getCompFix(koId).filter((f) => f.round === 3);
      if (sf.length > 0 && sf.every((f) => f.played)) {
        const { winners } = resolveKnockoutTies(sf, clubsMap);
        if (winners.length >= 2) {
          const finLeg1 = minNextDate(`${americasYr}-03-14`, 4);
          newFixtures.push(
            ...buildTwoLeggedTieFixtures([[winners[0], winners[1]]], {
              idPrefix: `fix_${koId}_fin`,
              competitionId: koId,
              competitionName: `${compName} · Final`,
              round: 4,
              stageLabel: 'Final',
              leg1Date: finLeg1,
              leg2Date: addDaysISO(finLeg1, 4),
            })
          );
          nextSeason[stageField] = 4;
        }
      }
    } else if (stage === 4) {
      const fin = getCompFix(koId).filter((f) => f.round === 4);
      if (fin.length > 0 && fin.every((f) => f.played)) {
        const { winners, losers } = resolveKnockoutTies(fin, clubsMap);
        if (winners[0]) registerTitle(compId, compName, winners[0], undefined, losers[0]);
      }
    }
  };

  advancePaulista('est_sp_a1', 'est_sp_a1_ko', `Paulistão Série A1 ${americasYr}`, 'paulistaA1Stage');
  advancePaulista('est_sp_a2', 'est_sp_a2_ko', `Paulistão Série A2 ${americasYr}`, 'paulistaA2Stage');

  // 9. ESTADUAIS ATIVOS (Jan -> Mar)
  ACTIVE_ESTADUAIS_CONFIG.forEach((est) => {
    if (championSet.has(est.id)) return;
    const estFullName = `${est.name} ${americasYr}`;
    const koId = `${est.id}_ko`;
    const koFixtures = getCompFix(koId);
    if (koFixtures.length === 0) {
      const phase1 = getCompFix(est.id);
      if (phase1.length > 0 && phase1.every((f) => f.played)) {
        const sorted = sortStandingsRows(nextSeason.standings[est.id] || [], clubsMap);
        if (sorted.length >= 4) {
          newFixtures.push(
            ...buildSingleLegTieFixtures(
              [
                [sorted[0].clubId, sorted[3].clubId],
                [sorted[1].clubId, sorted[2].clubId],
              ],
              {
                idPrefix: `fix_${koId}_sf`,
                competitionId: koId,
                competitionName: `${estFullName} · Semifinais`,
                round: 2,
                roundLabel: 'Semifinais · Jogo Único',
                date: minNextDate(`${americasYr}-03-01`, 4),
              }
            )
          );
        }
      }
    } else {
      const finalFix = koFixtures.filter((f) => f.round === 3);
      if (finalFix.length === 0) {
        const sfFix = koFixtures.filter((f) => f.round === 2);
        if (sfFix.length > 0 && sfFix.every((f) => f.played)) {
          const { winners } = resolveKnockoutTies(sfFix, clubsMap);
          if (winners.length >= 2) {
            const estFinLeg1 = minNextDate(`${americasYr}-03-11`, 4);
            newFixtures.push(
              ...buildTwoLeggedTieFixtures([[winners[0], winners[1]]], {
                idPrefix: `fix_${koId}_fin`,
                competitionId: koId,
                competitionName: `${estFullName} · Final`,
                round: 3,
                stageLabel: 'Final Estadual',
                leg1Date: estFinLeg1,
                leg2Date: addDaysISO(estFinLeg1, 4),
              })
            );
          }
        }
      } else if (finalFix.every((f) => f.played)) {
        const { winners, losers } = resolveKnockoutTies(finalFix, clubsMap);
        if (winners[0]) registerTitle(est.id, estFullName, winners[0], undefined, losers[0]);
      }
    }
  });

  // 10. COPAS NACIONAIS DE TODAS AS LIGAS (Alinhadas por Hemisfério)
  const nextNationalCupsStage = { ...(nextSeason.nationalCupsStage || {}) };
  NATIONAL_CUPS_CONFIG.forEach((cup) => {
    if (championSet.has(cup.id)) return;
    const cupFix = getCompFix(cup.id);
    if (cupFix.length === 0) return;
    const currentRound =
      nextNationalCupsStage[cup.id] || Math.max(...cupFix.map((f) => f.round));
    const roundFix = cupFix.filter((f) => f.round === currentRound);
    if (roundFix.length > 0 && roundFix.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(roundFix, clubsMap);
      const isEuroCup = isEuroSaudiCompetition(cup.id);
      const cupTitleYr = isEuroCup ? euroDisplayLabel : String(americasYr);
      if (winners.length === 1) {
        registerTitle(cup.id, `${cup.name} ${cupTitleYr}`, winners[0], undefined, losers[0]);
      } else if (winners.length >= 2) {
        const nextRound = currentRound + 1;
        const label =
          winners.length === 2
            ? 'Final · Jogo Único'
            : winners.length <= 4
              ? 'Semifinais · Jogo Único'
              : 'Quartas de Final · Jogo Único';
        let nextCupDate = addDaysISO(refDate, 18);
        if (isEuroCup) {
          if (winners.length === 2) {
            nextCupDate = minNextDate(`${euroEndYr}-05-15`, 6);
          } else if (isSpringEuroSprint) {
            nextCupDate = addDaysISO(refDate, 10);
          } else {
            const candidate = addDaysISO(refDate, 28);
            const cap = `${euroEndYr}-05-01`;
            nextCupDate = candidate > cap ? minNextDate(cap, 7) : candidate;
          }
        } else if (cup.countryId === 'usa') {
          nextCupDate = winners.length === 2 ? minNextDate(`${americasYr}-09-16`, 7) : addDaysISO(refDate, 21);
        } else if (cup.countryId === 'wor') {
          nextCupDate = winners.length === 2 ? minNextDate(`${americasYr}-10-14`, 7) : addDaysISO(refDate, 21);
        } else {
          nextCupDate = winners.length === 2 ? minNextDate(`${americasYr}-11-15`, 7) : addDaysISO(refDate, 24);
        }
        newFixtures.push(
          ...buildSingleLegTieFixtures(pairSequential(winners), {
            idPrefix: `fix_${cup.id}_r${nextRound}`,
            competitionId: cup.id,
            competitionName: cup.name,
            round: nextRound,
            roundLabel: label,
            date: nextCupDate,
          })
        );
        nextNationalCupsStage[cup.id] = nextRound;
      }
    }
  });
  nextSeason.nationalCupsStage = nextNationalCupsStage;

  // 11. COPA INTERCONTINENTAL DA FIFA (Dezembro · Semifinais -> Final)
  const icStage = nextSeason.intercontinentalStage || 0;
  if (icStage === 0) {
    const usaChampRec = championRecords.find((r) => r.competitionId === 'usa_1')?.clubId;
    const libChampRec = championRecords.find((r) => r.competitionId === 'libertadores')?.clubId;
    const ksaChampRec =
      championRecords.find((r) => r.competitionId === 'ksa_1')?.clubId ||
      nextSeason.lastSeasonChampions?.ksa_1;
    const uclChampRec =
      championRecords.find((r) => r.competitionId === 'champions')?.clubId ||
      nextSeason.lastSeasonChampions?.ucl;
    const all4Ready = Boolean(usaChampRec && libChampRec && ksaChampRec && uclChampRec && refDate >= `${americasYr}-11-20`);
    const lateDateTrigger = refDate >= `${americasYr}-12-02`;

    if ((all4Ready || lateDateTrigger) && getCompFix('intercontinental').length === 0) {
      const usaChamp =
        usaChampRec ||
        sortStandingsRows(newStandings['usa_1'] || [], clubsMap)[0]?.clubId ||
        (clubsMap.has('mia') ? 'mia' : 'lafc');
      const libChamp =
        libChampRec ||
        (clubsMap.has('fla') ? 'fla' : clubsMap.has('pal') ? 'pal' : 'bot');
      const ksaChamp =
        ksaChampRec ||
        sortStandingsRows(newStandings['ksa_1'] || [], clubsMap)[0]?.clubId ||
        (clubsMap.has('aln') ? 'aln' : 'alh');
      const uclChamp =
        uclChampRec ||
        (clubsMap.has('rma') ? 'rma' : clubsMap.has('psg') ? 'psg' : 'mci');

      const icDate = minNextDate(`${americasYr}-12-09`, 2);
      newFixtures.push(
        ...buildSingleLegTieFixtures(
          [
            [usaChamp, libChamp],
            [ksaChamp, uclChamp],
          ],
          {
            idPrefix: 'fix_intercontinental_sf',
            competitionId: 'intercontinental',
            competitionName: `Copa Intercontinental FIFA ${americasYr}`,
            round: 1,
            roundLabel: 'Semifinal Única (MLS x Liberta · SPL x Champions)',
            date: icDate,
          }
        )
      );
      nextSeason.intercontinentalStage = 1;
      addedNews.push({
        id: `news_ic_open_${Date.now()}`,
        date: refDate,
        category: 'Competição',
        title: `Chaveamento definido na Copa Intercontinental FIFA ${americasYr}!`,
        summary: `Semifinais em jogo único: ${clubsMap.get(usaChamp)?.shortName || usaChamp} (MLS) x ${clubsMap.get(libChamp)?.shortName || libChamp} (Liberta) e ${clubsMap.get(ksaChamp)?.shortName || ksaChamp} (SPL) x ${clubsMap.get(uclChamp)?.shortName || uclChamp} (Champions).`,
        read: false,
      });
    }
  } else if (icStage === 1) {
    const r1 = getCompFix('intercontinental').filter((f) => f.round === 1);
    if (r1.length > 0 && r1.every((f) => f.played)) {
      const { winners } = resolveKnockoutTies(r1, clubsMap);
      if (winners.length >= 2) {
        newFixtures.push(
          ...buildSingleLegTieFixtures([[winners[0], winners[1]]], {
            idPrefix: 'fix_intercontinental_final',
            competitionId: 'intercontinental',
            competitionName: `Copa Intercontinental FIFA ${americasYr}`,
            round: 2,
            roundLabel: 'Final · Jogo Único',
            date: minNextDate(`${americasYr}-12-13`, 4),
          })
        );
        nextSeason.intercontinentalStage = 2;
      }
    }
  } else if (icStage === 2) {
    const r2 = getCompFix('intercontinental').filter((f) => f.round === 2);
    if (r2.length > 0 && r2.every((f) => f.played)) {
      const { winners, losers } = resolveKnockoutTies(r2, clubsMap);
      if (winners[0]) {
        registerTitle('intercontinental', `Copa Intercontinental FIFA ${americasYr}`, winners[0], undefined, losers[0]);
        nextSeason.intercontinentalStage = 3;
      }
    }
  }

  if (newFixtures.length > 0) {
    nextSeason.fixtures = [...nextSeason.fixtures, ...newFixtures].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }
  nextSeason.standings = newStandings;
  nextSeason.championRecords = championRecords;
  nextSeason.careerChampionHistory = careerChampionHistory;

  return {
    seasonState: nextSeason,
    clubs: nextClubs,
    coach: nextCoach,
    humanCoaches: nextHumanCoaches,
    addedNews,
    generatedNewFixtures: newFixtures.length > 0,
  };
}

export function advanceCalendarToDate(
  save: CareerSave,
  seasonState: SeasonState,
  targetDate: string,
  skipMatchId?: string,
  options?: { skipSameDate?: boolean; skipMatchIds?: Iterable<string> }
): CareerSave {
  const skipMatchIdSet = new Set<string>(
    options?.skipMatchIds ? Array.from(options.skipMatchIds) : []
  );
  if (skipMatchId) skipMatchIdSet.add(skipMatchId);
  const prevDate = save.currentDate;
  const toEpochDays = (iso: string) => Math.floor(new Date(`${iso}T12:00:00Z`).getTime() / 86400000);
  const rawDayDiff = Math.max(0, toEpochDays(targetDate) - toEpochDays(prevDate));
  const daysElapsed = Math.max(1, rawDayDiff);
  const weeksCrossed = Math.max(0, Math.floor(toEpochDays(targetDate) / 7) - Math.floor(toEpochDays(prevDate) / 7));

  let currentSeason = seasonState;
  let currentClubs = save.clubs;
  // Sparse player update: recover fitness, injury days, and accumulated fatigue with calendar days
  let currentPlayers = save.players.map((p) => {
    const curFatigue = p.accumulatedFatigue ?? 0;
    if (p.fitness >= 100 && p.injuryDaysLeft <= 0 && curFatigue <= 0) return p;
    const fatigueDrop = rawDayDiff > 0 ? Math.round(rawDayDiff * 3.5) : 2;
    const nextFatigue = Math.max(0, curFatigue - fatigueDrop);
    return {
      ...p,
      fitness: Math.min(100, p.fitness + daysElapsed * 5),
      injuryDaysLeft: Math.max(0, p.injuryDaysLeft - daysElapsed),
      accumulatedFatigue: nextFatigue,
      fatigueRestMatches: nextFatigue < 25 ? 0 : p.fatigueRestMatches,
    };
  });
  let currentCoach = save.coach;
  let currentHumanCoaches = save.humanCoaches;
  let extraNews: NewsItem[] = [];

  const humanClubIdsSet = new Set(
    getHumanCoaches(save)
      .map((h) => h.currentClubId)
      .filter((id): id is string => Boolean(id))
  );

  // Process weekly sponsor income, club operating expenses (wages + staff + stadium/CT), and bank loan installments
  if (weeksCrossed > 0) {
    const weeklyDelta = new Map<string, number>();

    // Sum squad weekly wages in a single O(N) pass
    const squadWagesByClub = new Map<string, number>();
    for (let i = 0; i < currentPlayers.length; i++) {
      const p = currentPlayers[i];
      if (p.clubId) {
        squadWagesByClub.set(p.clubId, (squadWagesByClub.get(p.clubId) || 0) + (p.weeklySalary || 0));
      }
    }

    const humanStaffByClub = new Map<string, StaffMember[]>();
    getHumanCoaches(save).forEach((slot) => {
      if (!slot.currentClubId) return;
      humanStaffByClub.set(
        slot.currentClubId,
        slot.currentClubId === save.currentClubId ? save.staff : slot.staff
      );
    });

    if (currentSeason.activeSponsors) {
      Object.values(currentSeason.activeSponsors).forEach((spon) => {
        if (spon.weeklyIncome > 0) {
          weeklyDelta.set(spon.clubId, (weeklyDelta.get(spon.clubId) || 0) + spon.weeklyIncome * weeksCrossed);
        }
      });
    }

    // Deduct weekly club operating expenses (allows club budget to go negative / into debt)
    for (let i = 0; i < currentClubs.length; i++) {
      const c = currentClubs[i];
      if (c.divisionId === 'reserve_pool' && !humanClubIdsSet.has(c.id)) continue;
      const squadWages = squadWagesByClub.get(c.id) || 0;
      const exp = calculateClubWeeklyExpenses({
        club: c,
        squadWages,
        staff: humanStaffByClub.get(c.id),
      });
      if (humanClubIdsSet.has(c.id)) {
        weeklyDelta.set(c.id, (weeklyDelta.get(c.id) || 0) - exp.totalExpenses * weeksCrossed);
      } else {
        // AI clubs receive base TV/commercial revenue alongside operating costs
        const aiCommercialBase = Math.round(exp.totalExpenses * 0.88);
        const aiNetCost = exp.totalExpenses - aiCommercialBase;
        weeklyDelta.set(c.id, (weeklyDelta.get(c.id) || 0) - aiNetCost * weeksCrossed);
      }
    }

    if (currentSeason.bankLoans && currentSeason.bankLoans.length > 0) {
      const updatedLoans = currentSeason.bankLoans.map((loan) => {
        if (loan.status !== 'active' || loan.remainingAmount <= 0) return loan;
        const weeksRemaining = Math.max(1, loan.weeksTotal - loan.weeksPaid);
        const weeksCharged = Math.min(weeksCrossed, weeksRemaining);
        const payment = Math.min(loan.remainingAmount, loan.weeklyInstallment * weeksCharged);
        weeklyDelta.set(loan.clubId, (weeklyDelta.get(loan.clubId) || 0) - payment);
        const nextRemaining = Math.max(0, loan.remainingAmount - payment);
        const nextPaid = loan.weeksPaid + weeksCharged;
        const isDone = nextRemaining <= 0 || nextPaid >= loan.weeksTotal;
        if (isDone && humanClubIdsSet.has(loan.clubId)) {
          extraNews.push({
            id: `news_loan_paid_${loan.id}_${Date.now()}`,
            date: targetDate,
            category: 'Clube',
            title: `Empréstimo quitado: ${loan.planName}!`,
            summary: `Todas as parcelas junto ao ${loan.lenderName} foram pagas integralmente.`,
            read: false,
          });
        }
        return {
          ...loan,
          remainingAmount: isDone ? 0 : nextRemaining,
          weeksPaid: nextPaid,
          status: isDone ? ('paid' as const) : ('active' as const),
        };
      });
      currentSeason = { ...currentSeason, bankLoans: updatedLoans };
    }

    if (weeklyDelta.size > 0) {
      currentClubs = currentClubs.map((c) => {
        const d = weeklyDelta.get(c.id);
        if (!d) return c;
        const nextBudget = Math.round(c.budget + d);
        let nextConfidence = c.boardConfidence;

        if (humanClubIdsSet.has(c.id)) {
          if (c.budget >= 0 && nextBudget < 0) {
            extraNews.push({
              id: `news_debt_${c.id}_${Date.now()}`,
              date: targetDate,
              category: 'Clube',
              title: `Alerta Financeiro: ${c.shortName} entrou no vermelho!`,
              summary: `As despesas semanais deixaram o caixa negativo em ${formatCurrency(nextBudget)}. Considere vender atletas, assinar patrocínio ou recorrer ao Banco.`,
              read: false,
            });
          }
          if (nextBudget < -3_000_000) {
            nextConfidence = Math.max(15, nextConfidence - weeksCrossed);
          }
        }

        return { ...c, budget: nextBudget, boardConfidence: nextConfidence };
      });
    }
  }

  // Progress Youth Academy development on calendar advance (baseline passive growth)
  if (currentSeason.youthAcademy && save.currentClubId && currentSeason.youthAcademy[save.currentClubId]) {
    const devBoost = Math.max(1, Math.round(daysElapsed * 0.35));
    currentSeason = {
      ...currentSeason,
      youthAcademy: {
        ...currentSeason.youthAcademy,
        [save.currentClubId]: currentSeason.youthAcademy[save.currentClubId].map((yp) => ({
          ...yp,
          development: Math.min(100, yp.development + devBoost),
        })),
      },
    };
  }

  // Execute scheduled daily trainings & Folga (rest days) automatically across traversed dates
  if (rawDayDiff > 0 && humanClubIdsSet.size > 0) {
    const matchDatesByClub = new Map<string, Set<string>>();
    for (let i = 0; i < currentSeason.fixtures.length; i++) {
      const fx = currentSeason.fixtures[i];
      if (humanClubIdsSet.has(fx.homeClubId)) {
        let s = matchDatesByClub.get(fx.homeClubId);
        if (!s) {
          s = new Set<string>();
          matchDatesByClub.set(fx.homeClubId, s);
        }
        s.add(fx.date);
      }
      if (humanClubIdsSet.has(fx.awayClubId)) {
        let s = matchDatesByClub.get(fx.awayClubId);
        if (!s) {
          s = new Set<string>();
          matchDatesByClub.set(fx.awayClubId, s);
        }
        s.add(fx.date);
      }
    }

    const humanStaffByClub = new Map<string, StaffMember[]>();
    getHumanCoaches(save).forEach((slot) => {
      if (!slot.currentClubId) return;
      humanStaffByClub.set(
        slot.currentClubId,
        slot.currentClubId === save.currentClubId ? save.staff : slot.staff
      );
    });

    const nextSchedules = { ...(currentSeason.trainingSchedules || {}) };
    const nextYouthAcademy = { ...(currentSeason.youthAcademy || {}) };
    const nextTrainingByClub = { ...(currentSeason.trainingByClub || {}) };

    const maxAutoDays = Math.min(45, rawDayDiff);

    humanClubIdsSet.forEach((clubId) => {
      const schedule = getClubTrainingSchedule(currentSeason, clubId);
      const executedDates = { ...(schedule.executedDates || {}) };
      const clubMatchDates = matchDatesByClub.get(clubId);
      const staffList = humanStaffByClub.get(clubId) || save.staff;
      let clubYouth = nextYouthAcademy[clubId] || [];

      let trainDays = 0;
      let folgaDays = 0;
      const leveledUpSet = new Set<string>();
      const convertedList: string[] = [];
      let lastAutoFocus: import('../types/game').TrainingFocus | undefined;
      let lastAutoReport: string | undefined;

      for (let step = 1; step <= maxAutoDays; step++) {
        const dIso = addDaysISO(prevDate, step);
        if (executedDates[dIso]) continue;

        const hasMatchOnDate = Boolean(clubMatchDates?.has(dIso));
        const hadMatchYesterday = Boolean(clubMatchDates?.has(addDaysISO(dIso, -1)));
        const plan = resolveTrainingPlanForDate(schedule, dIso, hasMatchOnDate, hadMatchYesterday);

        if (plan === 'jogo') continue;

        if (plan === 'folga') {
          const restRes = applyFolgaRestDay({
            players: currentPlayers,
            youthPlayers: clubYouth,
            clubId,
          });
          currentPlayers = restRes.updatedPlayers;
          clubYouth = restRes.updatedYouthPlayers;
          executedDates[dIso] = 'folga';
          folgaDays += 1;
          lastAutoReport = restRes.report;
        } else {
          const trRes = executeWeeklyTrainingSession({
            players: currentPlayers,
            youthPlayers: clubYouth,
            clubId,
            focus: plan,
            focusPlayerIds: schedule.focusPlayerIds || [],
            staff: staffList,
            intensityMultiplier: 0.55,
          });
          currentPlayers = trRes.updatedPlayers;
          clubYouth = trRes.updatedYouthPlayers;
          executedDates[dIso] = plan;
          trainDays += 1;
          lastAutoFocus = plan;
          lastAutoReport = trRes.report;
          trRes.leveledUpNames.forEach((n) => leveledUpSet.add(n));
          trRes.convertedPositions.forEach((c) =>
            convertedList.push(`${c.playerName} (${c.from} → ${c.to})`)
          );
        }
      }

      // Prune executedDates to newest 60 entries to keep save compact
      const execKeys = Object.keys(executedDates).sort();
      if (execKeys.length > 60) {
        for (let k = 0; k < execKeys.length - 60; k++) {
          delete executedDates[execKeys[k]];
        }
      }

      nextSchedules[clubId] = {
        ...schedule,
        executedDates,
      };
      if (nextYouthAcademy[clubId]) {
        nextYouthAcademy[clubId] = clubYouth;
      }

      const curWeekState = getClubTrainingWeekState(currentSeason, clubId, targetDate, staffList);
      const summaryParts: string[] = [];
      if (trainDays > 0 || folgaDays > 0) {
        summaryParts.push(
          `Rotina automática concluída (${trainDays} treino(s) e ${folgaDays} folga(s)) para elenco + base.`
        );
      }
      if (leveledUpSet.size > 0) {
        summaryParts.push(`Evolução de OVR (+1): ${Array.from(leveledUpSet).join(', ')}.`);
      }
      if (convertedList.length > 0) {
        summaryParts.push(`Mudança de posição: ${convertedList.join(', ')}.`);
      }

      nextTrainingByClub[clubId] = {
        ...curWeekState,
        lastFocus: lastAutoFocus ?? curWeekState.lastFocus,
        lastReport: summaryParts.length > 0 ? summaryParts.join(' ') : lastAutoReport ?? curWeekState.lastReport,
      };

      if (
        clubId === save.currentClubId &&
        (leveledUpSet.size > 0 || convertedList.length > 0 || (daysElapsed >= 3 && trainDays > 0))
      ) {
        const clubShort =
          currentClubs.find((c) => c.id === clubId)?.shortName || 'Clube';
        const lastPlanLabel = lastAutoFocus ? TRAINING_DAY_PLAN_LABELS[lastAutoFocus] : 'Rotina';
        extraNews.push({
          id: `news_autotr_${clubId}_${Date.now()}`,
          date: targetDate,
          category: 'Clube',
          title: `CT ${clubShort}: ${trainDays} treino(s) (${lastPlanLabel}) e ${folgaDays} folga(s)`,
          summary: summaryParts.join(' '),
          read: false,
        });
      }
    });

    currentSeason = {
      ...currentSeason,
      trainingSchedules: nextSchedules,
      youthAcademy: nextYouthAcademy,
      trainingByClub: nextTrainingByClub,
    };
  }

  // Continuous AI control: maintain non-human clubs' sponsors, conditioning, young player XP, contract renewals, and emergency squad depth
  if (rawDayDiff > 0) {
    const aiMaint = runPeriodicAIClubMaintenance({
      clubs: currentClubs,
      players: currentPlayers,
      seasonState: currentSeason,
      targetDate,
      humanClubIds: humanClubIdsSet,
      daysElapsed,
      weeksCrossed,
    });
    currentClubs = aiMaint.clubs;
    currentPlayers = aiMaint.players;
    currentSeason = aiMaint.seasonState;
  }

  // Simulate in chronological passes so next-phase fixtures generated <= targetDate also run cleanly
  for (let pass = 0; pass < 3; pass++) {
    const pendingFixtures = currentSeason.fixtures
      .filter((f) => {
        if (f.played || skipMatchIdSet.has(f.id)) return false;
        return options?.skipSameDate ? f.date < targetDate : f.date <= targetDate;
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    if (pendingFixtures.length === 0 && pass > 0) break;

    if (pendingFixtures.length > 0) {
      const clubsMap = new Map<string, Club>();
      currentClubs.forEach((c) => clubsMap.set(c.id, c));

      const playersByClub = new Map<string, Player[]>();
      const playerByNameAndClub = new Map<string, Player>();
      for (let i = 0; i < currentPlayers.length; i++) {
        const p = currentPlayers[i];
        if (p.clubId) {
          let list = playersByClub.get(p.clubId);
          if (!list) {
            list = [];
            playersByClub.set(p.clubId, list);
          }
          list.push(p);
          playerByNameAndClub.set(`${p.clubId}::${p.name}`, p);
        }
      }
      playersByClub.forEach((list) => list.sort((a, b) => b.overall - a.overall));

      const humanTacticsByClub = new Map<string, { tactics: TacticsConfig; strength: StrengthSnapshot }>();
      getHumanCoaches(save).forEach((slot) => {
        if (!slot.currentClubId) return;
        const tacticsToUse =
          slot.currentClubId === save.currentClubId ? save.tactics : slot.tactics;
        humanTacticsByClub.set(slot.currentClubId, {
          tactics: tacticsToUse,
          strength: getStrengthFromUserTactics(tacticsToUse, currentPlayers),
        });
      });

      const userStrength =
        save.currentClubId && save.tactics
          ? humanTacticsByClub.get(save.currentClubId)?.strength ||
            getStrengthFromUserTactics(save.tactics, currentPlayers)
          : undefined;

      const nextFixtures = [...currentSeason.fixtures];
      const fixtureIdxById = new Map<string, number>();
      for (let i = 0; i < nextFixtures.length; i++) {
        fixtureIdxById.set(nextFixtures[i].id, i);
      }

      const nextStandings: Record<string, LeagueStandingRow[]> = { ...currentSeason.standings };
      const standingRowByDivAndClub = new Map<string, Map<string, LeagueStandingRow>>();
      const touchedDivisions = new Set<string>();

      const getDivRowMap = (compId: string) => {
        let map = standingRowByDivAndClub.get(compId);
        if (!map && nextStandings[compId]) {
          map = new Map<string, LeagueStandingRow>();
          const clonedRows = nextStandings[compId].map((r) => {
            const copy = { ...r, form: [...r.form] };
            map!.set(copy.clubId, copy);
            return copy;
          });
          nextStandings[compId] = clonedRows;
          standingRowByDivAndClub.set(compId, map);
        }
        return map;
      };

      const nextPlayerStats = { ...currentSeason.playerStats };
      const nextCompPlayerStats: Record<string, Record<string, import('../types/game').PlayerSeasonStats>> = {};
      Object.entries(currentSeason.competitionPlayerStats || {}).forEach(([k, v]) => {
        nextCompPlayerStats[k] = { ...v };
      });
      const clubBudgetDelta = new Map<string, number>();
      const clubMatchPlayedCount = new Map<string, number>();

      for (const fx of pendingFixtures) {
        const done = simulateMatchInstant(
          fx,
          currentClubs,
          currentPlayers,
          save.currentClubId,
          save.tactics,
          clubsMap,
          playersByClub,
          userStrength,
          humanTacticsByClub
        );

        const isHumanMatch =
          humanClubIdsSet.has(done.homeClubId) || humanClubIdsSet.has(done.awayClubId);

        const fIdx = fixtureIdxById.get(fx.id);
        if (fIdx !== undefined) {
          nextFixtures[fIdx] = !isHumanMatch && done.events ? { ...done, events: undefined } : done;
        }

        const hg = done.homeGoals ?? 0;
        const ag = done.awayGoals ?? 0;

        if (done.competitionKind === 'league' && nextStandings[done.competitionId]) {
          const rowMap = getDivRowMap(done.competitionId);
          if (rowMap) {
            touchedDivisions.add(done.competitionId);
            const homeRow = rowMap.get(done.homeClubId);
            const awayRow = rowMap.get(done.awayClubId);
            if (homeRow) {
              const win = hg > ag ? 1 : 0;
              const draw = hg === ag ? 1 : 0;
              const loss = hg < ag ? 1 : 0;
              const res: 'V' | 'E' | 'D' = win ? 'V' : draw ? 'E' : 'D';
              homeRow.played += 1;
              homeRow.wins += win;
              homeRow.draws += draw;
              homeRow.losses += loss;
              homeRow.goalsFor += hg;
              homeRow.goalsAgainst += ag;
              homeRow.points += win * 3 + draw;
              homeRow.form = [...homeRow.form, res].slice(-5);
            }
            if (awayRow) {
              const win = ag > hg ? 1 : 0;
              const draw = ag === hg ? 1 : 0;
              const loss = ag < hg ? 1 : 0;
              const res: 'V' | 'E' | 'D' = win ? 'V' : draw ? 'E' : 'D';
              awayRow.played += 1;
              awayRow.wins += win;
              awayRow.draws += draw;
              awayRow.losses += loss;
              awayRow.goalsFor += ag;
              awayRow.goalsAgainst += hg;
              awayRow.points += win * 3 + draw;
              awayRow.form = [...awayRow.form, res].slice(-5);
            }
          }
        }

        recordFixturePlayerStats(
          nextPlayerStats,
          nextCompPlayerStats,
          done,
          playersByClub,
          playerByNameAndClub
        );

        if (done.ticketRevenue) {
          clubBudgetDelta.set(
            done.homeClubId,
            (clubBudgetDelta.get(done.homeClubId) || 0) + done.ticketRevenue
          );
        }
        const homeSponsorMatch = currentSeason.activeSponsors?.[done.homeClubId]?.perMatchIncome || 0;
        const awaySponsorMatch = currentSeason.activeSponsors?.[done.awayClubId]?.perMatchIncome || 0;
        if (homeSponsorMatch > 0) {
          clubBudgetDelta.set(
            done.homeClubId,
            (clubBudgetDelta.get(done.homeClubId) || 0) + homeSponsorMatch
          );
        }
        if (awaySponsorMatch > 0) {
          clubBudgetDelta.set(
            done.awayClubId,
            (clubBudgetDelta.get(done.awayClubId) || 0) + awaySponsorMatch
          );
        }
        clubMatchPlayedCount.set(done.homeClubId, (clubMatchPlayedCount.get(done.homeClubId) || 0) + 1);
        clubMatchPlayedCount.set(done.awayClubId, (clubMatchPlayedCount.get(done.awayClubId) || 0) + 1);
      }

      touchedDivisions.forEach((compId) => {
        nextStandings[compId] = sortStandingsRows(nextStandings[compId], clubsMap);
      });

      if (clubBudgetDelta.size > 0) {
        currentClubs = currentClubs.map((c) => {
          const delta = clubBudgetDelta.get(c.id);
          return delta ? { ...c, budget: c.budget + delta } : c;
        });
      }

      if (clubMatchPlayedCount.size > 0) {
        const passPerfDelta = new Map<string, { goals: number; assists: number }>();
        const playedFixturesInPass: MatchFixture[] = [];
        for (const fx of pendingFixtures) {
          const idx = fixtureIdxById.get(fx.id);
          const doneFx = idx !== undefined ? nextFixtures[idx] : undefined;
          if (doneFx) playedFixturesInPass.push(doneFx);
          for (const ev of doneFx?.events || []) {
            if (ev.type === 'goal') {
              const scorer = playerByNameAndClub.get(`${ev.clubId}::${ev.playerName}`);
              if (scorer) {
                const cur = passPerfDelta.get(scorer.id) || { goals: 0, assists: 0 };
                passPerfDelta.set(scorer.id, { ...cur, goals: cur.goals + 1 });
              }
              if (ev.assistName) {
                const assister = playerByNameAndClub.get(`${ev.clubId}::${ev.assistName}`);
                if (assister) {
                  const curA = passPerfDelta.get(assister.id) || { goals: 0, assists: 0 };
                  passPerfDelta.set(assister.id, { ...curA, assists: curA.assists + 1 });
                }
              }
            }
          }
        }
        const humanTacticsPlainMap = new Map<string, TacticsConfig>();
        humanTacticsByClub.forEach((val, key) => humanTacticsPlainMap.set(key, val.tactics));
        const postMatchPlayers = applyPostMatchDisciplinaryAndFatigue(
          currentPlayers,
          playedFixturesInPass,
          humanTacticsPlainMap
        );
        currentPlayers = evolvePlayersAfterMatches(
          postMatchPlayers,
          clubMatchPlayedCount,
          passPerfDelta,
          pass === 0 ? daysElapsed : 0
        );
      } else if (pass === 0 && daysElapsed > 0) {
        currentPlayers = evolvePlayersAfterMatches(
          currentPlayers,
          new Map<string, number>(),
          undefined,
          daysElapsed
        );
      }

      currentSeason = {
        ...currentSeason,
        fixtures: nextFixtures,
        standings: nextStandings,
        playerStats: nextPlayerStats,
        competitionPlayerStats: nextCompPlayerStats,
      };
    } else if (pass === 0 && daysElapsed > 0) {
      currentPlayers = evolvePlayersAfterMatches(
        currentPlayers,
        new Map<string, number>(),
        undefined,
        daysElapsed
      );
    }

    const progressed = progressSeasonCompetitions(
      { ...save, coach: currentCoach, humanCoaches: currentHumanCoaches },
      currentSeason,
      currentClubs,
      targetDate
    );
    currentSeason = progressed.seasonState;
    currentClubs = progressed.clubs;
    currentCoach = progressed.coach;
    currentHumanCoaches = progressed.humanCoaches;
    if (progressed.addedNews.length > 0) {
      extraNews = [...progressed.addedNews, ...extraNews];
    }

    if (!progressed.generatedNewFixtures) break;
  }

  // Weekly AI market rotation + players requesting to leave
  const marketHumanClubIds = new Set<string>();
  const marketHumanStarterIds = new Set<string>();
  if (save.currentClubId) marketHumanClubIds.add(save.currentClubId);
  (save.tactics?.starters || []).forEach((s) => marketHumanStarterIds.add(s.playerId));
  (currentHumanCoaches || []).forEach((hc) => {
    if (hc.currentClubId) marketHumanClubIds.add(hc.currentClubId);
    (hc.tactics?.starters || []).forEach((s) => marketHumanStarterIds.add(s.playerId));
  });

  const marketResult = runWeeklyMarketAndTransferRequests({
    clubs: currentClubs,
    players: currentPlayers,
    seasonState: currentSeason,
    targetDate,
    humanClubIds: marketHumanClubIds,
    userClubId: save.currentClubId,
    humanStarterIds: marketHumanStarterIds,
  });
  currentClubs = marketResult.clubs;
  currentPlayers = marketResult.players;
  currentSeason = marketResult.seasonState;
  if (marketResult.addedNews.length > 0) {
    extraNews = [...marketResult.addedNews, ...extraNews];
  }

  let incomingOffers = currentSeason.incomingOffers;
  if (save.currentClubId && incomingOffers.length < 3) {
    const userClubObj = currentClubs.find((c) => c.id === save.currentClubId);
    const userSquad = currentPlayers.filter((p) => p.clubId === save.currentClubId);
    const hotTargets = userSquad.filter(
      (p) => Boolean(p.transferRequest) || currentSeason.transferListedIds.includes(p.id)
    );
    const offerChance = hotTargets.length > 0 ? 0.78 : 0.42;
    if (userSquad.length > 16 && Math.random() < offerChance) {
      const targetPlayer =
        hotTargets[Math.floor(Math.random() * hotTargets.length)] ||
        [...userSquad].sort((a, b) => b.overall - a.overall)[
          Math.floor(Math.random() * Math.min(8, userSquad.length))
        ];
      const buyerPool = currentClubs.filter(
        (c) =>
          c.id !== save.currentClubId &&
          c.divisionId !== 'reserve_pool' &&
          !userClubObj?.rivals.includes(c.id) &&
          c.budget > (targetPlayer?.marketValue || 0) * 0.9
      );
      if (
        targetPlayer &&
        buyerPool.length > 0 &&
        !incomingOffers.some((o) => o.playerId === targetPlayer.id)
      ) {
        const buyer = buyerPool[Math.floor(Math.random() * Math.min(14, buyerPool.length))];
        const multiplier = targetPlayer.transferRequest
          ? 0.92
          : currentSeason.transferListedIds.includes(targetPlayer.id)
            ? 0.95
            : 1.12;
        incomingOffers = [
          {
            id: `offer_${Date.now()}_${targetPlayer.id}`,
            date: targetDate,
            playerId: targetPlayer.id,
            playerName: targetPlayer.name,
            buyerClubId: buyer.id,
            buyerClubName: buyer.name,
            offerAmount: Math.max(
              50_000,
              Math.round((targetPlayer.marketValue * multiplier) / 50000) * 50000
            ),
          },
          ...incomingOffers,
        ];
      }
    }
  }

  currentSeason = {
    ...currentSeason,
    incomingOffers,
  };

  let resultSave: CareerSave = {
    ...save,
    currentDate: targetDate,
    clubs: currentClubs,
    players: currentPlayers,
    coach: currentCoach,
    humanCoaches: currentHumanCoaches,
    news: [...extraNews, ...save.news].slice(0, 35),
    seasonState: currentSeason,
  };

  // Auto-rollover independent hemisphere tracks on real-world calendar boundaries
  const targetYr = Number(targetDate.slice(0, 4)) || 2027;
  const curAmYr = resultSave.seasonState?.americasYear || resultSave.seasonState?.seasonYear || 2027;
  const curEuEndYr = resultSave.seasonState?.euroEndYear || curAmYr;

  if (curEuEndYr <= targetYr && targetDate >= `${curEuEndYr}-06-25`) {
    resultSave = rolloverTrackSeason(resultSave, 'euro_saudi', { advanceDateToStart: false });
  }
  if (curAmYr < targetYr && targetDate >= `${targetYr}-01-06`) {
    resultSave = rolloverTrackSeason(resultSave, 'americas_world', { advanceDateToStart: false });
  }

  return resultSave;
}

export function buildMatchNewsSummary(fixture: MatchFixture, home: Club, away: Club): string {
  const penTxt =
    fixture.penaltyWinnerClubId &&
    fixture.homePenalties !== undefined &&
    fixture.awayPenalties !== undefined
      ? ` (${fixture.homePenalties}x${fixture.awayPenalties} pên.)`
      : fixture.wentToExtraTime
        ? ' (após prorrogação)'
        : '';
  const revTxt = fixture.ticketRevenue ? ` · Renda: ${formatCurrency(fixture.ticketRevenue)}` : '';
  return `Placar final no ${home.stadiumName}: ${home.name} ${fixture.homeGoals} x ${fixture.awayGoals} ${away.name}${penTxt}${revTxt}`;
}
