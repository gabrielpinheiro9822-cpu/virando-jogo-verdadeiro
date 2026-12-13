import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  CircleDot,
  Crosshair,
  FastForward,
  LayoutGrid,
  ListChecks,
  Lock,
  Maximize2,
  Mic,
  Minimize2,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  Club,
  MatchEvent,
  MatchFixture,
  Player,
  SeasonState,
  TacticsConfig,
} from '../types/game';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import {
  getStrengthFromUserTactics,
  simulateMatchInstant,
} from '../engine/matchSimulator';
import { resolveClubManager } from '../data/realYouthAndManagers2026';
import { getCompetitionCardRule, getRefereeForFixture } from '../data/referees';
import { isPlayerSuspendedForCompetition } from '../utils/financeAndTraining';
import { ClubBadge } from './ClubBadge';
import { HalftimeTacticsModal } from './HalftimeTacticsModal';
import { KitPreview } from './KitPreview';
import { OpponentScoutModal } from './OpponentScoutModal';
import { PenaltyShootoutModal } from './PenaltyShootoutModal';
import { computeLiveMatchTelemetry, TopElevenPitch } from './TopElevenPitch';

interface MatchDayModalProps {
  fixture: MatchFixture;
  clubs: Club[];
  players: Player[];
  userClubId: string;
  userCoachName?: string;
  userTactics: TacticsConfig;
  selectedKit: 'home' | 'away' | 'third';
  seasonState: SeasonState;
  currencySymbol: string;
  isHotseat2P?: boolean;
  humanClubIds?: string[];
  homeHumanCoachName?: string;
  awayHumanCoachName?: string;
  homeHumanTactics?: TacticsConfig;
  awayHumanTactics?: TacticsConfig;
  awaySelectedKit?: 'home' | 'away' | 'third';
  onChangeKit: (kit: 'home' | 'away' | 'third', clubId?: string) => void;
  onFinishMatch: (
    completed: MatchFixture,
    updatedTactics: TacticsConfig,
    openInterview?: boolean,
    simultaneousCompleted?: MatchFixture[],
    extraTacticsByClubId?: Record<string, TacticsConfig>
  ) => void;
}

type SimSpeed = 'paused' | '1x' | '2x' | '4x';
type MatchPhase =
  | 'PRE'
  | 'H1'
  | 'H1_ADDED'
  | 'HT'
  | 'H2'
  | 'H2_ADDED'
  | 'ET_PRE'
  | 'ET1'
  | 'ET_HT'
  | 'ET2'
  | 'PENALTIES'
  | 'FINISHED';

function getContrastTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65 ? '#0F172A' : '#FFFFFF';
}

function hexClose(a: string, b: string): boolean {
  const ca = a.replace('#', '');
  const cb = b.replace('#', '');
  if (ca.length !== 6 || cb.length !== 6) return false;
  const dist =
    Math.abs(parseInt(ca.slice(0, 2), 16) - parseInt(cb.slice(0, 2), 16)) +
    Math.abs(parseInt(ca.slice(2, 4), 16) - parseInt(cb.slice(2, 4), 16)) +
    Math.abs(parseInt(ca.slice(4, 6), 16) - parseInt(cb.slice(4, 6), 16));
  return dist < 130;
}

function formatClockDisplay(
  min: number,
  phase: MatchPhase,
  addedMin: number,
  hasPenalties: boolean
): string {
  if (phase === 'PRE') return 'Pré-jogo';
  if (phase === 'H1') return `${min}' - 1º tempo`;
  if (phase === 'H1_ADDED') return `45'+${addedMin} - Acrésc.`;
  if (phase === 'HT') return `45' - Intervalo`;
  if (phase === 'H2') return `${min}' - 2º tempo`;
  if (phase === 'H2_ADDED') return `90'+${addedMin} - Acrésc.`;
  if (phase === 'ET_PRE') return `90' - Prorrogação`;
  if (phase === 'ET1') return `${min}' - 1º T. Prorr.`;
  if (phase === 'ET_HT') return `105' - Int. Prorr.`;
  if (phase === 'ET2') return `${min}' - 2º T. Prorr.`;
  if (phase === 'PENALTIES') return 'Pênaltis';
  return hasPenalties ? 'Fim (Pênaltis)' : min > 90 ? `${min}' - Fim (Prorr.)` : "90' - Fim de jogo";
}

function formatEventMinute(ev: MatchEvent): string {
  return ev.addedMinute && ev.addedMinute > 0 ? `${ev.minute}+${ev.addedMinute}'` : `${ev.minute}'`;
}

function formatShortEvent(ev: MatchEvent): string {
  const half = ev.minute <= 45 ? '1º' : ev.minute <= 90 ? '2º' : 'PR';
  return `${ev.playerName} ${formatEventMinute(ev)} - ${half}`;
}

export const MatchDayModal: React.FC<MatchDayModalProps> = ({
  fixture,
  clubs,
  players,
  userClubId,
  userCoachName,
  userTactics,
  selectedKit,
  seasonState,
  currencySymbol,
  isHotseat2P = false,
  humanClubIds,
  homeHumanCoachName,
  awayHumanCoachName,
  homeHumanTactics,
  awayHumanTactics,
  awaySelectedKit,
  onChangeKit,
  onFinishMatch,
}) => {
  const clubsMap = useMemo(() => new Map(clubs.map((c) => [c.id, c])), [clubs]);
  const fallbackClubFor = (id: string): Club =>
    clubs[0] || {
      id,
      name: id,
      shortName: id.slice(0, 3).toUpperCase(),
      countryId: 'bra',
      divisionId: 'bra_a',
      city: '',
      stadiumName: 'Estádio',
      stadiumCapacity: 20000,
      fanbaseSize: 50,
      fanCount: 100000,
      budget: 1000000,
      wageBudgetWeekly: 50000,
      reputation: 65,
      crest: { shape: 'shield', pattern: 'solid', primaryColor: '#1E293B', secondaryColor: '#FFFFFF', accentColor: '#10B981' },
      kits: {
        home: { pattern: 'solid', primaryColor: '#1E293B', secondaryColor: '#FFFFFF', accentColor: '#10B981' },
        away: { pattern: 'solid', primaryColor: '#FFFFFF', secondaryColor: '#1E293B', accentColor: '#10B981' },
        third: { pattern: 'solid', primaryColor: '#0F172A', secondaryColor: '#10B981', accentColor: '#FFFFFF' },
      },
      isCustom: false,
      rivals: [],
      realTitles: [],
      simulatedTitles: [],
      boardExpectation: '',
      boardConfidence: 70,
      ticketPrice: 40,
    };
  const homeClub = clubsMap.get(fixture.homeClubId) || fallbackClubFor(fixture.homeClubId);
  const awayClub = clubsMap.get(fixture.awayClubId) || fallbackClubFor(fixture.awayClubId);
  const userIsHome = homeClub.id === userClubId;
  const hotseatActive = Boolean(isHotseat2P && homeHumanTactics && awayHumanTactics);
  const [activeControlSide, setActiveControlSide] = useState<'home' | 'away'>(
    userIsHome ? 'home' : 'away'
  );
  const controlledSide: 'home' | 'away' = hotseatActive
    ? activeControlSide
    : userIsHome
      ? 'home'
      : 'away';
  const controlledClub = controlledSide === 'home' ? homeClub : awayClub;
  const controlledOpponent = controlledSide === 'home' ? awayClub : homeClub;

  const [phase, setPhase] = useState<MatchPhase>('PRE');
  const [minute, setMinute] = useState(0);
  const [addedMinute, setAddedMinute] = useState(0);
  const [firstHalfAdded, setFirstHalfAdded] = useState(0);
  const [secondHalfAdded, setSecondHalfAdded] = useState(0);
  const [speed, setSpeed] = useState<SimSpeed>('paused');
  const lastActiveSpeedRef = useRef<'1x' | '2x' | '4x'>('1x');
  const [homeGoals, setHomeGoals] = useState(0);
  const [awayGoals, setAwayGoals] = useState(0);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const initHomeTactics = homeHumanTactics || userTactics;
  const initAwayTactics = awayHumanTactics || userTactics;
  const [homeMentality, setHomeMentality] = useState<TacticsConfig['mentality']>(
    initHomeTactics.mentality
  );
  const [awayMentality, setAwayMentality] = useState<TacticsConfig['mentality']>(
    initAwayTactics.mentality
  );
  const [homeLiveTactics, setHomeLiveTactics] = useState<TacticsConfig>(initHomeTactics);
  const [awayLiveTactics, setAwayLiveTactics] = useState<TacticsConfig>(initAwayTactics);
  const [homeSubsUsed, setHomeSubsUsed] = useState(0);
  const [awaySubsUsed, setAwaySubsUsed] = useState(0);
  const [homeSubbedOutIds, setHomeSubbedOutIds] = useState<string[]>([]);
  const [awaySubbedOutIds, setAwaySubbedOutIds] = useState<string[]>([]);

  const mentality = controlledSide === 'home' ? homeMentality : awayMentality;
  const setMentality = (m: TacticsConfig['mentality']) => {
    if (controlledSide === 'home') setHomeMentality(m);
    else setAwayMentality(m);
  };
  const liveTactics = controlledSide === 'home' ? homeLiveTactics : awayLiveTactics;
  const setLiveTactics = (next: TacticsConfig | ((prev: TacticsConfig) => TacticsConfig)) => {
    if (controlledSide === 'home') setHomeLiveTactics(next);
    else setAwayLiveTactics(next);
  };
  const subsUsed = controlledSide === 'home' ? homeSubsUsed : awaySubsUsed;
  const subbedOutIds = controlledSide === 'home' ? homeSubbedOutIds : awaySubbedOutIds;

  const [subOutId, setSubOutId] = useState<string | null>(null);
  const [selectedBenchId, setSelectedBenchId] = useState<string | null>(null);
  const [extraTimePlayed, setExtraTimePlayed] = useState(false);
  const [showTacticsModal, setShowTacticsModal] = useState(false);
  const [penaltyResult, setPenaltyResult] = useState<{
    homePenalties: number;
    awayPenalties: number;
    penaltyWinnerClubId: string;
  } | null>(null);
  const [dragBenchId, setDragBenchId] = useState<string | null>(null);
  const [dragStarterId, setDragStarterId] = useState<string | null>(null);
  const [dragHoverStarterId, setDragHoverStarterId] = useState<string | null>(null);
  const [dragHoverBenchId, setDragHoverBenchId] = useState<string | null>(null);
  const [showScoutModal, setShowScoutModal] = useState(false);
  const [boardCompFilter, setBoardCompFilter] = useState<string>('ALL');
  const [isFullscreenPitch, setIsFullscreenPitch] = useState(false);
  const yellowIdsRef = useRef<Set<string>>(new Set());
  const redIdsRef = useRef<Set<string>>(new Set());

  const referee = useMemo(() => getRefereeForFixture(fixture), [fixture]);
  const cardRule = useMemo(() => getCompetitionCardRule(fixture.competitionId), [fixture.competitionId]);

  const matchStarted = phase !== 'PRE';
  const finished = phase === 'FINISHED';
  const isHalftime = phase === 'HT';
  const maxSubs = extraTimePlayed ? 6 : 5;

  const isFinalMatch =
    /\bfinal\b/i.test(fixture.roundLabel) &&
    !/oitavas|quartas|semi/i.test(fixture.roundLabel);
  const isSingleLegDecisive =
    fixture.competitionKind === 'cup' && fixture.allowDraw === false;
  const isSecondLegDecisive =
    fixture.competitionKind === 'cup' && fixture.leg === 2;
  const isDecisiveKnockout = isSingleLegDecisive || isSecondLegDecisive;

  const leg1Fixture = useMemo(() => {
    if (!isSecondLegDecisive || !fixture.tieId) return undefined;
    return seasonState.fixtures.find(
      (f) => f.tieId === fixture.tieId && f.leg === 1 && f.played
    );
  }, [isSecondLegDecisive, fixture.tieId, seasonState.fixtures]);

  const isAggregateTied = (hg: number, ag: number): boolean => {
    if (!isDecisiveKnockout) return false;
    if (isSingleLegDecisive) return hg === ag;
    if (leg1Fixture) {
      const hAgg =
        hg +
        (leg1Fixture.homeClubId === homeClub.id
          ? leg1Fixture.homeGoals ?? 0
          : leg1Fixture.awayGoals ?? 0);
      const aAgg =
        ag +
        (leg1Fixture.homeClubId === awayClub.id
          ? leg1Fixture.homeGoals ?? 0
          : leg1Fixture.awayGoals ?? 0);
      return hAgg === aAgg;
    }
    return hg === ag;
  };

  useEffect(() => {
    if (!isFullscreenPitch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreenPitch(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreenPitch]);

  const kitLocked = matchStarted || minute > 0 || finished;

  const playerMap = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  const resolvedHomeCoachName = homeHumanCoachName || (userIsHome ? userCoachName : undefined);
  const resolvedAwayCoachName = awayHumanCoachName || (!userIsHome ? userCoachName : undefined);

  const homeManager = useMemo(
    () =>
      resolveClubManager(
        homeClub,
        (userIsHome || hotseatActive) && resolvedHomeCoachName
          ? {
              currentClubId: homeClub.id,
              coach: {
                name: resolvedHomeCoachName,
                nationality: 'Brasil',
                reputationScore: 70,
                careerStats: { titles: 0 },
              },
            }
          : null,
        seasonState
      ),
    [homeClub, userIsHome, hotseatActive, resolvedHomeCoachName, seasonState]
  );

  const awayManager = useMemo(
    () =>
      resolveClubManager(
        awayClub,
        (!userIsHome || hotseatActive) && resolvedAwayCoachName
          ? {
              currentClubId: awayClub.id,
              coach: {
                name: resolvedAwayCoachName,
                nationality: 'Brasil',
                reputationScore: 70,
                careerStats: { titles: 0 },
              },
            }
          : null,
        seasonState
      ),
    [awayClub, userIsHome, hotseatActive, resolvedAwayCoachName, seasonState]
  );

  // Pre-simulate all simultaneous AI-only unplayed matches on the exact same date once on modal mount
  // Never auto-simulate matches involving other human coaches so they can play them in turn!
  const simultaneousMatches = useMemo(() => {
    const protectedHumanClubs = new Set(
      humanClubIds && humanClubIds.length > 0 ? humanClubIds : [userClubId]
    );
    const sameDatePending = seasonState.fixtures.filter(
      (f) =>
        !f.played &&
        f.date === fixture.date &&
        f.id !== fixture.id &&
        !protectedHumanClubs.has(f.homeClubId) &&
        !protectedHumanClubs.has(f.awayClubId)
    );
    if (sameDatePending.length === 0) return [] as MatchFixture[];

    const playersByClub = new Map<string, Player[]>();
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (!p.clubId) continue;
      let arr = playersByClub.get(p.clubId);
      if (!arr) {
        arr = [];
        playersByClub.set(p.clubId, arr);
      }
      arr.push(p);
    }

    return sameDatePending.map((fx) =>
      simulateMatchInstant(
        fx,
        clubs,
        players,
        undefined,
        undefined,
        clubsMap,
        playersByClub
      )
    );
  }, [fixture.id]);

  const homeStartersList = useMemo(
    () =>
      homeLiveTactics.starters
        .map((s) => ({ slot: s, player: playerMap.get(s.playerId) }))
        .filter((x): x is { slot: typeof homeLiveTactics.starters[number]; player: Player } => Boolean(x.player)),
    [homeLiveTactics.starters, playerMap]
  );

  const awayStartersList = useMemo(
    () =>
      awayLiveTactics.starters
        .map((s) => ({ slot: s, player: playerMap.get(s.playerId) }))
        .filter((x): x is { slot: typeof awayLiveTactics.starters[number]; player: Player } => Boolean(x.player)),
    [awayLiveTactics.starters, playerMap]
  );

  const userStarters = controlledSide === 'home' ? homeStartersList : awayStartersList;

  const userBench = useMemo(
    () => liveTactics.benchIds.map((id) => playerMap.get(id)).filter((p): p is Player => Boolean(p)),
    [liveTactics.benchIds, playerMap]
  );

  const aiClub = userIsHome ? awayClub : homeClub;
  const userClubPlayers = useMemo(
    () => players.filter((p) => p.clubId === controlledClub.id),
    [players, controlledClub.id]
  );
  const aiClubPlayers = useMemo(
    () => players.filter((p) => p.clubId === controlledOpponent.id),
    [players, controlledOpponent.id]
  );
  const aiLineup = useMemo(() => {
    const oppRaw = players.filter((p) => p.clubId === aiClub.id);
    const sq = oppRaw
      .filter(
        (p) =>
          p.injuryDaysLeft <= 0 &&
          !isPlayerSuspendedForCompetition(p, fixture.competitionId) &&
          (p.fatigueRestMatches ?? 0) <= 0
      )
      .sort((a, b) => b.overall - a.overall);
    const fallbackSq =
      sq.length >= 11 ? sq : [...oppRaw].sort((a, b) => b.overall - a.overall);
    const gk = fallbackSq.find((p) => p.primaryPosition === 'GOL') || fallbackSq[0];
    const rest = fallbackSq.filter((p) => p.id !== gk?.id).slice(0, 10);
    return gk ? [gk, ...rest] : rest;
  }, [players, aiClub.id, fixture.competitionId]);

  const homeLineup = useMemo(
    () => (hotseatActive || userIsHome ? homeStartersList.map((x) => x.player) : aiLineup),
    [hotseatActive, userIsHome, homeStartersList, aiLineup]
  );
  const awayLineup = useMemo(
    () => (hotseatActive || !userIsHome ? awayStartersList.map((x) => x.player) : aiLineup),
    [hotseatActive, userIsHome, awayStartersList, aiLineup]
  );

  const attendance = useMemo(() => {
    const occ = Math.min(0.97, 0.45 + (homeClub.fanbaseSize + awayClub.reputation) / 250);
    return Math.round(homeClub.stadiumCapacity * occ);
  }, [homeClub, awayClub]);
  const ticketRevenue = attendance * homeClub.ticketPrice;

  const telemetry = useMemo(
    () =>
      computeLiveMatchTelemetry({
        homeClub,
        awayClub,
        userClubId: controlledClub.id,
        minute,
        homeGoals,
        awayGoals,
        mentality,
        events,
      }),
    [homeClub, awayClub, controlledClub.id, minute, homeGoals, awayGoals, mentality, events]
  );

  const simulateMinuteEvents = (nextMin: number, addedMin = 0) => {
    const activeHomeBase =
      hotseatActive || userIsHome
        ? getStrengthFromUserTactics({ ...homeLiveTactics, mentality: homeMentality }, players, homeMentality)
        : null;
    const activeAwayBase =
      hotseatActive || !userIsHome
        ? getStrengthFromUserTactics({ ...awayLiveTactics, mentality: awayMentality }, players, awayMentality)
        : null;

    const homePool = activeHomeBase ? activeHomeBase.lineup : aiLineup;
    const awayPool = activeAwayBase ? activeAwayBase.lineup : aiLineup;

    const activeHomeLineup = homePool.filter((p) => !redIdsRef.current.has(p.id));
    const activeAwayLineup = awayPool.filter((p) => !redIdsRef.current.has(p.id));
    const homeRedPenalty = Math.max(0, homePool.length - activeHomeLineup.length) * 4.5;
    const awayRedPenalty = Math.max(0, awayPool.length - activeAwayLineup.length) * 4.5;

    const aiAvgHome =
      activeHomeLineup.length > 0
        ? activeHomeLineup.reduce((s, p) => s + p.overall, 0) / activeHomeLineup.length
        : homeClub.reputation;
    const aiAvgAway =
      activeAwayLineup.length > 0
        ? activeAwayLineup.reduce((s, p) => s + p.overall, 0) / activeAwayLineup.length
        : awayClub.reputation;

    const homeOvr =
      (activeHomeBase
        ? activeHomeBase.att * 0.55 + activeHomeBase.mid * 0.45 - homeRedPenalty
        : aiAvgHome - homeRedPenalty) + 3;
    const awayOvr = activeAwayBase
      ? activeAwayBase.att * 0.55 + activeAwayBase.mid * 0.45 - awayRedPenalty
      : aiAvgAway - awayRedPenalty;
    const homeDef =
      (activeHomeBase
        ? activeHomeBase.def * 0.65 + activeHomeBase.gk * 0.35 - homeRedPenalty
        : aiAvgHome - homeRedPenalty) + 2;
    const awayDef = activeAwayBase
      ? activeAwayBase.def * 0.65 + activeAwayBase.gk * 0.35 - awayRedPenalty
      : aiAvgAway - awayRedPenalty;

    const pHomeGoal = Math.max(0.004, Math.min(0.036, 0.0135 + (homeOvr - awayDef) * 0.00075));
    const pAwayGoal = Math.max(0.004, Math.min(0.034, 0.0115 + (awayOvr - homeDef) * 0.00075));

    const newEvents: MatchEvent[] = [];
    let homeDelta = 0;
    let awayDelta = 0;

    const pickScorer = (list: Player[]) => {
      const safeList = list.length > 0 ? list : homePool.length > 0 ? homePool : awayPool;
      const weights = safeList.map((p) =>
        p.primaryPosition === 'ATA'
          ? 45
          : p.primaryPosition === 'PD' || p.primaryPosition === 'PE'
          ? 28
          : p.primaryPosition === 'MEI'
          ? 22
          : p.primaryPosition === 'GOL'
          ? 0.1
          : 7
      );
      const tot = weights.reduce((a, b) => a + b, 0) || 1;
      let r = Math.random() * tot;
      let chosen = safeList[0];
      for (let i = 0; i < safeList.length; i++) {
        r -= weights[i];
        if (r <= 0) {
          chosen = safeList[i];
          break;
        }
      }
      const pool = safeList.filter((p) => p.id !== chosen?.id && p.primaryPosition !== 'GOL');
      const assist =
        pool.length > 0 && Math.random() < 0.7
          ? pool[Math.floor(Math.random() * pool.length)]
          : undefined;
      return { scorer: chosen, assist };
    };

    if (Math.random() < pHomeGoal) {
      const { scorer, assist } = pickScorer(activeHomeLineup);
      if (scorer) {
        homeDelta += 1;
        newEvents.push({
          minute: nextMin,
          addedMinute: addedMin > 0 ? addedMin : undefined,
          type: 'goal',
          teamSide: 'home',
          clubId: homeClub.id,
          playerName: scorer.name,
          assistName: assist?.name,
          description: `GOL do ${homeClub.shortName}! ${scorer.name}${assist ? ` (assist. ${assist.name})` : ''}`,
        });
      }
    }

    if (Math.random() < pAwayGoal) {
      const { scorer, assist } = pickScorer(activeAwayLineup);
      if (scorer) {
        awayDelta += 1;
        newEvents.push({
          minute: nextMin,
          addedMinute: addedMin > 0 ? addedMin : undefined,
          type: 'goal',
          teamSide: 'away',
          clubId: awayClub.id,
          playerName: scorer.name,
          assistName: assist?.name,
          description: `GOL do ${awayClub.shortName}! ${scorer.name}${assist ? ` (assist. ${assist.name})` : ''}`,
        });
      }
    }

    const strictMult = 0.72 + referee.strictness * 0.055;
    if (newEvents.length === 0 && Math.random() < 0.036 * strictMult) {
      const side = Math.random() < 0.5 ? 'home' : 'away';
      const list = side === 'home' ? activeHomeLineup : activeAwayLineup;
      const targetClub = side === 'home' ? homeClub : awayClub;
      const p = list.length > 0 ? list[Math.floor(Math.random() * list.length)] : undefined;
      if (p) {
        const foulRoll = Math.random();
        if (foulRoll < 0.05 * strictMult) {
          // Vermelho direto
          redIdsRef.current.add(p.id);
          const susp = Math.random() < 0.2 ? 2 : Math.max(1, cardRule.directRedBanMatches || 1);
          newEvents.push({
            minute: nextMin,
            addedMinute: addedMin > 0 ? addedMin : undefined,
            type: 'red',
            suspensionMatches: susp,
            teamSide: side,
            clubId: targetClub.id,
            playerName: p.name,
            description: `Cartão vermelho direto! ${referee.name} expulsa ${p.name} (${targetClub.shortName}).`,
          });
        } else if (foulRoll < 0.58) {
          if (yellowIdsRef.current.has(p.id) && cardRule.twoYellowsIsRed) {
            redIdsRef.current.add(p.id);
            newEvents.push({
              minute: nextMin,
              addedMinute: addedMin > 0 ? addedMin : undefined,
              type: 'red',
              isSecondYellow: true,
              suspensionMatches: 1,
              teamSide: side,
              clubId: targetClub.id,
              playerName: p.name,
              description: `Segundo amarelo! ${referee.name} expulsa ${p.name} (${targetClub.shortName}).`,
            });
          } else {
            yellowIdsRef.current.add(p.id);
            newEvents.push({
              minute: nextMin,
              addedMinute: addedMin > 0 ? addedMin : undefined,
              type: 'yellow',
              teamSide: side,
              clubId: targetClub.id,
              playerName: p.name,
              description: `Cartão amarelo para ${p.name} (${targetClub.shortName}) — ${referee.name}.`,
            });
          }
        } else {
          newEvents.push({
            minute: nextMin,
            addedMinute: addedMin > 0 ? addedMin : undefined,
            type: 'chance',
            teamSide: side,
            clubId: targetClub.id,
            playerName: p.name,
            description: `Grande defesa! ${p.name} finaliza com perigo para o ${targetClub.shortName}.`,
          });
        }
      }
    }

    return { homeDelta, awayDelta, newEvents };
  };

  const applySpeed = (nextSpeed: SimSpeed) => {
    if (nextSpeed !== 'paused') {
      lastActiveSpeedRef.current = nextSpeed;
    }
    setSpeed(nextSpeed);
  };

  const tickMatchRef = useRef<() => void>(() => {});
  tickMatchRef.current = () => {
    if (phase === 'H1') {
      const nextMin = minute + 1;
      const { homeDelta, awayDelta, newEvents } = simulateMinuteEvents(nextMin, 0);
      if (homeDelta > 0) setHomeGoals((g) => g + homeDelta);
      if (awayDelta > 0) setAwayGoals((g) => g + awayDelta);
      if (newEvents.length > 0) setEvents((prev) => [...newEvents, ...prev]);
      setMinute(nextMin);
      if (nextMin >= 45) {
        const rolled = Math.max(
          1,
          Math.min(4, 1 + Math.floor(events.length / 4) + Math.floor(Math.random() * 3))
        );
        setFirstHalfAdded(rolled);
        setAddedMinute(0);
        setPhase('H1_ADDED');
      }
      return;
    }

    if (phase === 'H1_ADDED') {
      const nextAdd = addedMinute + 1;
      if (nextAdd <= firstHalfAdded) {
        const { homeDelta, awayDelta, newEvents } = simulateMinuteEvents(45, nextAdd);
        if (homeDelta > 0) setHomeGoals((g) => g + homeDelta);
        if (awayDelta > 0) setAwayGoals((g) => g + awayDelta);
        if (newEvents.length > 0) setEvents((prev) => [...newEvents, ...prev]);
        setAddedMinute(nextAdd);
      } else {
        setAddedMinute(0);
        setSpeed('paused');
        setPhase('HT');
        setIsFullscreenPitch(false);
        setShowTacticsModal(true);
      }
      return;
    }

    if (phase === 'H2') {
      const nextMin = minute + 1;
      const { homeDelta, awayDelta, newEvents } = simulateMinuteEvents(nextMin, 0);
      if (homeDelta > 0) setHomeGoals((g) => g + homeDelta);
      if (awayDelta > 0) setAwayGoals((g) => g + awayDelta);
      if (newEvents.length > 0) setEvents((prev) => [...newEvents, ...prev]);
      setMinute(nextMin);
      if (nextMin >= 90) {
        const rolled = Math.max(
          2,
          Math.min(6, 2 + Math.floor(events.length / 4) + Math.floor(Math.random() * 3))
        );
        setSecondHalfAdded(rolled);
        setAddedMinute(0);
        setPhase('H2_ADDED');
      }
      return;
    }

    if (phase === 'H2_ADDED') {
      const nextAdd = addedMinute + 1;
      if (nextAdd <= secondHalfAdded) {
        const { homeDelta, awayDelta, newEvents } = simulateMinuteEvents(90, nextAdd);
        if (homeDelta > 0) setHomeGoals((g) => g + homeDelta);
        if (awayDelta > 0) setAwayGoals((g) => g + awayDelta);
        if (newEvents.length > 0) setEvents((prev) => [...newEvents, ...prev]);
        setAddedMinute(nextAdd);
      } else {
        setAddedMinute(0);
        setSpeed('paused');
        if (isAggregateTied(homeGoals, awayGoals)) {
          if (isFinalMatch) {
            setExtraTimePlayed(true);
            setPhase('ET_PRE');
            setEvents((prev) => [
              {
                minute: 90,
                type: 'chance',
                teamSide: 'home',
                clubId: homeClub.id,
                playerName: 'Arbitragem',
                description: `Fim do tempo normal (${homeGoals}x${awayGoals}). Final segue para a Prorrogação (2x 15 min) com +1 substituição liberada!`,
              },
              ...prev,
            ]);
          } else {
            setIsFullscreenPitch(false);
            setPhase('PENALTIES');
          }
        } else {
          setPhase('FINISHED');
        }
      }
      return;
    }

    if (phase === 'ET1') {
      const nextMin = minute + 1;
      const { homeDelta, awayDelta, newEvents } = simulateMinuteEvents(nextMin, 0);
      if (homeDelta > 0) setHomeGoals((g) => g + homeDelta);
      if (awayDelta > 0) setAwayGoals((g) => g + awayDelta);
      if (newEvents.length > 0) setEvents((prev) => [...newEvents, ...prev]);
      setMinute(nextMin);
      if (nextMin >= 105) {
        setSpeed('paused');
        setPhase('ET_HT');
      }
      return;
    }

    if (phase === 'ET2') {
      const nextMin = minute + 1;
      const { homeDelta, awayDelta, newEvents } = simulateMinuteEvents(nextMin, 0);
      if (homeDelta > 0) setHomeGoals((g) => g + homeDelta);
      if (awayDelta > 0) setAwayGoals((g) => g + awayDelta);
      if (newEvents.length > 0) setEvents((prev) => [...newEvents, ...prev]);
      setMinute(nextMin);
      if (nextMin >= 120) {
        setSpeed('paused');
        if (isAggregateTied(homeGoals, awayGoals)) {
          setIsFullscreenPitch(false);
          setPhase('PENALTIES');
        } else {
          setPhase('FINISHED');
        }
      }
    }
  };

  useEffect(() => {
    const isRunningPhase =
      phase === 'H1' ||
      phase === 'H1_ADDED' ||
      phase === 'H2' ||
      phase === 'H2_ADDED' ||
      phase === 'ET1' ||
      phase === 'ET2';
    if (!isRunningPhase || speed === 'paused') return;
    // Calmer 1x normal speed (550ms/min), smooth 2x (210ms/min), brisk 4x (75ms/min)
    const ms = speed === '4x' ? 75 : speed === '2x' ? 210 : 550;
    const timer = window.setInterval(() => {
      tickMatchRef.current();
    }, ms);
    return () => window.clearInterval(timer);
  }, [phase, speed]);

  const handleStartMatch = () => {
    if (finished) return;
    setPhase('H1');
    applySpeed('1x');
  };

  const handleResumeFromPauseModal = () => {
    setShowTacticsModal(false);
    if (phase === 'HT') {
      setPhase('H2');
      applySpeed(lastActiveSpeedRef.current);
    } else if (phase === 'ET_PRE') {
      setPhase('ET1');
      applySpeed(lastActiveSpeedRef.current);
    } else if (phase === 'ET_HT') {
      setPhase('ET2');
      applySpeed(lastActiveSpeedRef.current);
    } else if (!finished && phase !== 'PRE' && phase !== 'PENALTIES') {
      applySpeed(lastActiveSpeedRef.current);
    }
  };

  const handleSimulateRemaining = () => {
    if (finished || phase === 'PENALTIES') return;
    setShowTacticsModal(false);
    setSpeed('paused');

    let curHg = homeGoals;
    let curAg = awayGoals;
    const accEvents: MatchEvent[] = [];

    const runStep = (m: number, add = 0) => {
      const res = simulateMinuteEvents(m, add);
      curHg += res.homeDelta;
      curAg += res.awayDelta;
      if (res.newEvents.length > 0) accEvents.unshift(...res.newEvents);
    };

    if (
      phase === 'PRE' ||
      phase === 'H1' ||
      phase === 'H1_ADDED' ||
      phase === 'HT' ||
      phase === 'H2' ||
      phase === 'H2_ADDED'
    ) {
      if (phase === 'PRE' || phase === 'H1') {
        for (let m = minute + 1; m <= 45; m++) runStep(m, 0);
        const h1Add = Math.max(2, firstHalfAdded || 2);
        for (let a = 1; a <= h1Add; a++) runStep(45, a);
        for (let m = 46; m <= 90; m++) runStep(m, 0);
        const h2Add = Math.max(3, secondHalfAdded || 4);
        for (let a = 1; a <= h2Add; a++) runStep(90, a);
      } else if (phase === 'H1_ADDED') {
        const h1Add = Math.max(2, firstHalfAdded || 2);
        for (let a = addedMinute + 1; a <= h1Add; a++) runStep(45, a);
        for (let m = 46; m <= 90; m++) runStep(m, 0);
        const h2Add = Math.max(3, secondHalfAdded || 4);
        for (let a = 1; a <= h2Add; a++) runStep(90, a);
      } else if (phase === 'HT' || phase === 'H2') {
        const startM = phase === 'HT' ? 46 : minute + 1;
        for (let m = startM; m <= 90; m++) runStep(m, 0);
        const h2Add = Math.max(3, secondHalfAdded || 4);
        for (let a = 1; a <= h2Add; a++) runStep(90, a);
      } else if (phase === 'H2_ADDED') {
        const h2Add = Math.max(3, secondHalfAdded || 4);
        for (let a = addedMinute + 1; a <= h2Add; a++) runStep(90, a);
      }

      setAddedMinute(0);
      setHomeGoals(curHg);
      setAwayGoals(curAg);

      if (isAggregateTied(curHg, curAg)) {
        if (isFinalMatch) {
          setExtraTimePlayed(true);
          for (let m = 91; m <= 120; m++) runStep(m, 0);
          setHomeGoals(curHg);
          setAwayGoals(curAg);
          setMinute(120);
          if (accEvents.length > 0) setEvents((prev) => [...accEvents, ...prev]);
          if (isAggregateTied(curHg, curAg)) {
            setIsFullscreenPitch(false);
            setPhase('PENALTIES');
          } else {
            setPhase('FINISHED');
          }
        } else {
          setMinute(90);
          if (accEvents.length > 0) setEvents((prev) => [...accEvents, ...prev]);
          setIsFullscreenPitch(false);
          setPhase('PENALTIES');
        }
      } else {
        setMinute(90);
        if (accEvents.length > 0) setEvents((prev) => [...accEvents, ...prev]);
        setPhase('FINISHED');
      }
      return;
    }

    // Simulating remaining from Extra Time
    const startEt = phase === 'ET_PRE' ? 91 : phase === 'ET_HT' ? 106 : minute + 1;
    for (let m = startEt; m <= 120; m++) runStep(m, 0);
    setAddedMinute(0);
    setHomeGoals(curHg);
    setAwayGoals(curAg);
    setMinute(120);
    if (accEvents.length > 0) setEvents((prev) => [...accEvents, ...prev]);
    if (isAggregateTied(curHg, curAg)) {
      setIsFullscreenPitch(false);
      setPhase('PENALTIES');
    } else {
      setPhase('FINISHED');
    }
  };

  const handleSubIn = (benchPlayer: Player, explicitOutId?: string) => {
    const targetOutId = explicitOutId || subOutId;
    if (
      !targetOutId ||
      subsUsed >= maxSubs ||
      finished ||
      phase === 'PENALTIES' ||
      subbedOutIds.includes(benchPlayer.id)
    ) {
      return;
    }
    const outPlayer = playerMap.get(targetOutId);
    const nextStarters = liveTactics.starters.map((s) =>
      s.playerId === targetOutId ? { ...s, playerId: benchPlayer.id } : s
    );
    const nextBench = liveTactics.benchIds.map((id) =>
      id === benchPlayer.id ? targetOutId : id
    );
    setLiveTactics({
      ...liveTactics,
      starters: nextStarters,
      benchIds: nextBench,
    });
    if (controlledSide === 'home') {
      setHomeSubbedOutIds((prev) => (prev.includes(targetOutId) ? prev : [...prev, targetOutId]));
      setHomeSubsUsed((c) => c + 1);
    } else {
      setAwaySubbedOutIds((prev) => (prev.includes(targetOutId) ? prev : [...prev, targetOutId]));
      setAwaySubsUsed((c) => c + 1);
    }
    setSubOutId(null);
    setSelectedBenchId(null);
    setDragBenchId(null);
    setDragStarterId(null);
    setDragHoverStarterId(null);
    setDragHoverBenchId(null);
    setEvents((prev) => [
      {
        minute,
        addedMinute: addedMinute > 0 ? addedMinute : undefined,
        type: 'sub',
        teamSide: controlledSide,
        clubId: controlledClub.id,
        playerName: benchPlayer.name,
        description: `Substituição no ${controlledClub.shortName}: entra ${benchPlayer.name} no lugar de ${outPlayer?.name || 'atleta'}.`,
      },
      ...prev,
    ]);
  };

  const handleConfirmFinish = (openInterview = false) => {
    const homeSavedTactics: TacticsConfig = { ...homeLiveTactics, mentality: homeMentality };
    const awaySavedTactics: TacticsConfig = { ...awayLiveTactics, mentality: awayMentality };
    const extraTacticsByClubId: Record<string, TacticsConfig> = hotseatActive
      ? {
          [homeClub.id]: homeSavedTactics,
          [awayClub.id]: awaySavedTactics,
        }
      : {
          [userClubId]: userIsHome ? homeSavedTactics : awaySavedTactics,
        };

    onFinishMatch(
      {
        ...fixture,
        played: true,
        homeGoals,
        awayGoals,
        homePenalties: penaltyResult?.homePenalties,
        awayPenalties: penaltyResult?.awayPenalties,
        penaltyWinnerClubId: penaltyResult?.penaltyWinnerClubId,
        wentToExtraTime: extraTimePlayed || undefined,
        attendance,
        ticketRevenue,
        refereeId: referee.id,
        refereeName: referee.name,
        refereeCountry: referee.nationality,
        refereeStrictness: referee.strictness,
        refereeStyle: referee.style,
        events: [...events].sort(
          (a, b) => a.minute - b.minute || (a.addedMinute ?? 0) - (b.addedMinute ?? 0)
        ),
      },
      extraTacticsByClubId[userClubId] || { ...liveTactics, mentality },
      openInterview,
      simultaneousMatches,
      extraTacticsByClubId
    );
  };

  // Group simultaneous matches (+ user's match) by competition & round for the live scoreboard
  const groupedLiveRound = useMemo(() => {
    const userLiveFixture: MatchFixture = {
      ...fixture,
      played: finished,
      homeGoals,
      awayGoals,
      attendance,
      events,
    };

    const allDayFixtures = [userLiveFixture, ...simultaneousMatches];
    const groupMap = new Map<
      string,
      {
        key: string;
        competitionId: string;
        competitionName: string;
        roundLabel: string;
        isUserCompetition: boolean;
        matches: MatchFixture[];
      }
    >();

    allDayFixtures.forEach((fx) => {
      const key = `${fx.competitionId}::${fx.roundLabel}`;
      let grp = groupMap.get(key);
      if (!grp) {
        grp = {
          key,
          competitionId: fx.competitionId,
          competitionName: fx.competitionName,
          roundLabel: fx.roundLabel,
          isUserCompetition: fx.competitionId === fixture.competitionId,
          matches: [],
        };
        groupMap.set(key, grp);
      }
      grp.matches.push(fx);
    });

    return Array.from(groupMap.values()).sort((a, b) => {
      if (a.isUserCompetition !== b.isUserCompetition) return a.isUserCompetition ? -1 : 1;
      return a.competitionName.localeCompare(b.competitionName, 'pt-BR');
    });
  }, [fixture, finished, homeGoals, awayGoals, attendance, events, simultaneousMatches]);

  const filteredGroups = useMemo(() => {
    if (boardCompFilter === 'ALL') return groupedLiveRound;
    return groupedLiveRound.filter((g) => g.competitionId === boardCompFilter);
  }, [groupedLiveRound, boardCompFilter]);

  const uClub = controlledClub;
  const oppClubObj = controlledOpponent;
  const controlledKitKey: 'home' | 'away' | 'third' =
    hotseatActive && controlledSide === 'away' && awaySelectedKit
      ? awaySelectedKit
      : selectedKit;
  const userActiveKit = uClub.kits[controlledKitKey] || uClub.kits.home;
  const oppActiveKit = hexClose(userActiveKit.primaryColor, oppClubObj.kits.home.primaryColor)
    ? oppClubObj.kits.away
    : oppClubObj.kits.home;
  const homeBarBg = homeClub.crest.primaryColor || '#1D4ED8';
  const homeBarText = getContrastTextColor(homeBarBg);
  const awayBarBg = awayClub.crest.primaryColor || '#DC2626';
  const awayBarText = getContrastTextColor(awayBarBg);

  const subbedOutSet = useMemo(() => new Set(subbedOutIds), [subbedOutIds]);

  const orderedBench = useMemo(() => {
    const active = userBench.filter((p) => !subbedOutSet.has(p.id));
    const exited = userBench.filter((p) => subbedOutSet.has(p.id));
    return [...active, ...exited];
  }, [userBench, subbedOutSet]);

  const getSuggestedOutStarter = (benchPlayer: Player): Player | null => {
    const sectorOf = (pos: string) =>
      pos === 'GOL'
        ? 'GK'
        : pos === 'ZAG' || pos === 'LD' || pos === 'LE'
          ? 'DEF'
          : pos === 'VOL' || pos === 'MC' || pos === 'MEI'
            ? 'MID'
            : 'ATT';
    const bSec = sectorOf(benchPlayer.primaryPosition);
    const sameSector = userStarters
      .filter((x) => sectorOf(x.slot.assignedRole) === bSec)
      .sort((a, b) => a.player.fitness - b.player.fitness || a.player.overall - b.player.overall);
    if (sameSector.length > 0) return sameSector[0].player;
    const outfield = userStarters
      .filter((x) => x.slot.assignedRole !== 'GOL')
      .sort((a, b) => a.player.fitness - b.player.fitness);
    return outfield[0]?.player || userStarters[0]?.player || null;
  };

  const renderSubstitutionsPanel = (maxHeightClass = 'max-h-[460px]') => {
    const subsDisabled = finished || phase === 'PENALTIES' || subsUsed >= maxSubs;
    const selectedBenchPlayer = selectedBenchId ? playerMap.get(selectedBenchId) : null;
    const selectedOutPlayer = subOutId ? playerMap.get(subOutId) : null;

    return (
      <div className="flex flex-col h-full min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-emerald-900/60 shrink-0">
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-400" />
              Substituição · {controlledClub.shortName} ({subsUsed}/{maxSubs})
            </h3>
            <p className="text-[11px] text-slate-400">
              {selectedBenchPlayer
                ? `Clique no titular para colocar ${selectedBenchPlayer.name}`
                : selectedOutPlayer
                  ? `Clique no reserva para entrar no lugar de ${selectedOutPlayer.name}`
                  : '1 clique no botão ⇄ ou arraste em qualquer direção.'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {hotseatActive && (
              <div className="inline-flex rounded border border-amber-400/50 bg-[#071A0F] p-0.5 text-[10px] font-bold">
                {(['home', 'away'] as const).map((sideKey) => {
                  const sc = sideKey === 'home' ? homeClub : awayClub;
                  const active = controlledSide === sideKey;
                  return (
                    <button
                      key={sideKey}
                      type="button"
                      onClick={() => {
                        setActiveControlSide(sideKey);
                        setSubOutId(null);
                        setSelectedBenchId(null);
                      }}
                      className={`rounded px-1.5 py-0.5 cursor-pointer ${
                        active ? 'bg-amber-400 text-slate-950' : 'text-amber-200 hover:bg-amber-500/20'
                      }`}
                    >
                      {sc.shortName}
                    </button>
                  );
                })}
              </div>
            )}
            {!finished && phase !== 'PENALTIES' && (
              <button
                type="button"
                onClick={() => {
                  if (speed !== 'paused') setSpeed('paused');
                  setShowTacticsModal(true);
                }}
                className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-900/60 cursor-pointer"
                title="Abrir tela completa de Escalação e Tática"
              >
                <LayoutGrid className="h-3 w-3" />
                Escalação
              </button>
            )}
            {(subOutId || selectedBenchId) && (
              <button
                type="button"
                onClick={() => {
                  setSubOutId(null);
                  setSelectedBenchId(null);
                }}
                className="text-[11px] font-semibold text-amber-400 hover:underline cursor-pointer"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>

        <div className={`mt-2.5 space-y-3 overflow-y-auto pr-1 ${maxHeightClass}`}>
          {/* Banco de Reservas first for rapid drag/click */}
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/90 px-1">
              Banco de Reservas ({orderedBench.filter((b) => !subbedOutSet.has(b.id)).length})
            </div>
            {orderedBench.length === 0 ? (
              <p className="text-[11px] text-slate-500 px-1 py-2">Sem atletas no banco.</p>
            ) : (
              orderedBench.map((bp) => {
                const isGk = bp.primaryPosition === 'GOL';
                const wasSubbedOut = subbedOutSet.has(bp.id);
                const rowDisabled = subsDisabled || wasSubbedOut;
                const canCompleteSubWithSelectedOut = Boolean(subOutId) && !rowDisabled;
                const isSelectedBench = selectedBenchId === bp.id;
                const isBenchDropTarget = dragHoverBenchId === bp.id && Boolean(dragStarterId);
                const suggestedTarget = !rowDisabled ? getSuggestedOutStarter(bp) : null;

                return (
                  <div
                    key={bp.id}
                    draggable={!rowDisabled}
                    onDragStart={(e) => {
                      if (rowDisabled) return;
                      e.dataTransfer.setData('text/plain', `bench:${bp.id}`);
                      e.dataTransfer.effectAllowed = 'move';
                      setDragBenchId(bp.id);
                    }}
                    onDragEnd={() => {
                      setDragBenchId(null);
                      setDragHoverStarterId(null);
                    }}
                    onDragOver={(e) => {
                      if (rowDisabled || !dragStarterId) return;
                      e.preventDefault();
                      if (dragHoverBenchId !== bp.id) setDragHoverBenchId(bp.id);
                    }}
                    onDragLeave={() => {
                      if (dragHoverBenchId === bp.id) setDragHoverBenchId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (rowDisabled) return;
                      const payload = e.dataTransfer.getData('text/plain');
                      const starterId = payload.startsWith('starter:')
                        ? payload.slice(8)
                        : dragStarterId;
                      setDragHoverBenchId(null);
                      setDragStarterId(null);
                      if (starterId) handleSubIn(bp, starterId);
                    }}
                    className={`w-full flex items-center justify-between gap-1 rounded-lg border px-2 py-1 text-xs transition-all ${
                      wasSubbedOut
                        ? 'border-slate-800/70 bg-[#0D1319] opacity-40'
                        : isBenchDropTarget
                          ? 'border-emerald-400 bg-emerald-500/20 ring-2 ring-emerald-400'
                          : canCompleteSubWithSelectedOut
                            ? 'border-emerald-500/60 bg-emerald-950/35 hover:bg-emerald-900/45'
                            : isSelectedBench
                              ? 'border-sky-400 bg-sky-950/40 ring-1 ring-sky-400'
                              : rowDisabled
                                ? 'border-slate-800 bg-[#121A22] opacity-50'
                                : 'border-slate-800 bg-[#121A22] hover:border-sky-400/50'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={rowDisabled}
                      onClick={() => {
                        if (rowDisabled) return;
                        if (subOutId) {
                          handleSubIn(bp, subOutId);
                        } else {
                          setSelectedBenchId((prev) => (prev === bp.id ? null : bp.id));
                        }
                      }}
                      className="flex flex-1 items-center gap-1.5 min-w-0 text-left cursor-pointer disabled:cursor-not-allowed"
                    >
                      <KitPreview
                        kit={userActiveKit}
                        hideLabel
                        size={20}
                        isGoalkeeper={isGk}
                        shirtNumber={bp.shirtNumber}
                      />
                      <span className="font-mono text-[10px] font-bold text-amber-400 w-7 text-left shrink-0">
                        {bp.primaryPosition}
                      </span>
                      <span className="truncate font-medium text-white">{bp.name}</span>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {wasSubbedOut ? 'Saiu' : `${bp.overall}`}
                      </span>
                      {!rowDisabled && suggestedTarget && !subOutId && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSubIn(bp, suggestedTarget.id);
                          }}
                          title={`Trocar rápido por ${suggestedTarget.name}`}
                          className="inline-flex items-center gap-0.5 rounded border border-emerald-500/45 bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 cursor-pointer"
                        >
                          <Zap className="h-2.5 w-2.5" />
                          {suggestedTarget.name.split(' ').slice(-1)[0]}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Titulares (Drop Targets & Quick Click) */}
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
              Em Campo (11)
            </div>
            {userStarters.map(({ slot, player }) => {
              const isSelectedOut = subOutId === player.id;
              const isDropTarget = dragHoverStarterId === player.id;
              const isGk = slot.assignedRole === 'GOL' || player.primaryPosition === 'GOL';
              const liveStamina = Math.max(
                28,
                Math.round(player.fitness - minute * (isGk ? 0.08 : 0.25))
              );
              const canCompleteWithBench = Boolean(selectedBenchId) && !subsDisabled;

              return (
                <button
                  key={player.id}
                  type="button"
                  draggable={!subsDisabled}
                  disabled={subsDisabled}
                  onDragStart={(e) => {
                    if (subsDisabled) return;
                    e.dataTransfer.setData('text/plain', `starter:${player.id}`);
                    e.dataTransfer.effectAllowed = 'move';
                    setDragStarterId(player.id);
                  }}
                  onDragEnd={() => {
                    setDragStarterId(null);
                    setDragHoverBenchId(null);
                  }}
                  onClick={() => {
                    if (subsDisabled) return;
                    if (selectedBenchId) {
                      const bp = playerMap.get(selectedBenchId);
                      if (bp) {
                        handleSubIn(bp, player.id);
                        return;
                      }
                    }
                    setSubOutId((prev) => (prev === player.id ? null : player.id));
                  }}
                  onDragOver={(e) => {
                    if (subsDisabled || !dragBenchId) return;
                    e.preventDefault();
                    if (dragHoverStarterId !== player.id) {
                      setDragHoverStarterId(player.id);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragHoverStarterId === player.id) {
                      setDragHoverStarterId(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (subsDisabled) return;
                    const payload = e.dataTransfer.getData('text/plain');
                    const droppedBenchId = payload.startsWith('bench:')
                      ? payload.slice(6)
                      : dragBenchId;
                    setDragHoverStarterId(null);
                    setDragBenchId(null);
                    const benchPlayer = droppedBenchId ? playerMap.get(droppedBenchId) : null;
                    if (benchPlayer) {
                      handleSubIn(benchPlayer, player.id);
                    }
                  }}
                  className={`w-full flex items-center justify-between rounded-lg border px-2 py-1 text-xs transition-all cursor-pointer disabled:opacity-50 ${
                    isDropTarget
                      ? 'border-emerald-400 bg-emerald-500/20 ring-2 ring-emerald-400'
                      : canCompleteWithBench
                        ? 'border-emerald-500/50 bg-emerald-950/25 hover:bg-emerald-900/35'
                        : isSelectedOut
                          ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400'
                          : 'border-slate-800 bg-[#121A22] hover:border-emerald-500/40'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <KitPreview
                      kit={userActiveKit}
                      hideLabel
                      size={20}
                      isGoalkeeper={isGk}
                      shirtNumber={player.shirtNumber}
                    />
                    <span className="font-mono text-[10px] font-bold text-emerald-400 w-7 text-left shrink-0">
                      {slot.assignedRole}
                    </span>
                    <span className="truncate font-medium text-white text-left">{player.name}</span>
                    {events.some((e) => e.clubId === controlledClub.id && e.playerName === player.name && e.type === 'red') ? (
                      <span title="Expulso" className="text-[11px]">🟥</span>
                    ) : events.some((e) => e.clubId === controlledClub.id && e.playerName === player.name && e.type === 'yellow') ? (
                      <span title="Cartão Amarelo" className="text-[11px]">🟨</span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] tabular-nums shrink-0 ml-1">
                    <span
                      className={
                        liveStamina >= 70
                          ? 'text-emerald-400'
                          : liveStamina >= 50
                            ? 'text-amber-300'
                            : 'text-red-400'
                      }
                    >
                      E:{liveStamina}%
                    </span>
                    <span className="text-slate-400">{player.overall}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderLiveBoard = (maxHeightClass = 'max-h-[260px]') => (
    <div className="rounded-xl border border-emerald-800/70 bg-[#102E1C] overflow-hidden shadow-inner">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0A2013] border-b border-emerald-800/70 px-3 py-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <ListChecks className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold text-white truncate">
            Outros Jogos da Rodada Ao Vivo ({simultaneousMatches.length + 1} jogos · {formatDateBR(fixture.date)})
          </span>
        </div>
        {groupedLiveRound.length > 1 && (
          <select
            value={boardCompFilter}
            onChange={(e) => setBoardCompFilter(e.target.value)}
            className="rounded border border-emerald-700/70 bg-[#07160D] px-2 py-0.5 text-[11px] font-semibold text-emerald-100"
          >
            <option value="ALL">Todas ({groupedLiveRound.length})</option>
            {groupedLiveRound.map((g) => (
              <option key={g.key} value={g.competitionId}>
                {g.competitionName} ({g.matches.length})
              </option>
            ))}
          </select>
        )}
      </div>

      <div className={`overflow-y-auto divide-y divide-emerald-900/60 ${maxHeightClass}`}>
        {filteredGroups.map((group) => (
          <div key={group.key}>
            <div className="bg-[#0B2315] px-3 py-1 text-[10px] font-bold text-amber-300 border-b border-emerald-800/60 flex items-center justify-between">
              <span className="truncate">
                {group.competitionName} - {group.roundLabel}
              </span>
              <span className="font-mono text-[10px] text-emerald-300 tabular-nums shrink-0 ml-2">
                {formatClockDisplay(minute, phase, addedMinute, Boolean(penaltyResult))}
              </span>
            </div>

            <div className="divide-y divide-emerald-900/40">
              {group.matches.map((fx) => {
                const isUserFx = fx.id === fixture.id;
                const h = clubsMap.get(fx.homeClubId);
                const a = clubsMap.get(fx.awayClubId);
                if (!h || !a) return null;

                const hBg = h.crest.primaryColor || '#1D4ED8';
                const hTxt = getContrastTextColor(hBg);
                const aBg = a.crest.primaryColor || '#DC2626';
                const aTxt = getContrastTextColor(aBg);

                const allEv = fx.events || [];
                let liveHg = 0;
                let liveAg = 0;
                if (isUserFx) {
                  liveHg = homeGoals;
                  liveAg = awayGoals;
                } else if (minute >= 90 || finished) {
                  liveHg = fx.homeGoals ?? 0;
                  liveAg = fx.awayGoals ?? 0;
                } else if (matchStarted && minute > 0) {
                  liveHg = allEv.filter((e) => e.type === 'goal' && e.teamSide === 'home' && e.minute <= minute).length;
                  liveAg = allEv.filter((e) => e.type === 'goal' && e.teamSide === 'away' && e.minute <= minute).length;
                }

                const visibleEvents = matchStarted
                  ? allEv
                      .filter((e) => e.minute <= minute && (e.type === 'goal' || e.type === 'yellow' || e.type === 'red'))
                      .sort((x, y) => y.minute - x.minute)
                  : [];
                const latestEv = visibleEvents[0];

                return (
                  <div
                    key={fx.id}
                    className={`grid grid-cols-1 sm:grid-cols-12 items-center gap-1.5 px-2.5 py-1 text-[11px] ${
                      isUserFx
                        ? 'bg-emerald-900/45 ring-1 ring-inset ring-amber-400/60'
                        : 'hover:bg-[#143923]'
                    }`}
                  >
                    {/* Home Bar + Score + Away Bar */}
                    <div className="sm:col-span-8 grid grid-cols-11 items-center gap-1">
                      <div className="col-span-5 flex items-center gap-1 min-w-0">
                        <ClubBadge crest={h.crest} shortName={h.shortName} clubId={h.id} size={16} />
                        <div
                          className="flex-1 truncate px-1.5 py-0.5 text-[10px] font-bold rounded-[2px] border border-black/25 text-right"
                          style={{ backgroundColor: hBg, color: hTxt }}
                        >
                          {h.shortName}
                        </div>
                      </div>

                      <div className="col-span-1 flex items-center justify-center gap-0.5 font-mono text-[11px] font-extrabold tabular-nums">
                        <span className="inline-flex min-w-[16px] justify-center rounded-[2px] bg-[#071A0F] border border-emerald-700/70 px-0.5 text-white">
                          {liveHg}
                        </span>
                        <span className="inline-flex min-w-[16px] justify-center rounded-[2px] bg-[#071A0F] border border-emerald-700/70 px-0.5 text-white">
                          {liveAg}
                        </span>
                      </div>

                      <div className="col-span-5 flex items-center gap-1 min-w-0">
                        <ClubBadge crest={a.crest} shortName={a.shortName} clubId={a.id} size={16} />
                        <div
                          className="flex-1 truncate px-1.5 py-0.5 text-[10px] font-bold rounded-[2px] border border-black/25"
                          style={{ backgroundColor: aBg, color: aTxt }}
                        >
                          {a.shortName}
                        </div>
                      </div>
                    </div>

                    {/* Latest Live Event Ticker */}
                    <div className="sm:col-span-4 text-[10px] truncate pl-1">
                      {latestEv ? (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            latestEv.type === 'goal'
                              ? 'text-white'
                              : latestEv.type === 'red'
                                ? 'text-red-300'
                                : 'text-amber-300'
                          }`}
                        >
                          <span>
                            {latestEv.type === 'goal' ? '⚽' : latestEv.type === 'red' ? '🟥' : '🟨'}
                          </span>
                          <span className="truncate">{formatShortEvent(latestEv)}</span>
                        </span>
                      ) : (
                        <span className="text-emerald-300/60">
                          {matchStarted ? 'Sem gols' : 'Aguardando'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const goalEvents = events.filter((e) => e.type === 'goal');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-1.5 sm:p-3 overflow-y-auto">
      <div className="w-full max-w-[1460px] rounded-2xl border border-emerald-900/70 bg-[#0B1711] shadow-2xl overflow-hidden flex flex-col h-[95vh]">
        {/* SLIM TOP BROADCAST BAR (Red area optimized) */}
        <div className="bg-[#0B2315] border-b border-emerald-800/80 px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-bold text-amber-300 truncate">{fixture.competitionName}</span>
            <span className="text-emerald-300/70">·</span>
            <span className="text-emerald-100/90 font-medium truncate">
              {fixture.roundLabel} · {formatDateBR(fixture.date)}
              {isHotseat2P ? ' · 2P' : ''}
            </span>
            <span className="text-emerald-300/60">·</span>
            <span className="text-[11px] font-semibold text-amber-200 truncate" title={`${cardRule.label}`}>
              Árbitro: {referee.name} ({referee.nationality} · {referee.style})
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {(phase === 'H1_ADDED' || phase === 'H2_ADDED') && (
              <span className="rounded border border-amber-400/50 bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                +{phase === 'H1_ADDED' ? firstHalfAdded : secondHalfAdded}&apos; acréscimos
              </span>
            )}
            <div className="w-28 sm:w-36 h-2.5 rounded-sm border border-emerald-400/50 bg-[#06120B] p-0.5 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-200"
                style={{
                  width: `${Math.min(100, Math.round((minute / (extraTimePlayed ? 120 : 90)) * 100))}%`,
                }}
              />
            </div>
            <span className="font-mono font-bold text-white tabular-nums min-w-[118px] text-right">
              {formatClockDisplay(minute, phase, addedMinute, Boolean(penaltyResult))}
            </span>
          </div>
        </div>

        {/* SLIM SCOREBOARD & CONTROLS HEADER */}
        <div
          className="border-b border-emerald-800/70 px-3 sm:px-4 py-2 shrink-0"
          style={{
            backgroundColor: '#0E3A21',
            backgroundImage:
              'linear-gradient(to right, rgba(16, 185, 129, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.08) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {/* Compact Score Row */}
          <div className="grid grid-cols-12 items-center gap-2">
            <div className="col-span-12 sm:col-span-3 flex items-center justify-between sm:justify-end gap-2 min-w-0">
              <div className="text-left sm:text-right min-w-0">
                <p className="text-xs font-bold text-white truncate">{homeClub.stadiumName}</p>
                <p className="text-[10px] font-mono text-emerald-200 truncate">Téc: {homeManager.name}</p>
              </div>
              <ClubBadge crest={homeClub.crest} shortName={homeClub.shortName} clubId={homeClub.id} size={36} />
            </div>

            <div className="col-span-12 sm:col-span-6 grid grid-cols-11 items-center gap-1.5">
              <div
                className="col-span-4 px-2 py-1.5 text-right font-bold text-xs sm:text-sm rounded-sm border border-black/30 shadow truncate"
                style={{ backgroundColor: homeBarBg, color: homeBarText }}
              >
                {homeClub.name}
              </div>
              <div className="col-span-3 flex flex-col items-center justify-center font-mono text-white tabular-nums">
                <div className="flex items-center gap-1.5 text-xl sm:text-2xl font-extrabold leading-none">
                  <span>{homeGoals}</span>
                  <span className="text-emerald-300 text-base">x</span>
                  <span>{awayGoals}</span>
                </div>
                {penaltyResult && (
                  <span className="mt-0.5 text-[10px] font-bold text-amber-300">
                    ({penaltyResult.homePenalties}x{penaltyResult.awayPenalties} pên.)
                  </span>
                )}
              </div>
              <div
                className="col-span-4 px-2 py-1.5 text-left font-bold text-xs sm:text-sm rounded-sm border border-black/30 shadow truncate"
                style={{ backgroundColor: awayBarBg, color: awayBarText }}
              >
                {awayClub.name}
              </div>
            </div>

            <div className="col-span-12 sm:col-span-3 flex items-center gap-2 min-w-0">
              <ClubBadge crest={awayClub.crest} shortName={awayClub.shortName} clubId={awayClub.id} size={36} />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">Visitante · {attendance.toLocaleString('pt-BR')} torc.</p>
                <p className="text-[10px] font-mono text-emerald-200 truncate">Téc: {awayManager.name}</p>
              </div>
            </div>
          </div>

          {/* Slim Action Controls Bar */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-700/50 pt-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {!finished ? (
                !matchStarted ? (
                  <>
                    <button
                      type="button"
                      onClick={handleStartMatch}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Iniciar Partida
                    </button>
                    <button
                      type="button"
                      onClick={handleSimulateRemaining}
                      className="rounded-lg border border-amber-400/50 bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-950/70 cursor-pointer"
                    >
                      Simular Direto
                    </button>
                  </>
                ) : (
                  <>
                    {isHalftime ? (
                      <button
                        type="button"
                        onClick={handleResumeFromPauseModal}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-emerald-400 shadow cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Iniciar 2º Tempo
                      </button>
                    ) : phase === 'ET_PRE' || phase === 'ET_HT' ? (
                      <button
                        type="button"
                        onClick={handleResumeFromPauseModal}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 hover:bg-amber-300 shadow cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {phase === 'ET_PRE' ? 'Iniciar Prorrogação' : 'Iniciar 2º T. Prorr.'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          applySpeed(speed === 'paused' ? lastActiveSpeedRef.current : 'paused')
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-700 bg-[#071A0F] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0D2E1B] cursor-pointer"
                      >
                        {speed === 'paused' ? (
                          <Play className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Pause className="h-3.5 w-3.5 text-amber-400" />
                        )}
                        {speed === 'paused' ? 'Retomar' : 'Pausar'}
                      </button>
                    )}
                    {(['1x', '2x', '4x'] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => {
                          if (phase === 'HT' || phase === 'ET_PRE' || phase === 'ET_HT') {
                            lastActiveSpeedRef.current = sp;
                            handleResumeFromPauseModal();
                          } else {
                            applySpeed(sp);
                          }
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer ${
                          speed === sp
                            ? 'bg-emerald-500 text-slate-950 font-bold'
                            : 'border border-emerald-700 bg-[#071A0F] text-emerald-100'
                        }`}
                      >
                        {sp === '4x' && <FastForward className="h-3 w-3" />}
                        {sp}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleSimulateRemaining}
                      className="rounded-lg border border-amber-400/50 bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-950/70 cursor-pointer"
                    >
                      Simular Restante
                    </button>
                  </>
                )
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmFinish(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    Encerrar e Atualizar Tabela
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmFinish(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-950/45 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-950/70 cursor-pointer"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    Coletiva Pós-Jogo
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {hotseatActive && (
                <div
                  className="inline-flex items-center gap-0.5 rounded-lg border border-amber-400/60 bg-[#071A0F] p-0.5"
                  title="Alternar qual técnico humano está comandando tática e substituições agora"
                >
                  {(['home', 'away'] as const).map((sideKey) => {
                    const sc = sideKey === 'home' ? homeClub : awayClub;
                    const active = controlledSide === sideKey;
                    return (
                      <button
                        key={sideKey}
                        type="button"
                        onClick={() => {
                          setActiveControlSide(sideKey);
                          setSubOutId(null);
                          setSelectedBenchId(null);
                        }}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-amber-200 hover:bg-amber-500/20'
                        }`}
                      >
                        {sideKey === 'home' ? 'Casa' : 'Vis'}: {sc.shortName}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Kit Selector */}
              <div
                className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 ${
                  kitLocked
                    ? 'border-emerald-900 bg-[#06130C] opacity-75'
                    : 'border-emerald-700 bg-[#071A0F]'
                }`}
                title={kitLocked ? 'Uniforme travado após início' : `Escolha o uniforme de ${uClub.shortName} antes da partida`}
              >
                {kitLocked && <Lock className="h-3 w-3 text-amber-400" />}
                {(
                  [
                    ['home', '1º', uClub.kits.home],
                    ['away', '2º', uClub.kits.away],
                    ['third', '3º', uClub.kits.third],
                  ] as const
                ).map(([kKey, kLabel, kDesign]) => (
                  <button
                    key={kKey}
                    type="button"
                    disabled={kitLocked}
                    onClick={() => {
                      if (!kitLocked) onChangeKit(kKey, controlledClub.id);
                    }}
                    className={`rounded px-0.5 py-0.5 transition-all ${
                      kitLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                    } ${
                      controlledKitKey === kKey
                        ? 'ring-2 ring-emerald-400 bg-emerald-500/15'
                        : kitLocked
                          ? 'opacity-35'
                          : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <KitPreview kit={kDesign} label={kLabel} size={18} />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSpeed('paused');
                  setShowScoutModal(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-950/40 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-950/70 cursor-pointer"
              >
                <Crosshair className="h-3 w-3" />
                Rival
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreenPitch(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-950/50 px-2 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/70 cursor-pointer"
                title="Abrir Simulação 2D em Tela Cheia"
              >
                <Maximize2 className="h-3 w-3" />
                Tela Cheia
              </button>

              <div className="flex items-center gap-1">
                {(['Defensivo', 'Equilibrado', 'Ofensivo'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={finished}
                    onClick={() => setMentality(m)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                      mentality === m
                        ? 'bg-emerald-500 text-slate-950 font-bold'
                        : 'border border-emerald-700 bg-[#071A0F] text-emerald-100 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Halftime / Extra Time Pause Banner */}
        {(isHalftime || phase === 'ET_PRE' || phase === 'ET_HT') && !finished && (
          <div className="mx-3 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/50 bg-amber-950/40 px-4 py-2 text-xs shrink-0">
            <div>
              <p className="font-bold text-amber-200">
                {isHalftime
                  ? "Intervalo (45') — Pausa tática automática para substituições"
                  : phase === 'ET_PRE'
                    ? "Empate na Final! Prorrogação (2x 15 min) · +1 substituição liberada"
                    : "Intervalo da Prorrogação (105') — Últimos ajustes"}
              </p>
              <p className="text-[11px] text-amber-100/80">
                Abra a Escalação completa para ajustar posições e substituições ou retome o jogo imediatamente.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowTacticsModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-[#1B1606] px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-900/50 cursor-pointer"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Abrir Escalação
              </button>
              <button
                type="button"
                onClick={handleResumeFromPauseModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 shadow cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isHalftime
                  ? 'Iniciar 2º Tempo'
                  : phase === 'ET_PRE'
                    ? 'Iniciar Prorrogação'
                    : 'Iniciar 2º T. Prorr.'}
              </button>
            </div>
          </div>
        )}

        {/* 3-COLUMN LIVE BROADCAST WORKSPACE */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-2.5 p-2.5 bg-[#080F0B]">
          {/* LEFT GREEN COLUMN: Tudo que está acontecendo + Gols + Estatísticas + Lance a Lance */}
          <section className="lg:col-span-3 flex flex-col min-h-0 rounded-xl border border-emerald-900/60 bg-[#0D1612] overflow-hidden">
            <div className="bg-[#0B2315] border-b border-emerald-800/60 px-3 py-2 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <CircleDot className="h-3.5 w-3.5 text-emerald-400" />
                Tudo que está acontecendo
              </span>
              <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                {events.length} eventos
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2.5">
              {/* Goals Highlights */}
              <div className="rounded-lg border border-emerald-800/50 bg-[#08130D] p-2 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Placar &amp; Gols da Partida
                </p>
                {goalEvents.length === 0 ? (
                  <p className="text-[11px] text-slate-400">
                    {matchStarted ? 'Nenhum gol marcado até o momento.' : 'Aguardando pontapé inicial.'}
                  </p>
                ) : (
                  <div className="space-y-1">
                    {goalEvents.map((g, idx) => (
                      <div
                        key={`goal_${g.minute}_${g.addedMinute ?? 0}_${idx}`}
                        className="flex items-center justify-between gap-2 rounded bg-emerald-950/50 border border-emerald-700/40 px-2 py-1 text-[11px]"
                      >
                        <span className="truncate font-semibold text-white">
                          ⚽ {g.playerName}{' '}
                          <span className="text-emerald-300 font-normal">
                            ({g.teamSide === 'home' ? homeClub.shortName : awayClub.shortName})
                          </span>
                        </span>
                        <span className="font-mono font-bold text-amber-300 shrink-0">
                          {formatEventMinute(g)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Unified Match Info & Live Stats */}
              <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-2.5 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                  <span className="font-bold text-slate-200 flex items-center gap-1">
                    <BarChart3 className="h-3.5 w-3.5 text-sky-400" />
                    Estatísticas Ao Vivo
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Renda: {formatCurrency(ticketRevenue, currencySymbol)}
                  </span>
                </div>
                {(
                  [
                    [`${telemetry.possessionHome}%`, 'Posse de Bola', `${telemetry.possessionAway}%`],
                    [String(telemetry.shotsHome), 'Finalizações', String(telemetry.shotsAway)],
                    [
                      `${telemetry.shotsOnTargetHome}/${telemetry.shotsOffTargetHome}`,
                      'No Gol / Fora',
                      `${telemetry.shotsOnTargetAway}/${telemetry.shotsOffTargetAway}`,
                    ],
                    [String(telemetry.tacklesHome), 'Desarmes', String(telemetry.tacklesAway)],
                    [String(telemetry.passErrorsHome), 'Erros de Passe', String(telemetry.passErrorsAway)],
                    [String(telemetry.cornersHome), 'Escanteios', String(telemetry.cornersAway)],
                  ] as const
                ).map(([l, label, r]) => (
                  <div key={label} className="grid grid-cols-12 items-center font-mono tabular-nums">
                    <span className="col-span-3 font-bold text-emerald-300">{l}</span>
                    <span className="col-span-6 text-center font-sans text-[10px] text-slate-400">{label}</span>
                    <span className="col-span-3 text-right font-bold text-sky-300">{r}</span>
                  </div>
                ))}
              </div>

              {/* Lance a Lance Feed */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-0.5">
                  Lance a Lance
                </p>
                {events.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    {matchStarted
                      ? `Bola rolando em ${homeClub.stadiumName}...`
                      : `Equipes em campo. Clique em "Iniciar Partida".`}
                  </p>
                ) : (
                  events.map((ev, i) => (
                    <div
                      key={`${ev.minute}-${ev.addedMinute ?? 0}-${i}`}
                      className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                        ev.type === 'goal'
                          ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-100'
                          : ev.type === 'red'
                            ? 'border-rose-500/50 bg-rose-950/35 text-rose-200'
                            : ev.type === 'yellow'
                              ? 'border-amber-500/30 bg-amber-950/20 text-amber-200'
                              : 'border-slate-800 bg-[#121A22] text-slate-300'
                      }`}
                    >
                      <span className="font-mono font-bold text-white tabular-nums min-w-[34px] shrink-0">
                        {formatEventMinute(ev)}
                      </span>
                      <span className="flex-1 font-medium leading-snug">{ev.description}</span>
                      {ev.type === 'goal' && <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                      {ev.type === 'yellow' && <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
                      {ev.type === 'red' && <span className="text-xs shrink-0">🟥</span>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* CENTER BLUE COLUMN: Unified 2D Simulation + Simultaneous Other Matches */}
          <section className="lg:col-span-6 flex flex-col gap-2.5 min-h-0 overflow-y-auto pr-0.5">
            <div className="rounded-xl border border-slate-800 bg-[#080D12] p-2.5 shrink-0">
              <TopElevenPitch
                homeClub={homeClub}
                awayClub={awayClub}
                userClubId={controlledClub.id}
                selectedKit={controlledKitKey}
                homeLineup={homeLineup}
                awayLineup={awayLineup}
                userTactics={{ ...liveTactics, mentality }}
                minute={minute}
                homeGoals={homeGoals}
                awayGoals={awayGoals}
                matchStarted={matchStarted}
                finished={finished}
                isPaused={speed === 'paused'}
                speed={speed}
                mentality={mentality}
                events={events}
                telemetry={telemetry}
                compact
                isFullscreen={false}
                onToggleFullscreen={() => setIsFullscreenPitch(true)}
                onStartMatch={handleStartMatch}
              />
            </div>

            <div className="flex-1 min-h-[210px]">
              {renderLiveBoard('max-h-[250px]')}
            </div>
          </section>

          {/* RIGHT GREEN COLUMN: Always-Visible Substituição Rápida */}
          <aside className="lg:col-span-3 flex flex-col min-h-0 rounded-xl border border-emerald-900/60 bg-[#0D1612] p-2.5 overflow-hidden">
            {renderSubstitutionsPanel('flex-1 min-h-0')}
          </aside>
        </div>
      </div>

      {/* FULLSCREEN 2D PITCH OVERLAY */}
      {isFullscreenPitch && (
        <div className="fixed inset-0 z-[60] bg-[#040906] flex flex-col p-3 sm:p-5 gap-3">
          {/* Compact Floating Broadcast Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-800/70 bg-[#0B2315] px-4 py-2 text-xs">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <ClubBadge crest={homeClub.crest} shortName={homeClub.shortName} clubId={homeClub.id} size={26} />
                <span className="font-bold text-white">{homeClub.name}</span>
              </div>
              <span className="font-mono text-xl font-extrabold text-amber-300 tabular-nums">
                {homeGoals} x {awayGoals}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white">{awayClub.name}</span>
                <ClubBadge crest={awayClub.crest} shortName={awayClub.shortName} clubId={awayClub.id} size={26} />
              </div>
              <span className="rounded bg-black/40 px-2 py-0.5 font-mono font-bold text-emerald-300 tabular-nums">
                {formatClockDisplay(minute, phase, addedMinute, Boolean(penaltyResult))}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {!finished && matchStarted && (
                <>
                  {isHalftime || phase === 'ET_PRE' || phase === 'ET_HT' ? (
                    <button
                      type="button"
                      onClick={handleResumeFromPauseModal}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1 font-bold text-slate-950 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {isHalftime
                        ? 'Iniciar 2º Tempo'
                        : phase === 'ET_PRE'
                          ? 'Iniciar Prorrogação'
                          : 'Iniciar 2º T. Prorr.'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        applySpeed(speed === 'paused' ? lastActiveSpeedRef.current : 'paused')
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-700 bg-[#071A0F] px-2.5 py-1 font-semibold text-white cursor-pointer"
                    >
                      {speed === 'paused' ? 'Retomar' : 'Pausar'}
                    </button>
                  )}
                  {(['1x', '2x', '4x'] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => {
                        if (phase === 'HT' || phase === 'ET_PRE' || phase === 'ET_HT') {
                          lastActiveSpeedRef.current = sp;
                          handleResumeFromPauseModal();
                        } else {
                          applySpeed(sp);
                        }
                      }}
                      className={`rounded-lg px-2 py-1 font-semibold cursor-pointer ${
                        speed === sp
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'border border-emerald-700 bg-[#071A0F] text-emerald-100'
                      }`}
                    >
                      {sp}
                    </button>
                  ))}
                </>
              )}
              <button
                type="button"
                onClick={() => setIsFullscreenPitch(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 px-3 py-1 font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Sair da Tela Cheia (Esc)
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-center">
            <TopElevenPitch
              homeClub={homeClub}
              awayClub={awayClub}
              userClubId={controlledClub.id}
              selectedKit={controlledKitKey}
              homeLineup={homeLineup}
              awayLineup={awayLineup}
              userTactics={{ ...liveTactics, mentality }}
              minute={minute}
              homeGoals={homeGoals}
              awayGoals={awayGoals}
              matchStarted={matchStarted}
              finished={finished}
              isPaused={speed === 'paused'}
              speed={speed}
              mentality={mentality}
              events={events}
              telemetry={telemetry}
              compact={false}
              isFullscreen
              onToggleFullscreen={() => setIsFullscreenPitch(false)}
              onStartMatch={handleStartMatch}
            />
          </div>
        </div>
      )}

      {showTacticsModal && !finished && phase !== 'PENALTIES' && (
        <HalftimeTacticsModal
          homeClub={homeClub}
          awayClub={awayClub}
          userClubId={controlledClub.id}
          homeGoals={homeGoals}
          awayGoals={awayGoals}
          phaseTitle={
            phase === 'HT'
              ? `Intervalo (45') · ${fixture.competitionName}${hotseatActive ? ` · ${controlledClub.shortName}` : ''}`
              : phase === 'ET_PRE'
                ? `Prorrogação (90') · ${fixture.competitionName}`
                : phase === 'ET_HT'
                  ? `Intervalo da Prorrogação (105') · ${fixture.competitionName}`
                  : `Ajuste Tático (${minute}') · ${controlledClub.shortName}`
          }
          resumeButtonLabel={
            phase === 'HT'
              ? 'Confirmar & Iniciar 2º Tempo'
              : phase === 'ET_PRE'
                ? 'Confirmar & Iniciar Prorrogação'
                : phase === 'ET_HT'
                  ? 'Confirmar & Iniciar 2º T. Prorr.'
                  : 'Confirmar & Retomar Partida'
          }
          tactics={{ ...liveTactics, mentality }}
          selectedKit={controlledKitKey}
          players={players}
          subsUsed={subsUsed}
          maxSubs={maxSubs}
          subbedOutIds={subbedOutIds}
          onMakeSubstitution={(bp, outId) => handleSubIn(bp, outId)}
          onUpdateTactics={(next) => {
            setLiveTactics(next);
            setMentality(next.mentality);
          }}
          onResumeMatch={handleResumeFromPauseModal}
        />
      )}

      {phase === 'PENALTIES' && (
        <PenaltyShootoutModal
          homeClub={homeClub}
          awayClub={awayClub}
          userClubId={controlledClub.id}
          homeGoals={homeGoals}
          awayGoals={awayGoals}
          competitionName={fixture.competitionName}
          roundLabel={fixture.roundLabel}
          userLineup={controlledSide === 'home' ? homeLineup : awayLineup}
          aiLineup={controlledSide === 'home' ? awayLineup : homeLineup}
          preferredPenaltyTakerId={liveTactics.penaltyTakerId}
          userKit={userActiveKit}
          aiKit={oppActiveKit}
          onComplete={({
            homePenalties,
            awayPenalties,
            penaltyWinnerClubId,
            shootoutEvents,
          }) => {
            setPenaltyResult({
              homePenalties,
              awayPenalties,
              penaltyWinnerClubId,
            });
            setEvents((prev) => [...shootoutEvents, ...prev]);
            setPhase('FINISHED');
          }}
        />
      )}

      {showScoutModal && (
        <OpponentScoutModal
          userClub={controlledClub}
          opponentClub={controlledOpponent}
          userPlayers={userClubPlayers}
          opponentPlayers={aiClubPlayers}
          userTactics={{ ...liveTactics, mentality }}
          seasonState={seasonState}
          fixture={fixture}
          currencySymbol={currencySymbol}
          onApplyTacticalPlan={(patch) => {
            setLiveTactics((prev) => ({ ...prev, ...patch }));
            if (patch.mentality) setMentality(patch.mentality);
            setShowScoutModal(false);
          }}
          onClose={() => setShowScoutModal(false)}
        />
      )}
    </div>
  );
};
