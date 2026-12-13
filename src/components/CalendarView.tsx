import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Crosshair,
  Dumbbell,
  FastForward,
  List,
  Play,
  PlusCircle,
  StepForward,
  Trophy,
  X,
} from 'lucide-react';
import {
  Club,
  ClubTrainingSchedule,
  MatchFixture,
  SeasonState,
  TrainingDayPlan,
  TrainingFocus,
  TrainingWeekState,
} from '../types/game';
import { DIVISIONS } from '../data/countriesAndLeagues';
import { addDaysISO, formatDateBR } from '../utils/formatters';
import { getClubTheme } from '../utils/clubTheme';
import {
  DEFAULT_WEEKDAY_TRAINING_PLAN,
  getClubTrainingSchedule,
  getDayOfWeekUTC,
  resolveTrainingPlanForDate,
  TRAINING_DAY_PLAN_LABELS,
} from '../utils/financeAndTraining';
import { getNextMatchForClub } from '../engine/seasonEngine';
import { ClubBadge } from './ClubBadge';

interface CalendarViewProps {
  currentDate: string;
  currentClub: Club | null;
  clubs: Club[];
  seasonState: SeasonState;
  initialTab?: 'club' | 'league' | 'friendly';
  trainingWeek?: TrainingWeekState;
  trainingSchedule?: ClubTrainingSchedule;
  onUpdateTrainingSchedule?: (next: ClubTrainingSchedule) => void;
  onAdvanceOneDay?: () => void;
  onPlayNextMatch: () => void;
  onAdvanceUnemployed: () => void;
  onScheduleFriendly: (opponentId: string, friendlyDate: string) => void;
  onOpenScoutModal?: () => void;
  onOpenJobCenter?: () => void;
  onOpenTrainingModal?: () => void;
  onStartNextSeason?: () => void;
  canStartNextSeason?: boolean;
}

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const DAY_PLAN_CHOICES: { value: TrainingDayPlan; label: string }[] = [
  { value: 'tecnico', label: 'Treino Técnico' },
  { value: 'finalizacao', label: 'Finalização' },
  { value: 'defesa', label: 'Defesa' },
  { value: 'fisico', label: 'Físico' },
  { value: 'goleiros', label: 'Goleiros' },
  { value: 'regenerativo', label: 'Regenerativo' },
  { value: 'folga', label: 'Folga (Descanso)' },
];

function parseYearMonth(isoDate: string): { year: number; month: number } {
  const parts = isoDate.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return { year: parts[0], month: parts[1] - 1 };
  }
  return { year: 2027, month: 0 };
}

function toIsoDate(year: number, month0: number, day: number): string {
  const d = new Date(Date.UTC(year, month0, day));
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function getShortCompetitionTag(fx: MatchFixture): string {
  const id = fx.competitionId.toLowerCase();
  if (id === 'friendly') return 'AMIST';
  if (id === 'libertadores' || id === 'libertadores_ko') return 'LIB';
  if (id === 'sul_americana' || id === 'sul_americana_ko') return 'SUL';
  if (id === 'ucl' || id === 'ucl_ko') return 'UCL';
  if (id === 'uel' || id === 'uel_ko') return 'UEL';
  if (id === 'uecl' || id === 'uecl_ko') return 'UECL';
  if (id.includes('mundial') || id.includes('intercontinental')) return 'MUN';
  if (id.includes('cup') || id.includes('copa_brasil') || id.includes('supercopa')) return 'COPA';
  if (
    id.includes('paulistao') ||
    id.includes('carioca') ||
    id.includes('mineiro') ||
    id.includes('gaucho') ||
    id.startsWith('est_')
  ) {
    return 'EST';
  }
  return 'LIGA';
}

function getFixtureCellSurface(fx: MatchFixture): string {
  const id = fx.competitionId.toLowerCase();
  if (
    id.includes('ucl') ||
    id.includes('uel') ||
    id.includes('uecl') ||
    id.includes('libertadores') ||
    id.includes('sul_americana') ||
    id.includes('mundial')
  ) {
    return 'bg-gradient-to-br from-emerald-950/90 via-[#0C2629] to-[#0B121C] border-emerald-500/50';
  }
  if (id.includes('copa') || id.includes('cup')) {
    return 'bg-gradient-to-br from-amber-950/80 via-[#221A0E] to-[#0B121C] border-amber-500/50';
  }
  if (id === 'friendly') {
    return 'bg-gradient-to-br from-indigo-950/80 via-[#151B32] to-[#0B121C] border-indigo-400/45';
  }
  return 'bg-gradient-to-br from-sky-950/85 via-[#0E2038] to-[#0B121C] border-sky-500/50';
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  currentDate,
  currentClub,
  clubs,
  seasonState,
  initialTab = 'club',
  trainingWeek,
  trainingSchedule,
  onUpdateTrainingSchedule,
  onAdvanceOneDay,
  onPlayNextMatch,
  onAdvanceUnemployed,
  onScheduleFriendly,
  onOpenScoutModal,
  onOpenJobCenter,
  onOpenTrainingModal,
  onStartNextSeason,
  canStartNextSeason = false,
}) => {
  const yr = seasonState.seasonYear || 2027;
  const [tab, setTab] = useState<'club' | 'league' | 'friendly'>(initialTab);
  const [clubViewMode, setClubViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedRound, setSelectedRound] = useState<number>(1);
  const [friendlyOpponentId, setFriendlyOpponentId] = useState<string>('');
  const [customFriendlyDate, setCustomFriendlyDate] = useState<string>('');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [editingDayIso, setEditingDayIso] = useState<string | null>(null);

  const effectiveSchedule = useMemo(() => {
    if (trainingSchedule) return trainingSchedule;
    return currentClub
      ? getClubTrainingSchedule(seasonState, currentClub.id)
      : { weekdayPlan: { ...DEFAULT_WEEKDAY_TRAINING_PLAN }, dateOverrides: {}, focusPlayerIds: [], executedDates: {} };
  }, [trainingSchedule, currentClub, seasonState]);

  const [{ year: viewYear, month: viewMonth }, setViewYM] = useState(() =>
    parseYearMonth(currentDate)
  );

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setViewYM(parseYearMonth(currentDate));
  }, [currentDate]);

  const theme = useMemo(() => getClubTheme(currentClub), [currentClub]);
  const clubsMap = useMemo(() => new Map(clubs.map((c) => [c.id, c])), [clubs]);
  const nextMatch = useMemo(
    () => getNextMatchForClub(seasonState, currentClub?.id || null),
    [seasonState, currentClub]
  );

  const clubFixtures = useMemo(() => {
    if (!currentClub) return [];
    return seasonState.fixtures
      .filter((f) => f.homeClubId === currentClub.id || f.awayClubId === currentClub.id)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [seasonState.fixtures, currentClub]);

  const fixtureByDate = useMemo(() => {
    const map = new Map<string, MatchFixture>();
    clubFixtures.forEach((f) => {
      if (!map.has(f.date)) map.set(f.date, f);
    });
    return map;
  }, [clubFixtures]);

  const activeDivisionId = currentClub?.divisionId || 'bra_a';
  const activeDivision = DIVISIONS.find((d) => d.id === activeDivisionId);

  const leagueRounds = useMemo(() => {
    const set = new Set<number>();
    seasonState.fixtures
      .filter((f) => f.competitionId === activeDivisionId)
      .forEach((f) => set.add(f.round));
    return Array.from(set).sort((a, b) => a - b);
  }, [seasonState.fixtures, activeDivisionId]);

  const roundFixtures = useMemo(() => {
    return seasonState.fixtures.filter(
      (f) => f.competitionId === activeDivisionId && f.round === selectedRound
    );
  }, [seasonState.fixtures, activeDivisionId, selectedRound]);

  const friendlyCandidates = useMemo(() => {
    if (!currentClub) return [];
    return clubs
      .filter((c) => c.id !== currentClub.id && c.divisionId !== 'reserve_pool')
      .sort((a, b) => b.reputation - a.reputation)
      .slice(0, 40);
  }, [clubs, currentClub]);

  const suggestedFriendlyDate = useMemo(() => {
    if (customFriendlyDate && customFriendlyDate >= currentDate && !fixtureByDate.has(customFriendlyDate)) {
      return customFriendlyDate;
    }
    const twoDays = addDaysISO(currentDate, 2);
    if (nextMatch && twoDays < nextMatch.date && !fixtureByDate.has(twoDays)) return twoDays;
    return addDaysISO(currentDate, 1);
  }, [currentDate, nextMatch, customFriendlyDate, fixtureByDate]);

  // Build 35 or 42-cell month grid (Sun -> Sat)
  const monthCells = useMemo(() => {
    const firstDayDate = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startWeekday = firstDayDate.getUTCDay(); // 0=Dom .. 6=Sáb
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;

    const cells: {
      isoDate: string;
      dayNum: number;
      inCurrentMonth: boolean;
      dayOfWeek: number;
    }[] = [];

    for (let i = 0; i < totalCells; i++) {
      const offset = i - startWeekday + 1;
      const d = new Date(Date.UTC(viewYear, viewMonth, offset));
      const isoDate = toIsoDate(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
      cells.push({
        isoDate,
        dayNum: d.getUTCDate(),
        inCurrentMonth: d.getUTCMonth() === viewMonth,
        dayOfWeek: d.getUTCDay(),
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  // Precompute training & Folga markers across visible calendar cells from real user schedule
  const trainingMarkersByDate = useMemo(() => {
    const markers = new Map<
      string,
      {
        kind: 'done' | 'folga_done' | 'folga' | 'recovery' | 'scheduled';
        plan: TrainingDayPlan;
        label: string;
        isOverride: boolean;
      }
    >();
    if (!currentClub) return markers;

    monthCells.forEach((cell) => {
      if (fixtureByDate.has(cell.isoDate)) return;
      const executed = effectiveSchedule.executedDates?.[cell.isoDate];
      if (executed) {
        if (executed === 'folga') {
          markers.set(cell.isoDate, {
            kind: 'folga_done',
            plan: 'folga',
            label: 'Folga ✓',
            isOverride: Boolean(effectiveSchedule.dateOverrides?.[cell.isoDate]),
          });
        } else {
          markers.set(cell.isoDate, {
            kind: 'done',
            plan: executed,
            label: `${TRAINING_DAY_PLAN_LABELS[executed]} ✓`,
            isOverride: Boolean(effectiveSchedule.dateOverrides?.[cell.isoDate]),
          });
        }
        return;
      }

      const yesterday = addDaysISO(cell.isoDate, -1);
      const hadMatchYesterday = fixtureByDate.has(yesterday);
      const resolved = resolveTrainingPlanForDate(
        effectiveSchedule,
        cell.isoDate,
        false,
        hadMatchYesterday
      );
      if (resolved === 'jogo') return;

      const isOverride = Boolean(effectiveSchedule.dateOverrides?.[cell.isoDate]);
      if (resolved === 'folga') {
        markers.set(cell.isoDate, {
          kind: 'folga',
          plan: 'folga',
          label: 'Folga',
          isOverride,
        });
      } else if (resolved === 'regenerativo') {
        markers.set(cell.isoDate, {
          kind: 'recovery',
          plan: 'regenerativo',
          label: 'Regenerativo',
          isOverride,
        });
      } else {
        markers.set(cell.isoDate, {
          kind: 'scheduled',
          plan: resolved,
          label: `Treino: ${TRAINING_DAY_PLAN_LABELS[resolved]}`,
          isOverride,
        });
      }
    });

    return markers;
  }, [currentClub, monthCells, fixtureByDate, effectiveSchedule]);

  const handleSetDayOverride = (isoDate: string, plan: TrainingDayPlan | 'default') => {
    if (!onUpdateTrainingSchedule) return;
    const nextOverrides = { ...(effectiveSchedule.dateOverrides || {}) };
    if (plan === 'default') {
      delete nextOverrides[isoDate];
    } else {
      nextOverrides[isoDate] = plan;
    }
    onUpdateTrainingSchedule({
      ...effectiveSchedule,
      dateOverrides: nextOverrides,
    });
    setEditingDayIso(null);
  };

  const highlightedFixture = useMemo(() => {
    if (selectedMatchId) {
      const found = clubFixtures.find((f) => f.id === selectedMatchId);
      if (found) return found;
    }
    return nextMatch;
  }, [selectedMatchId, clubFixtures, nextMatch]);

  const shiftMonth = (delta: number) => {
    const d = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYM({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
  };

  return (
    <div className="space-y-5">
      {/* Clickable Brasfoot Agenda Window Strip */}
      <div className="rounded-lg border border-slate-700 bg-[#0D354D] p-3 shadow-lg">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setTab('club')}
            className={`flex items-center justify-between rounded border px-4 py-2.5 text-xs font-bold cursor-pointer transition-colors ${
              tab === 'club'
                ? 'border-white bg-white text-[#0F172A] shadow'
                : 'border-slate-500/50 bg-[#E2E8F0] text-[#0F172A] hover:bg-white'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4" style={{ color: theme.titleText }} />
              Calendário &amp; Treinos
            </span>
            <span className="font-mono text-[11px] font-bold" style={{ color: theme.titleText }}>
              F4
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('friendly')}
            className={`flex items-center justify-between rounded border px-4 py-2.5 text-xs font-bold cursor-pointer transition-colors ${
              tab === 'friendly'
                ? 'border-white bg-white text-[#0F172A] shadow'
                : 'border-slate-500/50 bg-[#E2E8F0] text-[#0F172A] hover:bg-white'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <PlusCircle className="h-4 w-4" style={{ color: theme.titleText }} />
              Jogos Amistosos
            </span>
            <span className="font-mono text-[11px] font-bold" style={{ color: theme.titleText }}>
              F9
            </span>
          </button>

          {onOpenJobCenter ? (
            <button
              type="button"
              onClick={onOpenJobCenter}
              className="flex items-center justify-between rounded border border-slate-500/50 bg-[#E2E8F0] px-4 py-2.5 text-xs font-bold text-[#0F172A] hover:bg-white cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Briefcase className="h-4 w-4" style={{ color: theme.titleText }} />
                Central de Empregos
              </span>
              <span className="font-mono text-[11px] font-bold" style={{ color: theme.titleText }}>
                Propostas
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setTab('league')}
              className={`flex items-center justify-between rounded border px-4 py-2.5 text-xs font-bold cursor-pointer transition-colors ${
                tab === 'league'
                  ? 'border-white bg-white text-[#0F172A] shadow'
                  : 'border-slate-500/50 bg-[#E2E8F0] text-[#0F172A] hover:bg-white'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Trophy className="h-4 w-4" style={{ color: theme.titleText }} />
                Rodadas da {activeDivision?.shortName || 'Liga'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Header + Match-to-Match Next Fixture Card */}
      <div className="rounded-xl border border-slate-800 bg-[#121A22] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-emerald-400">
            Calendário de Jogo a Jogo · Data Atual: {formatDateBR(currentDate)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {currentClub ? `Agenda do ${currentClub.name}` : `Calendário da Temporada ${yr}`}
          </h1>
          <p className="text-xs text-slate-400">
            Visualize jogos em casa/fora, sessões de treino na semana e dias regenerativos no calendário.
          </p>
        </div>

        {currentClub && nextMatch ? (() => {
          const nextHome = clubsMap.get(nextMatch.homeClubId);
          const nextAway = clubsMap.get(nextMatch.awayClubId);
          return (
          <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-[#0B1117] px-4 py-3">
            <div className="flex items-center gap-2.5">
              {nextHome && (
                <ClubBadge
                  crest={nextHome.crest}
                  shortName={nextHome.shortName}
                  clubId={nextMatch.homeClubId}
                  size={32}
                />
              )}
              <span className="text-xs font-bold text-white">
                {nextHome?.shortName || nextMatch.homeClubId}
              </span>
              <span className="text-xs text-slate-500">x</span>
              <span className="text-xs font-bold text-white">
                {nextAway?.shortName || nextMatch.awayClubId}
              </span>
              {nextAway && (
                <ClubBadge
                  crest={nextAway.crest}
                  shortName={nextAway.shortName}
                  clubId={nextMatch.awayClubId}
                  size={32}
                />
              )}
            </div>
            <div className="text-xs text-slate-400 border-l border-slate-800 pl-3">
              <p className="text-white font-semibold tabular-nums">{formatDateBR(nextMatch.date)}</p>
              <p>{nextMatch.roundLabel}</p>
            </div>
            {onOpenScoutModal && (
              <button
                type="button"
                onClick={onOpenScoutModal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-950/30 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-950/60 whitespace-nowrap cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" />
                Analisar Rival
              </button>
            )}
            {onAdvanceOneDay && nextMatch.date > currentDate && (
              <button
                type="button"
                onClick={onAdvanceOneDay}
                title="Avançar apenas 1 dia executando o treino ou folga agendado"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-950/40 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-900/50 whitespace-nowrap cursor-pointer"
              >
                <StepForward className="h-3.5 w-3.5" />
                +1 Dia
              </button>
            )}
            <button
              type="button"
              onClick={onPlayNextMatch}
              title={
                nextMatch.date > currentDate
                  ? 'Avança direto até o dia do jogo executando treinos e folgas automaticamente'
                  : 'Entrar na partida de hoje'
              }
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white hover:brightness-110 whitespace-nowrap cursor-pointer"
              style={{ backgroundColor: theme.primaryButtonBg }}
            >
              {nextMatch.date > currentDate ? (
                <>
                  <FastForward className="h-3.5 w-3.5" />
                  Direto pro Jogo
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Jogar Hoje
                </>
              )}
            </button>
          </div>
          );
        })() : (
          <div className="flex flex-wrap items-center gap-2">
            {onAdvanceOneDay && (
              <button
                type="button"
                onClick={onAdvanceOneDay}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-950/40 px-3.5 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-900/50 cursor-pointer"
              >
                <StepForward className="h-4 w-4" />
                +1 Dia
              </button>
            )}
            {onStartNextSeason && canStartNextSeason && (
              <button
                type="button"
                onClick={onStartNextSeason}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-500 cursor-pointer"
              >
                <Trophy className="h-4 w-4" />
                Encerrar Temporada &amp; Iniciar {yr + 1}
              </button>
            )}
            <button
              type="button"
              onClick={onAdvanceUnemployed}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              <Calendar className="h-4 w-4" />
              Avançar para Próxima Rodada
            </button>
          </div>
        )}
      </div>

      {/* Tabs + View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('club')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'club' ? 'text-white' : 'border border-slate-800 bg-[#121A22] text-slate-300'
            }`}
            style={tab === 'club' ? { backgroundColor: theme.primaryButtonBg } : undefined}
          >
            Jogos do Clube ({clubFixtures.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('league')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'league' ? 'text-white' : 'border border-slate-800 bg-[#121A22] text-slate-300'
            }`}
            style={tab === 'league' ? { backgroundColor: theme.primaryButtonBg } : undefined}
          >
            Rodadas da {activeDivision?.shortName || 'Liga'}
          </button>
          {currentClub && (
            <button
              type="button"
              onClick={() => setTab('friendly')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                tab === 'friendly' ? 'text-white' : 'border border-slate-800 bg-[#121A22] text-slate-300'
              }`}
              style={tab === 'friendly' ? { backgroundColor: theme.primaryButtonBg } : undefined}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Marcar Amistoso
            </button>
          )}
        </div>

        {tab === 'club' && currentClub && (
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#121A22] p-1">
            <button
              type="button"
              onClick={() => setClubViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                clubViewMode === 'grid'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Calendário Mensal
            </button>
            <button
              type="button"
              onClick={() => setClubViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                clubViewMode === 'list'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Lista Completa
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: FIFA-STYLE MONTHLY CALENDAR GRID + LIST FALLBACK */}
      {tab === 'club' && (
        <>
          {!currentClub ? (
            <div className="rounded-xl border border-slate-800 bg-[#121A22] p-8 text-center text-sm text-slate-400">
              Assuma um clube para visualizar o calendário mensal de jogos e treinos da temporada.
            </div>
          ) : clubViewMode === 'grid' ? (
            <div className="space-y-4">
              {/* FIFA-Style Monthly Board Shell */}
              <div className="relative overflow-hidden rounded-xl border border-slate-700/80 bg-[#0A101A] shadow-2xl">
                {/* Diagonal club-color swoosh corner matching cali_0b6fb258.png */}
                <div
                  className="pointer-events-none absolute -left-16 -top-12 h-52 w-60 rotate-12 opacity-25 blur-sm"
                  style={{
                    background: `linear-gradient(135deg, ${theme.headerBarBg}, ${theme.accent})`,
                  }}
                />

                {/* Top Calendar Bar */}
                <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0D1522]/90 px-4 py-3.5 sm:px-6">
                  <div className="flex items-center gap-3.5">
                    <ClubBadge
                      crest={currentClub.crest}
                      shortName={currentClub.shortName}
                      clubId={currentClub.id}
                      size={48}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                          {MONTH_NAMES_PT[viewMonth]} {viewYear}
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400">
                        {currentClub.name} · Treinos da semana:{' '}
                        <span className="font-mono font-bold text-emerald-400 tabular-nums">
                          {trainingWeek?.sessionsUsed ?? 0}/{trainingWeek?.maxSessionsPerWeek ?? 2}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenTrainingModal && (
                      <button
                        type="button"
                        onClick={onOpenTrainingModal}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-900/50 cursor-pointer"
                      >
                        <Dumbbell className="h-3.5 w-3.5" />
                        Centro de Treinos
                      </button>
                    )}

                    <div className="flex items-center rounded-lg border border-slate-700 bg-[#090F18] p-0.5">
                      <button
                        type="button"
                        onClick={() => shiftMonth(-1)}
                        aria-label="Mês anterior"
                        className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewYM(parseYearMonth(currentDate))}
                        className="px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-white cursor-pointer"
                      >
                        Hoje
                      </button>
                      <button
                        type="button"
                        onClick={() => shiftMonth(1)}
                        aria-label="Próximo mês"
                        className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Weekday Column Headers */}
                <div className="grid grid-cols-7 border-b border-slate-800 bg-[#0D1624] text-center text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  {WEEKDAYS_PT.map((wd) => (
                    <div key={wd} className="border-r border-slate-800/70 py-2 last:border-r-0">
                      {wd}
                    </div>
                  ))}
                </div>

                {/* 7-Column FIFA-Style Calendar Grid */}
                <div className="grid grid-cols-7">
                  {monthCells.map((cell) => {
                    const fx = fixtureByDate.get(cell.isoDate);
                    const isToday = cell.isoDate === currentDate;
                    const trainingMark = trainingMarkersByDate.get(cell.isoDate);

                    const home = fx ? clubsMap.get(fx.homeClubId) : undefined;
                    const away = fx ? clubsMap.get(fx.awayClubId) : undefined;
                    const isUserHome = fx ? fx.homeClubId === currentClub.id : false;
                    const opponent = fx ? (isUserHome ? away : home) : undefined;
                    const isNextMatch = fx ? nextMatch?.id === fx.id : false;
                    const isSelected = fx ? highlightedFixture?.id === fx.id : false;

                    const ug = fx && fx.played ? (isUserHome ? fx.homeGoals : fx.awayGoals) : undefined;
                    const og = fx && fx.played ? (isUserHome ? fx.awayGoals : fx.homeGoals) : undefined;
                    const resTag =
                      ug !== undefined && og !== undefined
                        ? ug > og
                          ? 'V'
                          : ug === og
                          ? 'E'
                          : 'D'
                        : null;

                    return (
                      <div
                        key={cell.isoDate}
                        onClick={() => {
                          if (fx) {
                            setSelectedMatchId(fx.id);
                          } else if (cell.inCurrentMonth && cell.isoDate > currentDate && onUpdateTrainingSchedule) {
                            setEditingDayIso((prev) => (prev === cell.isoDate ? null : cell.isoDate));
                          } else if (trainingMark && onOpenTrainingModal) {
                            onOpenTrainingModal();
                          }
                        }}
                        className={`relative min-h-[88px] sm:min-h-[104px] border-r border-b border-slate-800/80 p-1.5 sm:p-2 transition-colors flex flex-col justify-between ${
                          fx
                            ? `${getFixtureCellSurface(fx)} cursor-pointer hover:brightness-110`
                            : cell.inCurrentMonth
                            ? 'bg-[#0C1421]/90 hover:bg-[#111C2D] cursor-pointer'
                            : 'bg-[#080D15] opacity-45'
                        } ${isToday ? 'ring-2 ring-inset ring-emerald-400' : ''} ${
                          isSelected && !isToday ? 'ring-2 ring-inset ring-sky-400/90' : ''
                        }`}
                      >
                        {/* Top row: Day number + status indicator */}
                        <div className="flex items-start justify-between gap-1">
                          <span
                            className={`font-mono text-base sm:text-xl font-bold leading-none tabular-nums ${
                              fx
                                ? 'text-white'
                                : isToday
                                ? 'text-emerald-400'
                                : cell.inCurrentMonth
                                ? 'text-slate-200'
                                : 'text-slate-600'
                            }`}
                          >
                            {cell.dayNum}
                          </span>

                          {isToday && (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                              Hoje
                            </span>
                          )}
                          {!isToday && isNextMatch && (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                              Próximo
                            </span>
                          )}
                        </div>

                        {/* Match Card Content inside Day Cell (Casa/Fora + Comp + Opponent Crest) */}
                        {fx && opponent && (
                          <div className="mt-1 flex items-end justify-between gap-1">
                            <div className="min-w-0 leading-tight">
                              <div className="text-[11px] font-bold text-slate-100">
                                {isUserHome ? 'Casa' : 'Fora'}
                              </div>
                              <div className="text-[10px] font-extrabold tracking-wide text-slate-300 uppercase">
                                {getShortCompetitionTag(fx)}
                              </div>
                              {fx.played && ug !== undefined && og !== undefined && (
                                <div
                                  className={`mt-0.5 font-mono text-[11px] font-extrabold tabular-nums ${
                                    resTag === 'V'
                                      ? 'text-emerald-400'
                                      : resTag === 'E'
                                      ? 'text-amber-300'
                                      : 'text-rose-400'
                                  }`}
                                >
                                  {ug}x{og} ({resTag})
                                </div>
                              )}
                            </div>

                            <div className="shrink-0">
                              <ClubBadge
                                crest={opponent.crest}
                                shortName={opponent.shortName}
                                clubId={opponent.id}
                                size={30}
                              />
                            </div>
                          </div>
                        )}

                        {/* Training / Folga Marker on Non-Match Days */}
                        {!fx && trainingMark && cell.inCurrentMonth && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (cell.isoDate > currentDate && onUpdateTrainingSchedule) {
                                setEditingDayIso((prev) => (prev === cell.isoDate ? null : cell.isoDate));
                              } else {
                                onOpenTrainingModal?.();
                              }
                            }}
                            title={
                              cell.isoDate > currentDate
                                ? 'Clique para escolher o treino ou Folga deste dia'
                                : 'Abrir Centro de Treinos'
                            }
                            className={`mt-auto w-full rounded px-1.5 py-1 text-left text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors border ${
                              trainingMark.kind === 'done'
                                ? 'bg-emerald-950/75 border-emerald-500/45 text-emerald-300'
                                : trainingMark.kind === 'folga_done'
                                ? 'bg-sky-950/75 border-sky-500/45 text-sky-200'
                                : trainingMark.kind === 'folga'
                                ? 'bg-sky-950/55 border-sky-500/40 text-sky-300 hover:bg-sky-900/50'
                                : trainingMark.kind === 'recovery'
                                ? 'bg-teal-950/60 border-teal-500/35 text-teal-300 hover:bg-teal-900/50'
                                : 'bg-amber-950/55 border-amber-500/40 text-amber-200 hover:bg-amber-900/55'
                            }`}
                          >
                            {trainingMark.kind === 'done' ? (
                              <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-400" />
                            ) : trainingMark.kind === 'folga' || trainingMark.kind === 'folga_done' ? (
                              <Coffee className="h-3 w-3 shrink-0 text-sky-300" />
                            ) : trainingMark.kind === 'recovery' ? (
                              <Activity className="h-3 w-3 shrink-0 text-teal-400" />
                            ) : (
                              <Dumbbell className="h-3 w-3 shrink-0" />
                            )}
                            <span className="truncate">{trainingMark.label}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inline Day Schedule & Folga Editor Strip when a future day is clicked */}
                {editingDayIso && onUpdateTrainingSchedule && (
                  <div className="border-t border-emerald-500/40 bg-[#101C2C] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <span className="font-bold text-emerald-400">
                        Dia selecionado: {formatDateBR(editingDayIso)} ({WEEKDAYS_PT[getDayOfWeekUTC(editingDayIso)]})
                      </span>
                      <span className="ml-2 text-slate-400">
                        Escolha o treino específico para esta data ou marque Folga:
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {DAY_PLAN_CHOICES.map((ch) => {
                        const isCur = effectiveSchedule.dateOverrides?.[editingDayIso] === ch.value;
                        return (
                          <button
                            key={ch.value}
                            type="button"
                            onClick={() => handleSetDayOverride(editingDayIso, ch.value)}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer transition ${
                              isCur
                                ? 'bg-emerald-500 text-slate-950'
                                : ch.value === 'folga'
                                ? 'border border-sky-500/40 bg-sky-950/40 text-sky-200 hover:bg-sky-900/60'
                                : 'border border-slate-700 bg-[#0B1117] text-slate-200 hover:bg-slate-800'
                            }`}
                          >
                            {ch.label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => handleSetDayOverride(editingDayIso, 'default')}
                        className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
                      >
                        Padrão Semanal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomFriendlyDate(editingDayIso);
                          setEditingDayIso(null);
                          setTab('friendly');
                        }}
                        className="rounded-md border border-indigo-500/40 bg-indigo-950/40 px-2.5 py-1 text-[11px] font-bold text-indigo-200 hover:bg-indigo-900/60 cursor-pointer"
                      >
                        + Marcar Amistoso
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingDayIso(null)}
                        aria-label="Fechar edição do dia"
                        className="rounded-md p-1 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Legend Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#080E17] px-4 py-2.5 text-[11px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/80" />
                      Liga / Estadual
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/80" />
                      Continental / Mundial
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/80" />
                      Copa Nacional
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-200">
                      <Dumbbell className="h-3 w-3" />
                      Treino (clique no dia para mudar)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sky-300">
                      <Coffee className="h-3 w-3" />
                      Folga (descanso)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-teal-300">
                      <Activity className="h-3 w-3" />
                      Regenerativo pós-jogo
                    </span>
                  </div>
                  <span>Clique em dias futuros para ajustar treino/folga</span>
                </div>
              </div>

              {/* Selected Match Spotlight Strip */}
              {highlightedFixture && (() => {
                const h = clubsMap.get(highlightedFixture.homeClubId);
                const a = clubsMap.get(highlightedFixture.awayClubId);
                const isNext = nextMatch?.id === highlightedFixture.id;
                return (
                  <div className="rounded-xl border border-slate-800 bg-[#121A22] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2.5">
                        {h && <ClubBadge crest={h.crest} shortName={h.shortName} clubId={h.id} size={36} />}
                        <span className="text-sm font-bold text-white">{h?.name}</span>
                        <span className="font-mono text-sm font-extrabold text-emerald-400 px-2 tabular-nums">
                          {highlightedFixture.played
                            ? `${highlightedFixture.homeGoals} x ${highlightedFixture.awayGoals}`
                            : 'vs'}
                        </span>
                        <span className="text-sm font-bold text-white">{a?.name}</span>
                        {a && <ClubBadge crest={a.crest} shortName={a.shortName} clubId={a.id} size={36} />}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="text-slate-300">
                        {highlightedFixture.competitionName} · {highlightedFixture.roundLabel} ·{' '}
                        <span className="font-mono tabular-nums">{formatDateBR(highlightedFixture.date)}</span>
                      </span>
                      {isNext && (
                        <button
                          type="button"
                          onClick={onPlayNextMatch}
                          className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
                          style={{ backgroundColor: theme.primaryButtonBg }}
                        >
                          <Play className="h-3.5 w-3.5" />
                          Jogar Agora
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#121A22]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-[#0B1117] text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Data</th>
                    <th className="px-4 py-3 font-medium">Competição</th>
                    <th className="px-4 py-3 font-medium">Mandante</th>
                    <th className="px-4 py-3 font-medium text-center">Placar</th>
                    <th className="px-4 py-3 font-medium">Visitante</th>
                    <th className="px-4 py-3 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {clubFixtures.map((fx: MatchFixture) => {
                    const home = clubsMap.get(fx.homeClubId);
                    const away = clubsMap.get(fx.awayClubId);
                    const isNext = nextMatch?.id === fx.id;
                    const userHome = fx.homeClubId === currentClub?.id;
                    const userGoals = userHome ? fx.homeGoals : fx.awayGoals;
                    const oppGoals = userHome ? fx.awayGoals : fx.homeGoals;
                    const outcome =
                      !fx.played || userGoals === undefined || oppGoals === undefined
                        ? null
                        : userGoals > oppGoals
                        ? 'V'
                        : userGoals === oppGoals
                        ? 'E'
                        : 'D';

                    return (
                      <tr
                        key={fx.id}
                        className={isNext ? 'bg-emerald-500/10' : 'hover:bg-slate-800/30'}
                      >
                        <td className="px-4 py-3 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                          {formatDateBR(fx.date)}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          <p className="font-medium text-white">{fx.competitionName}</p>
                          <p className="text-[11px] text-slate-400">{fx.roundLabel}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {home && <ClubBadge crest={home.crest} shortName={home.shortName} clubId={home.id} size={24} />}
                            <span className={fx.homeClubId === currentClub?.id ? 'font-bold text-emerald-300' : 'text-white'}>
                              {home?.name || fx.homeClubId}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center font-mono font-bold tabular-nums text-white">
                          {fx.played ? `${fx.homeGoals} x ${fx.awayGoals}` : 'vs'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {away && <ClubBadge crest={away.crest} shortName={away.shortName} clubId={away.id} size={24} />}
                            <span className={fx.awayClubId === currentClub?.id ? 'font-bold text-emerald-300' : 'text-white'}>
                              {away?.name || fx.awayClubId}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {outcome ? (
                            <span
                              className={`font-mono font-bold ${
                                outcome === 'V'
                                  ? 'text-emerald-400'
                                  : outcome === 'E'
                                  ? 'text-amber-400'
                                  : 'text-red-400'
                              }`}
                            >
                              {outcome === 'V' ? 'Vitória' : outcome === 'E' ? 'Empate' : 'Derrota'}
                            </span>
                          ) : isNext ? (
                            <button
                              type="button"
                              onClick={onPlayNextMatch}
                              className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
                            >
                              Jogar Agora
                            </button>
                          ) : (
                            <span className="text-slate-500">Agendado</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* TAB 2: LEAGUE ROUNDS */}
      {tab === 'league' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {leagueRounds.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRound(r)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-mono cursor-pointer ${
                  selectedRound === r
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'border border-slate-800 bg-[#121A22] text-slate-400 hover:text-white'
                }`}
              >
                R{r}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {roundFixtures.map((fx) => {
              const home = clubsMap.get(fx.homeClubId);
              const away = clubsMap.get(fx.awayClubId);
              return (
                <div
                  key={fx.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#121A22] px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {home && <ClubBadge crest={home.crest} shortName={home.shortName} clubId={home.id} size={28} />}
                    <span className="truncate font-semibold text-white">{home?.name}</span>
                  </div>
                  <div className="px-3 text-center shrink-0 font-mono">
                    <span className="text-sm font-bold text-emerald-400 tabular-nums">
                      {fx.played ? `${fx.homeGoals} x ${fx.awayGoals}` : 'x'}
                    </span>
                    <p className="text-[10px] text-slate-500">{formatDateBR(fx.date)}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                    <span className="truncate font-semibold text-white text-right">{away?.name}</span>
                    {away && <ClubBadge crest={away.crest} shortName={away.shortName} clubId={away.id} size={28} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: FRIENDLY */}
      {tab === 'friendly' && currentClub && (
        <div className="rounded-xl border border-slate-800 bg-[#121A22] p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Agendar Partida Amistosa</h2>
          <p className="text-xs text-slate-400">
            Ideal para testar formações táticas, dar ritmo aos reservas e gerar renda extra de bilheteria antes da próxima rodada oficial. Data selecionada: <span className="text-emerald-400 font-mono">{formatDateBR(suggestedFriendlyDate)}</span>.
          </p>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Data do Amistoso</label>
              <input
                type="date"
                min={currentDate}
                value={suggestedFriendlyDate}
                onChange={(e) => setCustomFriendlyDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Escolha o adversário</label>
              <select
                value={friendlyOpponentId || friendlyCandidates[0]?.id || ''}
                onChange={(e) => setFriendlyOpponentId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2.5 text-sm text-white"
              >
                {friendlyCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.city} · Rep {c.reputation})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                const target = friendlyOpponentId || friendlyCandidates[0]?.id;
                if (target) {
                  onScheduleFriendly(target, suggestedFriendlyDate);
                  setCustomFriendlyDate('');
                  setTab('club');
                  setClubViewMode('grid');
                }
              }}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Confirmar Amistoso em {formatDateBR(suggestedFriendlyDate)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
