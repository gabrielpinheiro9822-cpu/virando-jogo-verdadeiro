import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  Coins,
  Crosshair,
  Crown,
  Dumbbell,
  FastForward,
  FileText,
  Gavel,
  Landmark,
  LayoutGrid,
  Link2,
  MessageSquare,
  Mic,
  Play,
  RotateCcw,
  Shield,
  StepForward,
  Trophy,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  CareerSave,
  CareerSection,
  Club,
  Country,
  Division,
  MatchFixture,
  Player,
  PositionCode,
} from '../types/game';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import { getClubTheme } from '../utils/clubTheme';
import { getPlayerAvailabilityStatus, hasSponsorForSeason } from '../utils/financeAndTraining';
import { ClubBadge } from './ClubBadge';
import { KitPreview } from './KitPreview';
import { PlayerStarBadge } from './PlayerStarBadge';
import { sortStandingsRows } from '../engine/seasonEngine';

interface BrasfootHomeScreenProps {
  save: CareerSave;
  currentClub: Club;
  currentCountry?: Country;
  currentDivision?: Division | null;
  clubSquad: Player[];
  nextMatch: MatchFixture | null;
  clubsMap: Map<string, Club>;
  showCrestEditor: boolean;
  crestUrlDraft: string;
  onSetCrestUrlDraft: (val: string) => void;
  onToggleCrestEditor: () => void;
  onTriggerCrestUpload: () => void;
  onSaveClubCrestUrl: () => void;
  onRestoreOfficialCrest: () => void;
  onPlayNextMatch: () => void;
  playButtonLabel?: string;
  onAdvanceOneDay?: () => void;
  onNavigateSection: (sec: CareerSection) => void;
  onInspectPlayerInSquad: (playerId: string) => void;
  onToggleTransferList: (playerId: string) => void;
  onConvinceTransferStay?: (playerId: string) => void;
  onOpenScoutModal: () => void;
  onQuickSellOrAuctionPlayer: (playerId: string) => void;
  onOpenStadiumModal: () => void;
  onOpenTrainingModal?: () => void;
  onOpenFinancesHub?: (tab?: 'stadium' | 'sponsors' | 'bank') => void;
  onOpenSponsorModal?: () => void;
  onOpenInterview: () => void;
  onOpenFullTable?: (compId: string) => void;
  onUpdateSave: (next: CareerSave, immediate?: boolean) => void;
  onFlashSaved: (msg: string) => void;
}

function getBrasfootPosCode(pos: PositionCode): 'G' | 'L' | 'Z' | 'M' | 'A' {
  if (pos === 'GOL') return 'G';
  if (pos === 'LD' || pos === 'LE') return 'L';
  if (pos === 'ZAG') return 'Z';
  if (pos === 'VOL' || pos === 'MC' || pos === 'MEI') return 'M';
  return 'A';
}

function getPosSortOrder(pos: PositionCode): number {
  const code = getBrasfootPosCode(pos);
  switch (code) {
    case 'G':
      return 0;
    case 'L':
      return 1;
    case 'Z':
      return 2;
    case 'M':
      return 3;
    case 'A':
      return 4;
  }
}

function getPositionRowStyle(pos: PositionCode, isSelected: boolean): string {
  const code = getBrasfootPosCode(pos);
  const ring = isSelected ? 'ring-2 ring-inset ring-white brightness-110' : 'hover:brightness-105';
  switch (code) {
    case 'G':
      return `bg-[#3C6B1E] text-white ${ring}`;
    case 'L':
      return `bg-[#ABA522] text-[#0F172A] ${ring}`;
    case 'Z':
      return `bg-[#1565C0] text-white ${ring}`;
    case 'M':
      return `bg-[#0F7B38] text-white ${ring}`;
    case 'A':
      return `bg-[#C92A2A] text-white ${ring}`;
  }
}

function getPosFullName(pos: PositionCode): string {
  switch (pos) {
    case 'GOL':
      return 'Goleiro';
    case 'LD':
      return 'Lateral Direito';
    case 'LE':
      return 'Lateral Esquerdo';
    case 'ZAG':
      return 'Zagueiro';
    case 'VOL':
      return 'Volante';
    case 'MC':
      return 'Meio-Campo';
    case 'MEI':
      return 'Meia Armador';
    case 'PD':
      return 'Ponta Direita';
    case 'PE':
      return 'Ponta Esquerda';
    case 'ATA':
      return 'Atacante';
  }
}

function getCompactCurrency(amount: number): string {
  if (amount >= 1_000_000_000) {
    const b = amount / 1_000_000_000;
    return `${b.toFixed(2).replace('.', ',')}B`;
  }
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')}M`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)} mil`;
  }
  return `${amount}`;
}

function getFootShort(foot: Player['preferredFoot']): string {
  if (foot === 'Esquerdo') return 'E';
  if (foot === 'Ambidestro') return 'A';
  return 'D';
}

function getPlayerCharacteristics(p: Player): string {
  const t = p.attributes.technical;
  const ph = p.attributes.physical;
  const m = p.attributes.mental;

  if (p.primaryPosition === 'GOL') {
    const pairs: [string, number][] = [
      ['Ref', t.goalkeeping],
      ['Col', m.positioning],
      ['DPe', m.composure],
      ['SGo', ph.pace],
    ];
    return pairs
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map((x) => x[0])
      .join('/');
  }

  const pairs: [string, number][] = [
    ['Pas', t.passing],
    ['Fin', t.finishing],
    ['Dri', t.dribbling],
    ['Mar', t.marking],
    ['Cru', t.crossing],
    ['Vel', ph.pace],
    ['Res', ph.stamina],
    ['For', ph.strength],
    ['Arm', m.vision],
    ['Col', m.positioning],
  ];
  return pairs
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map((x) => x[0])
    .join('/');
}

function getSector(pos: PositionCode): 'GOL' | 'DEF' | 'MEI' | 'ATA' {
  if (pos === 'GOL') return 'GOL';
  if (pos === 'ZAG' || pos === 'LD' || pos === 'LE') return 'DEF';
  if (pos === 'VOL' || pos === 'MC' || pos === 'MEI') return 'MEI';
  return 'ATA';
}

export const BrasfootHomeScreen: React.FC<BrasfootHomeScreenProps> = ({
  save,
  currentClub,
  currentCountry,
  currentDivision,
  clubSquad,
  nextMatch,
  clubsMap,
  showCrestEditor,
  crestUrlDraft,
  onSetCrestUrlDraft,
  onToggleCrestEditor,
  onTriggerCrestUpload,
  onSaveClubCrestUrl,
  onRestoreOfficialCrest,
  onPlayNextMatch,
  playButtonLabel,
  onAdvanceOneDay,
  onNavigateSection,
  onInspectPlayerInSquad,
  onToggleTransferList,
  onConvinceTransferStay,
  onOpenScoutModal,
  onQuickSellOrAuctionPlayer,
  onOpenStadiumModal,
  onOpenTrainingModal,
  onOpenFinancesHub,
  onOpenSponsorModal,
  onOpenInterview,
  onOpenFullTable,
  onUpdateSave,
  onFlashSaved,
}) => {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    clubSquad[0]?.id || ''
  );
  const [showNewsDrawer, setShowNewsDrawer] = useState(false);

  const unreadNewsCount = useMemo(
    () => save.news.filter((n) => n.read === false).length,
    [save.news]
  );

  const selectedKit = save.selectedKit || 'home';
  const theme = useMemo(() => getClubTheme(currentClub), [currentClub]);

  const starterIdSet = useMemo(
    () => new Set(save.tactics.starters.map((s) => s.playerId)),
    [save.tactics.starters]
  );

  const sortedSquad = useMemo(() => {
    return [...clubSquad].sort((a, b) => {
      const posDiff = getPosSortOrder(a.primaryPosition) - getPosSortOrder(b.primaryPosition);
      if (posDiff !== 0) return posDiff;
      const aStarter = starterIdSet.has(a.id) ? 0 : 1;
      const bStarter = starterIdSet.has(b.id) ? 0 : 1;
      if (aStarter !== bStarter) return aStarter - bStarter;
      return b.overall - a.overall;
    });
  }, [clubSquad, starterIdSet]);

  const selectedPlayer = useMemo(() => {
    return (
      sortedSquad.find((p) => p.id === selectedPlayerId) ||
      sortedSquad[0] ||
      null
    );
  }, [sortedSquad, selectedPlayerId]);

  const nextIsHome = nextMatch ? nextMatch.homeClubId === currentClub.id : true;
  const nextOpponent = nextMatch
    ? clubsMap.get(nextIsHome ? nextMatch.awayClubId : nextMatch.homeClubId) || null
    : null;

  const fanConfidence = useMemo(() => {
    const base = currentClub.boardConfidence;
    const wins = save.coach.careerStats.wins;
    const losses = save.coach.careerStats.losses;
    const delta = (wins - losses) * 2;
    return Math.max(25, Math.min(99, base - 5 + delta));
  }, [currentClub.boardConfidence, save.coach.careerStats.wins, save.coach.careerStats.losses]);

  const playerStatsMap = save.seasonState?.playerStats || {};
  const transferListedSet = useMemo(
    () => new Set(save.seasonState?.transferListedIds || []),
    [save.seasonState?.transferListedIds]
  );

  const miniStandings = useMemo(() => {
    const raw = save.seasonState?.standings?.[currentClub.divisionId] || [];
    if (raw.length === 0) return [];
    const filtered =
      currentClub.divisionId === 'bra_d' && currentClub.groupName
        ? raw.filter((r) => clubsMap.get(r.clubId)?.groupName === currentClub.groupName)
        : raw;
    const sorted = sortStandingsRows(filtered.length > 0 ? filtered : raw, clubsMap);
    const items = sorted.slice(0, 4).map((row, idx) => ({ row, pos: idx + 1, separated: false }));
    const userIdx = sorted.findIndex((r) => r.clubId === currentClub.id);
    if (userIdx >= 4) {
      items.push({ row: sorted[userIdx], pos: userIdx + 1, separated: userIdx > 4 });
    }
    return items;
  }, [save.seasonState?.standings, currentClub.divisionId, currentClub.groupName, currentClub.id, clubsMap]);

  const handleToggleStarter = (player: Player) => {
    const starters = [...save.tactics.starters];
    const benchIds = [...save.tactics.benchIds];
    const existingIdx = starters.findIndex((s) => s.playerId === player.id);

    if (existingIdx >= 0) {
      // Replace this starter with best available bench/reserve player of same sector (or any)
      const sector = getSector(player.primaryPosition);
      const candidates = sortedSquad.filter(
        (c) =>
          c.id !== player.id &&
          !starterIdSet.has(c.id) &&
          !getPlayerAvailabilityStatus(c, nextMatch?.competitionId).unavailable
      );
      const replacement =
        candidates.find((c) => getSector(c.primaryPosition) === sector) || candidates[0];
      if (!replacement) {
        onFlashSaved('Não há outro jogador disponível no banco para substituir.');
        return;
      }
      starters[existingIdx] = {
        ...starters[existingIdx],
        playerId: replacement.id,
      };
      const nextBench = [
        player.id,
        ...benchIds.filter((id) => id !== replacement.id && id !== player.id),
      ].slice(0, 7);
      onUpdateSave({
        ...save,
        tactics: {
          ...save.tactics,
          starters,
          benchIds: nextBench,
        },
      });
      onFlashSaved(`${replacement.name} entrou nos 11 titulares.`);
      return;
    }

    const availStatus = getPlayerAvailabilityStatus(player, nextMatch?.competitionId);
    if (availStatus.unavailable) {
      onFlashSaved(`${player.name} está indisponível: ${availStatus.description}.`);
      return;
    }

    // Put clicked player into Starting XI replacing lowest OVR starter in same sector (or overall)
    const sector = getSector(player.primaryPosition);
    const matchingSlots = starters
      .map((s, idx) => ({
        idx,
        pl: sortedSquad.find((p) => p.id === s.playerId),
      }))
      .filter((item) => item.pl && getSector(item.pl.primaryPosition) === sector);

    const pool =
      matchingSlots.length > 0
        ? matchingSlots
        : starters.map((s, idx) => ({
            idx,
            pl: sortedSquad.find((p) => p.id === s.playerId),
          }));

    const sortedPool = [...pool].sort(
      (a, b) => (a.pl?.overall || 0) - (b.pl?.overall || 0)
    );
    const target = sortedPool[0];
    if (!target) return;

    const replacedId = starters[target.idx].playerId;
    starters[target.idx] = {
      ...starters[target.idx],
      playerId: player.id,
    };
    const nextBench = [
      replacedId,
      ...benchIds.filter((id) => id !== player.id && id !== replacedId),
    ].slice(0, 7);

    onUpdateSave({
      ...save,
      tactics: {
        ...save.tactics,
        starters,
        benchIds: nextBench,
      },
    });
    onFlashSaved(`${player.name} escalado como titular!`);
  };

  const handleSetCaptain = (player: Player) => {
    onUpdateSave({
      ...save,
      tactics: {
        ...save.tactics,
        captainId: player.id,
      },
    });
    onFlashSaved(`${player.name} definido como capitão.`);
  };

  const handleSelectKit = (kitKey: 'home' | 'away' | 'third') => {
    const label = kitKey === 'home' ? '1º Uniforme' : kitKey === 'away' ? '2º Uniforme' : '3º Uniforme';
    onUpdateSave({
      ...save,
      selectedKit: kitKey,
    });
    onFlashSaved(`${label} selecionado para o jogo!`);
  };

  const handleChangeShirtNumber = (player: Player, rawNum: number) => {
    const num = Math.max(1, Math.min(99, Math.floor(rawNum || 1)));
    const prevNum = player.shirtNumber ?? 99;
    if (num === prevNum) return;

    const conflicting = clubSquad.find((p) => p.id !== player.id && p.shirtNumber === num);
    const nextPlayers = save.players.map((p) => {
      if (p.id === player.id) return { ...p, shirtNumber: num };
      if (conflicting && p.id === conflicting.id) return { ...p, shirtNumber: prevNum };
      return p;
    });

    onUpdateSave({
      ...save,
      players: nextPlayers,
    });
    onFlashSaved(
      conflicting
        ? `Camisa #${num} atribuída a ${player.name} (trocada com ${conflicting.name} → #${prevNum}).`
        : `${player.name} agora veste a camisa #${num}.`
    );
  };

  const handleToggleNewsDrawer = () => {
    const opening = !showNewsDrawer;
    setShowNewsDrawer(opening);
    if (opening && unreadNewsCount > 0) {
      onUpdateSave({
        ...save,
        news: save.news.map((n) => (n.read === false ? { ...n, read: true } : n)),
      });
    }
  };

  const selectedStats = selectedPlayer ? playerStatsMap[selectedPlayer.id] : undefined;
  const selectedMatchRating =
    selectedPlayer && selectedStats && selectedStats.matches > 0
      ? (6.4 + Math.min(2.2, (selectedStats.goals * 0.45 + selectedStats.assists * 0.3) / selectedStats.matches + (selectedPlayer.morale - 65) / 80)).toFixed(2).replace('.', ',')
      : '--';

  return (
    <div
      className="min-h-[calc(100vh-56px)] p-2.5 sm:p-4 text-[#0F172A] transition-colors"
      style={{ backgroundColor: theme.canvasBg }}
    >
      {showCrestEditor && (
        <section className="mb-3 rounded-lg border border-slate-700 bg-[#121A22] p-4 text-slate-100 space-y-3 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <p className="text-xs font-bold text-white">
              Personalizar Escudo · {currentClub.name}
            </p>
            <button
              type="button"
              onClick={onToggleCrestEditor}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fechar editor de escudo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTriggerCrestUpload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-emerald-400" />
              Enviar Imagem (PNG/SVG/JPG)
            </button>
            {currentClub.crest.customImageUrl && (
              <button
                type="button"
                onClick={onRestoreOfficialCrest}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar Escudo Oficial
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="url"
              value={crestUrlDraft}
              onChange={(e) => onSetCrestUrlDraft(e.target.value)}
              placeholder="Ou cole a URL oficial do escudo (https://...)"
              className="flex-1 min-w-[240px] rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2 text-xs text-white placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={onSaveClubCrestUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" />
              Aplicar URL
            </button>
          </div>
        </section>
      )}

      {showNewsDrawer && (
        <section className="mb-3 rounded-lg border border-slate-700 bg-[#121A22] p-4 text-slate-100 space-y-3 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <p className="text-xs font-bold text-white">
              Central de Notícias do Clube ({save.news.length})
            </p>
            <button
              type="button"
              onClick={() => setShowNewsDrawer(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fechar notícias"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-52 overflow-y-auto pr-1">
            {save.news.slice(0, 9).map((item) => (
              <div key={item.id} className="rounded border border-slate-800 bg-[#0B1117] p-2.5 text-xs">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <span className="font-semibold">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-400 tabular-nums">{formatDateBR(item.date)}</span>
                </div>
                <p className="font-semibold text-white mt-0.5">{item.title}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{item.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {save.displacedClubNote && (
        <div className="mb-2.5 rounded border border-emerald-900/40 bg-emerald-950/90 px-3 py-2 text-xs text-emerald-200">
          {save.displacedClubNote}
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
        {/* LEFT COLUMN — CLASSIC BRASFOOT CLUB & MATCH & PLAYER PANEL */}
        <aside className="w-full lg:w-[330px] xl:w-[348px] shrink-0 space-y-2.5">
          {/* Club Crest, Name, Coach & 2027 Kits */}
          <div className="flex items-start gap-3 px-1">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <ClubBadge
                crest={currentClub.crest}
                shortName={currentClub.shortName}
                clubId={currentClub.id}
                size={60}
              />
              <button
                type="button"
                onClick={onToggleCrestEditor}
                className="text-[10px] font-semibold hover:underline cursor-pointer whitespace-nowrap"
                style={{ color: theme.titleText }}
              >
                Alterar Escudo
              </button>
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <h1
                className="font-display text-2xl font-bold leading-tight truncate"
                style={{ color: theme.titleText }}
              >
                {currentClub.name}
              </h1>
              <p
                className="text-sm font-bold truncate"
                style={{ color: theme.subtitleText }}
              >
                {save.coach.name}
              </p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded border border-slate-800 bg-[#0B1117] px-2 py-1">
                {(
                  [
                    ['home', '1º', currentClub.kits.home],
                    ['away', '2º', currentClub.kits.away],
                    ['third', '3º', currentClub.kits.third],
                  ] as const
                ).map(([kitKey, label, kitObj]) => {
                  const active = selectedKit === kitKey;
                  return (
                    <button
                      key={kitKey}
                      type="button"
                      onClick={() => handleSelectKit(kitKey)}
                      title={`Escolher ${label} Uniforme para a partida`}
                      className={`rounded p-0.5 transition-all cursor-pointer ${
                        active
                          ? 'ring-2 ring-emerald-400 bg-emerald-500/15'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <KitPreview kit={kitObj} label={active ? `${label} ✓` : label} size={28} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Budget, News & Division */}
          <div className="px-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-bold font-mono tabular-nums ${
                  currentClub.budget < 0 ? 'text-rose-700' : 'text-[#0F172A]'
                }`}
              >
                <Coins
                  className="h-4 w-4"
                  style={{ color: currentClub.budget < 0 ? '#be123c' : theme.titleText }}
                />
                {formatCurrency(currentClub.budget, currentCountry?.currencySymbol)}
                {currentClub.budget < 0 && (
                  <span className="rounded bg-rose-600 px-1.5 py-0.5 font-sans text-[10px] font-bold uppercase text-white">
                    No Vermelho
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={handleToggleNewsDrawer}
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-bold cursor-pointer transition-colors ${
                  unreadNewsCount > 0
                    ? 'text-amber-200 ring-1 ring-amber-400'
                    : 'hover:underline'
                }`}
                style={
                  unreadNewsCount > 0
                    ? { backgroundColor: theme.headerBarBg }
                    : { color: theme.titleText }
                }
                title={
                  unreadNewsCount > 0
                    ? `${unreadNewsCount} notícia(s) não lida(s) — clique para ler`
                    : 'Nenhuma notícia nova (clique para ver o arquivo)'
                }
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span className="font-mono tabular-nums">{unreadNewsCount}</span>
              </button>
            </div>
            <p className="text-xs font-semibold truncate" style={{ color: theme.titleText }}>
              {currentDivision?.name || 'Sem Divisão'}
              {currentClub.groupName ? ` · ${currentClub.groupName}` : ''}
            </p>
          </div>

          {/* Dual Confidence Bars (Diretoria & Torcida) */}
          <div className="grid grid-cols-2 gap-2.5 px-1">
            <div>
              <p className="text-[11px] font-bold mb-0.5 whitespace-nowrap" style={{ color: theme.titleText }}>
                Confiança diretoria:
              </p>
              <div className="relative h-5 w-full border border-[#334155] bg-white overflow-hidden">
                <div
                  className="h-full"
                  style={{ width: `${currentClub.boardConfidence}%`, backgroundColor: theme.meterFill }}
                />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-[#0F172A] tabular-nums">
                  {currentClub.boardConfidence}%
                </span>
              </div>
            </div>
            <div>
              <p className="text-[11px] font-bold mb-0.5 whitespace-nowrap" style={{ color: theme.titleText }}>
                Confiança torcida:
              </p>
              <div className="relative h-5 w-full border border-[#334155] bg-white overflow-hidden">
                <div
                  className="h-full"
                  style={{ width: `${fanConfidence}%`, backgroundColor: theme.meterFill }}
                />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-[#0F172A] tabular-nums">
                  {fanConfidence}%
                </span>
              </div>
            </div>
          </div>

          {/* Próximo Jogo Box themed by club */}
          <div className="border" style={{ borderColor: theme.headerBarBg, backgroundColor: theme.panelBg }}>
            <div
              className="px-2.5 py-1 flex items-center justify-between text-xs font-bold"
              style={{ backgroundColor: theme.headerBarBg, color: theme.headerBarText }}
            >
              <span>Próximo Jogo - {nextIsHome ? 'Casa' : 'Fora'}</span>
              {nextMatch && (
                <span className="font-mono tabular-nums text-[11px] text-amber-200">
                  {formatDateBR(nextMatch.date)}
                </span>
              )}
            </div>

            {nextMatch && nextOpponent ? (
              <div className="p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubBadge
                      crest={nextOpponent.crest}
                      shortName={nextOpponent.shortName}
                      clubId={nextOpponent.id}
                      size={46}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F172A] truncate">
                        {nextOpponent.name}
                      </p>
                      <p className="text-[11px] font-semibold truncate" style={{ color: theme.titleText }}>
                        {nextMatch.competitionName}
                      </p>
                      <p className="text-[11px] text-[#0F172A] truncate">
                        {nextMatch.roundLabel}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('calendar')}
                    className="shrink-0 rounded border border-slate-700/50 bg-white/85 p-1.5 text-[#0F172A] hover:bg-white cursor-pointer"
                    title="Abrir Agenda Completa"
                    aria-label="Abrir Agenda Completa"
                  >
                    <FileText className="h-4 w-4" style={{ color: theme.titleText }} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onOpenScoutModal}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded border border-slate-600/40 bg-white/90 px-2.5 py-1 text-[11px] font-bold hover:bg-white cursor-pointer"
                  style={{ color: theme.titleText }}
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  Analisar Adversário &amp; Planejar Tática
                </button>
              </div>
            ) : (
              <div className="p-3 text-center text-xs font-semibold text-[#0F172A]">
                Temporada ou fase atual concluída.
              </div>
            )}
          </div>

          {/* Escalar Time, +1 Dia & Direto pro Jogo Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigateSection('tactics')}
              className="inline-flex items-center justify-center gap-1.5 rounded border border-slate-600 bg-gradient-to-b from-white to-slate-200 px-3 py-2 text-xs font-bold text-[#0F172A] shadow-sm hover:from-slate-50 hover:to-slate-300 whitespace-nowrap cursor-pointer"
            >
              <LayoutGrid className="h-3.5 w-3.5" style={{ color: theme.titleText }} />
              Escalar Time
            </button>
            <button
              type="button"
              onClick={nextMatch ? onPlayNextMatch : () => onNavigateSection('calendar')}
              title={
                nextMatch && nextMatch.date > save.currentDate
                  ? 'Avança direto para o dia do jogo (treinos e folgas rodam automaticamente)'
                  : undefined
              }
              className="inline-flex items-center justify-center gap-1.5 rounded border px-3 py-2 text-xs font-bold shadow-sm hover:brightness-110 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: theme.primaryButtonBg,
                color: theme.primaryButtonText,
                borderColor: theme.borderColor,
              }}
            >
              {nextMatch && nextMatch.date > save.currentDate ? (
                <>
                  <FastForward className="h-3.5 w-3.5" />
                  {playButtonLabel || 'Direto pro Jogo'}
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  {playButtonLabel || (nextMatch ? 'Jogar Partida' : 'Ver Agenda')}
                </>
              )}
            </button>
          </div>
          {onAdvanceOneDay && (!nextMatch || nextMatch.date > save.currentDate) && (
            <button
              type="button"
              onClick={onAdvanceOneDay}
              title="Avança 1 dia no calendário executando o treino ou folga programado"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded border border-emerald-700/60 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-900 shadow-xs hover:bg-emerald-100 whitespace-nowrap cursor-pointer"
            >
              <StepForward className="h-3.5 w-3.5 text-emerald-700" />
              Avançar Dia por Dia (+1 Dia · Treino/Folga Automático)
            </button>
          )}

          {/* Treinos Semanais & Banco/Patrocínio Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            {onOpenTrainingModal && (
              <button
                type="button"
                onClick={onOpenTrainingModal}
                className="inline-flex items-center justify-center gap-1.5 rounded border border-slate-600/70 bg-white/90 px-2.5 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-xs hover:bg-white whitespace-nowrap cursor-pointer"
              >
                <Dumbbell className="h-3.5 w-3.5 text-emerald-700" />
                Treinos da Semana
              </button>
            )}
            {onOpenFinancesHub && (
              <button
                type="button"
                onClick={() => onOpenFinancesHub('bank')}
                className="inline-flex items-center justify-center gap-1.5 rounded border border-slate-600/70 bg-white/90 px-2.5 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-xs hover:bg-white whitespace-nowrap cursor-pointer"
              >
                <Landmark className="h-3.5 w-3.5 text-sky-700" />
                Banco &amp; Patrocínio
              </button>
            )}
          </div>

          {!hasSponsorForSeason(save.seasonState, currentClub.id, save.season) && onOpenSponsorModal && (
            <button
              type="button"
              onClick={onOpenSponsorModal}
              className="w-full rounded border border-amber-600/60 bg-amber-100 px-3 py-1.5 text-left text-[11px] font-bold text-amber-950 hover:bg-amber-200 cursor-pointer"
            >
              Patrocínio {save.season} em aberto — Clique para escolher cota da temporada
            </button>
          )}

          {/* Classificação Atual Mini-Standings Card */}
          {miniStandings.length > 0 && (
            <div className="border" style={{ borderColor: theme.headerBarBg, backgroundColor: theme.panelBg }}>
              <div
                className="px-2.5 py-1 flex items-center justify-between gap-2 text-xs font-bold"
                style={{ backgroundColor: theme.headerBarBg, color: theme.headerBarText }}
              >
                <span className="truncate">
                  Classificação Atual{currentDivision ? ` · ${currentDivision.shortName}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onOpenFullTable
                      ? onOpenFullTable(currentDivision?.id || currentClub.divisionId || 'bra_a')
                      : onNavigateSection('competitions')
                  }
                  className="text-[11px] font-semibold text-amber-200 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Ver Tabela Completa
                </button>
              </div>
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-500/30 text-[#334155] font-semibold bg-white/50">
                    <th className="w-6 py-0.5 pl-2 text-left">#</th>
                    <th className="py-0.5 text-left">Clube</th>
                    <th className="w-7 py-0.5 text-center">J</th>
                    <th className="w-8 py-0.5 text-center">SG</th>
                    <th className="w-8 py-0.5 pr-2 text-right">P</th>
                  </tr>
                </thead>
                <tbody>
                  {miniStandings.map(({ row, pos, separated }) => {
                    const cl = clubsMap.get(row.clubId);
                    const isUser = row.clubId === currentClub.id;
                    const gd = row.goalsFor - row.goalsAgainst;
                    return (
                      <tr
                        key={row.clubId}
                        className={`border-b border-slate-500/20 last:border-b-0 ${
                          separated ? 'border-t-2 border-t-slate-600/40' : ''
                        } ${isUser ? 'bg-amber-200/75 font-bold text-[#0F172A]' : 'text-[#0F172A]'}`}
                      >
                        <td className="py-0.5 pl-2 font-mono tabular-nums">{pos}</td>
                        <td className="py-0.5 pr-1">
                          <div className="flex items-center gap-1 min-w-0">
                            {cl && (
                              <ClubBadge
                                crest={cl.crest}
                                shortName={cl.shortName}
                                clubId={cl.id}
                                size={14}
                              />
                            )}
                            <span className="truncate">{cl?.shortName || row.clubId}</span>
                          </div>
                        </td>
                        <td className="py-0.5 text-center font-mono tabular-nums">{row.played}</td>
                        <td className="py-0.5 text-center font-mono tabular-nums">
                          {gd > 0 ? `+${gd}` : gd}
                        </td>
                        <td className="py-0.5 pr-2 text-right font-mono font-bold tabular-nums">
                          {row.points}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Bottom-Left Selected Player Inspector Box */}
          {selectedPlayer && (
            <div
              className="border"
              style={{ borderColor: theme.secondaryBarBg, backgroundColor: theme.panelBg }}
            >
              <div
                className="px-2.5 py-1 flex items-center justify-between gap-2"
                style={{ backgroundColor: theme.secondaryBarBg, color: theme.secondaryBarText }}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-[10px] font-bold bg-black/30 px-1 py-0.5 rounded shrink-0">
                    {selectedPlayer.nationality.slice(0, 3).toUpperCase()}
                  </span>
                  <PlayerStarBadge tier={selectedPlayer.starTier} size={13} />
                  <span className="text-xs font-bold truncate">
                    {selectedPlayer.name}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold tabular-nums shrink-0">
                  F:{selectedPlayer.overall}
                </span>
              </div>

              <div className="p-2.5 space-y-2 text-xs text-[#0F172A]">
                {/* Quick Player Actions Row */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleStarter(selectedPlayer)}
                    title={
                      starterIdSet.has(selectedPlayer.id)
                        ? 'Mover para o banco'
                        : 'Escalar nos 11 titulares'
                    }
                    className={`rounded border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                      starterIdSet.has(selectedPlayer.id)
                        ? 'text-white'
                        : 'border-slate-700 bg-white/85 text-[#0F172A] hover:bg-white'
                    }`}
                    style={
                      starterIdSet.has(selectedPlayer.id)
                        ? { backgroundColor: theme.primaryButtonBg, borderColor: theme.borderColor }
                        : undefined
                    }
                  >
                    {starterIdSet.has(selectedPlayer.id) ? 'Titular' : 'Escalar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTransferList(selectedPlayer.id)}
                    title={
                      transferListedSet.has(selectedPlayer.id)
                        ? 'Remover da lista de vendas'
                        : 'Colocar à venda'
                    }
                    className={`rounded border p-1.5 cursor-pointer ${
                      transferListedSet.has(selectedPlayer.id)
                        ? 'border-amber-800 bg-amber-500 text-white'
                        : 'border-slate-700 bg-white/85 text-[#7A1418] hover:bg-white'
                    }`}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickSellOrAuctionPlayer(selectedPlayer.id)}
                    title="Leiloar ou Vender Rapidamente"
                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-white/85 px-2 py-1 text-[11px] font-bold text-[#7A1418] hover:bg-white cursor-pointer"
                  >
                    <Gavel className="h-3.5 w-3.5" />
                    Leiloar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetCaptain(selectedPlayer)}
                    title="Definir como Capitão"
                    className={`rounded border p-1.5 cursor-pointer ${
                      save.tactics.captainId === selectedPlayer.id
                        ? 'border-amber-700 bg-amber-400 text-[#0F172A]'
                        : 'border-slate-700 bg-white/85 text-[#0F172A] hover:bg-white'
                    }`}
                  >
                    <Crown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onInspectPlayerInSquad(selectedPlayer.id)}
                    title="Abrir Dossiê Completo do Jogador"
                    className="rounded border border-slate-700 bg-white/85 p-1.5 text-[#0A3080] hover:bg-white cursor-pointer"
                  >
                    <User className="h-3.5 w-3.5" />
                  </button>
                  <label className="ml-auto inline-flex items-center gap-1 rounded border border-slate-700 bg-white/90 px-1.5 py-0.5 text-[11px] font-bold text-[#0F172A]">
                    <span>Nº</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={selectedPlayer.shirtNumber ?? 99}
                      onChange={(e) => handleChangeShirtNumber(selectedPlayer, Number(e.target.value))}
                      className="w-10 bg-transparent text-center font-mono font-bold text-[#0A3080] focus:outline-none"
                      title="Alterar número da camisa (1 a 99)"
                    />
                  </label>
                </div>

                <div>
                  <p className="font-semibold" style={{ color: theme.titleText }}>
                    {getPosFullName(selectedPlayer.primaryPosition)} · Lado {selectedPlayer.preferredFoot} ·{' '}
                    <span className="font-mono tabular-nums">{selectedPlayer.age}</span> anos
                  </p>
                  <p className="text-[11px] font-medium text-[#0F172A]">
                    Contrato até {selectedPlayer.contractEndYear} · Desgaste:{' '}
                    <span className="font-mono font-bold tabular-nums">
                      {selectedPlayer.accumulatedFatigue ?? 0}%
                    </span>
                    {selectedPlayer.positionTraining
                      ? ` · Adaptando → ${selectedPlayer.positionTraining.targetPosition} (${selectedPlayer.positionTraining.progress}%)`
                      : ''}
                  </p>
                  {(() => {
                    const st = getPlayerAvailabilityStatus(selectedPlayer, nextMatch?.competitionId);
                    if (st.unavailable && st.description) {
                      return (
                        <p className="mt-0.5 text-[11px] font-bold text-rose-700">
                          {st.description}
                        </p>
                      );
                    }
                    if (selectedPlayer.age >= 35 && selectedPlayer.retirementIntent === 'aposenta_fim_temporada') {
                      return (
                        <p className="mt-0.5 text-[11px] font-bold text-amber-800">
                          Aposenta no fim da temporada (abra o Dossiê para conversar).
                        </p>
                      );
                    }
                    if (selectedPlayer.transferRequest) {
                      return (
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-1.5 rounded border border-amber-700/40 bg-amber-100/90 px-2 py-1 text-[11px] text-amber-950">
                          <span className="font-bold">
                            Pediu para sair: {selectedPlayer.transferRequest.reason}
                          </span>
                          {onConvinceTransferStay && (
                            <button
                              type="button"
                              onClick={() => onConvinceTransferStay(selectedPlayer.id)}
                              className="rounded bg-amber-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-amber-500 cursor-pointer"
                            >
                              Convencer
                            </button>
                          )}
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold">
                  <span className="font-mono tabular-nums" style={{ color: theme.titleText }}>
                    Valor: {formatCurrency(selectedPlayer.marketValue, currentCountry?.currencySymbol)}
                  </span>
                  <span className="text-[#0F172A] font-mono tabular-nums">
                    Salário: {getCompactCurrency(selectedPlayer.weeklySalary)}
                  </span>
                </div>

                {/* Season Stats Mini Grid */}
                <div className="border-t border-[#334155]/30 pt-1.5">
                  <div className="grid grid-cols-4 text-[11px] font-mono tabular-nums">
                    <span className="font-bold" style={{ color: theme.subtitleText }}>Jogos</span>
                    <span className="text-center font-bold">{selectedStats?.matches || 0}</span>
                    <span className="font-bold" style={{ color: theme.subtitleText }}>Gols</span>
                    <span className="text-right font-bold">{selectedStats?.goals || 0}</span>

                    <span className="font-bold" style={{ color: theme.subtitleText }}>Assist.</span>
                    <span className="text-center font-bold">{selectedStats?.assists || 0}</span>
                    <span className="font-bold" style={{ color: theme.subtitleText }}>Nota M.</span>
                    <span className="text-right font-bold">{selectedMatchRating}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Mini-Toolbar Matching Brasfoot Footer */}
          <div className="flex items-center justify-between px-1 pt-0.5 text-xs font-bold text-[#0F172A]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateSection('competitions')}
                title="Tabelas & Copas"
                className="rounded border border-slate-700/40 bg-white/85 p-1.5 hover:bg-white cursor-pointer"
                style={{ color: theme.titleText }}
              >
                <Trophy className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenStadiumModal}
                title="Estádio & Ingressos"
                className="rounded border border-slate-700/40 bg-white/85 p-1.5 hover:bg-white cursor-pointer"
                style={{ color: theme.subtitleText }}
              >
                <Coins className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('calendar')}
                title="Agenda"
                className="rounded border border-slate-700/40 bg-white/85 p-1.5 hover:bg-white cursor-pointer"
                style={{ color: theme.titleText }}
              >
                <Calendar className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('market')}
                title="Mercado"
                className="rounded border border-slate-700/40 bg-white/85 p-1.5 text-[#0F172A] hover:bg-white cursor-pointer"
              >
                <Shield className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenInterview}
                title="Coletiva de Imprensa (Entrevista do Técnico)"
                className="rounded border border-slate-700/40 bg-white/85 p-1.5 text-[#0A3080] hover:bg-white cursor-pointer"
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>
            <span className="font-mono text-xs tabular-nums font-bold" style={{ color: theme.titleText }}>
              {save.tactics.starters.length}/11 tit. · {clubSquad.length}/35
            </span>
          </div>
        </aside>

        {/* RIGHT COLUMN — CLASSIC BRASFOOT COLOR-CODED SQUAD TABLE */}
        <div className="flex-1 min-w-0 overflow-x-auto border border-[#1E293B]/60 bg-[#E2E8F0] shadow-sm">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#E5E7EB] text-[#0F172A] border-b border-[#475569]/60 font-semibold">
                <th className="w-8 px-1.5 py-1.5 text-center border-r border-slate-400/60">Nº</th>
                <th className="w-7 px-1.5 py-1.5 text-center border-r border-slate-400/60">P</th>
                <th className="w-9 px-1.5 py-1.5 text-center border-r border-slate-400/60" title="Titular / Reserva (clique para alternar)">
                  Tit.
                </th>
                <th className="px-2 py-1.5 border-r border-slate-400/60 min-w-[155px]">Nome</th>
                <th className="w-7 px-1.5 py-1.5 text-center border-r border-slate-400/60">L</th>
                <th className="w-8 px-1.5 py-1.5 text-center border-r border-slate-400/60">F</th>
                <th className="w-24 px-1.5 py-1.5 text-center border-r border-slate-400/60">Energia</th>
                <th className="px-2 py-1.5 text-right border-r border-slate-400/60 whitespace-nowrap">Salário</th>
                <th className="px-2 py-1.5 text-right border-r border-slate-400/60 whitespace-nowrap">Passe</th>
                <th className="w-8 px-1.5 py-1.5 text-center border-r border-slate-400/60">G</th>
                <th className="px-2 py-1.5 border-r border-slate-400/60 whitespace-nowrap">Car.</th>
                <th className="w-10 px-1.5 py-1.5 text-center border-r border-slate-400/60">Idade</th>
                <th className="w-8 px-1.5 py-1.5 text-center border-r border-slate-400/60">A</th>
                <th className="w-12 px-1.5 py-1.5 text-center">NM</th>
              </tr>
            </thead>
            <tbody>
              {sortedSquad.map((p, idx) => {
                const isStarter = starterIdSet.has(p.id);
                const isCaptain = save.tactics.captainId === p.id;
                const isSelected = selectedPlayer?.id === p.id;
                const isListed = transferListedSet.has(p.id);
                const pStats = playerStatsMap[p.id];
                const nm =
                  pStats && pStats.matches > 0
                    ? (6.4 + Math.min(2.2, (pStats.goals * 0.45 + pStats.assists * 0.3) / pStats.matches + (p.morale - 65) / 80))
                        .toFixed(2)
                        .replace('.', ',')
                    : '--';
                const rowClass = getPositionRowStyle(p.primaryPosition, isSelected);
                const isLightRow = getBrasfootPosCode(p.primaryPosition) === 'L';

                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedPlayerId(p.id)}
                    onDoubleClick={() => onInspectPlayerInSquad(p.id)}
                    className={`cursor-pointer border-b border-black/25 transition-all ${rowClass}`}
                  >
                    <td
                      className="px-1.5 py-1 text-center font-mono font-bold tabular-nums text-[#0F172A] border-r border-black/20"
                      style={{ backgroundColor: theme.meterFill }}
                    >
                      {p.shirtNumber ?? idx + 1}
                    </td>
                    <td className="px-1.5 py-1 text-center font-mono font-bold border-r border-black/20">
                      {getBrasfootPosCode(p.primaryPosition)}
                    </td>
                    <td className="px-1 py-0.5 text-center border-r border-black/20">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleStarter(p);
                        }}
                        className={`w-full rounded px-1 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                          isStarter
                            ? 'bg-amber-300 text-[#0F172A]'
                            : isLightRow
                            ? 'bg-black/15 text-[#0F172A] hover:bg-black/25'
                            : 'bg-black/25 text-white/90 hover:bg-black/40'
                        }`}
                        title={isStarter ? 'Titular (clique para trocar)' : 'Reserva (clique para escalar)'}
                      >
                        {isStarter ? (isCaptain ? '★C' : '★T') : 'R'}
                      </button>
                    </td>
                    <td className="px-2 py-1 font-semibold border-r border-black/20">
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <PlayerStarBadge tier={p.starTier} size={12} />
                          <span className="truncate">{p.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          {(() => {
                            const av = getPlayerAvailabilityStatus(p, nextMatch?.competitionId);
                            if (av.unavailable && av.shortTag) {
                              return (
                                <span
                                  title={av.description || av.shortTag}
                                  className="font-mono text-[9px] font-bold bg-rose-700 text-white px-1 rounded"
                                >
                                  {av.shortTag}
                                </span>
                              );
                            }
                            return null;
                          })()}
                          {p.positionTraining && (
                            <span
                              title={`Treinando nova posição: ${p.positionTraining.targetPosition} (${p.positionTraining.progress}%)`}
                              className="font-mono text-[9px] font-bold bg-sky-700 text-white px-1 rounded"
                            >
                              →{p.positionTraining.targetPosition}
                            </span>
                          )}
                          {p.age >= 35 && p.retirementIntent === 'aposenta_fim_temporada' && (
                            <span
                              title="Aposentadoria anunciada para o fim da temporada"
                              className="font-mono text-[9px] font-bold bg-slate-900 text-amber-300 px-1 rounded"
                            >
                              Apos.
                            </span>
                          )}
                          {p.transferRequest && (
                            <span
                              title={`Pediu para sair: ${p.transferRequest.reason}`}
                              className="font-mono text-[9px] font-bold bg-rose-600 text-white px-1 rounded"
                            >
                              Quer sair
                            </span>
                          )}
                          {isListed && (
                            <span className="font-mono text-[10px] font-bold bg-amber-400 text-[#0F172A] px-1 rounded">
                              Venda
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-1.5 py-1 text-center font-mono border-r border-black/20">
                      {getFootShort(p.preferredFoot)}
                    </td>
                    <td className="px-1.5 py-1 text-center font-mono font-bold tabular-nums border-r border-black/20">
                      {p.overall}
                    </td>
                    <td
                      className="px-1 py-0.5 border-r border-black/20 text-[#0F172A]"
                      style={{ backgroundColor: theme.panelBg }}
                    >
                      <div className="relative h-4 w-full border border-slate-600/70 bg-white overflow-hidden">
                        <div
                          className="h-full"
                          style={{
                            width: `${p.fitness}%`,
                            backgroundColor:
                              p.fitness >= 80
                                ? theme.meterFill
                                : p.fitness >= 60
                                ? '#FCD34D'
                                : '#FCA5A5',
                          }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold tabular-nums text-[#0F172A]">
                          {p.fitness}%
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-1 text-right font-mono tabular-nums whitespace-nowrap border-r border-black/20">
                      {getCompactCurrency(p.weeklySalary)}
                    </td>
                    <td className="px-2 py-1 text-right font-mono tabular-nums whitespace-nowrap border-r border-black/20">
                      {getCompactCurrency(p.marketValue)}
                    </td>
                    <td className="px-1.5 py-1 text-center font-mono tabular-nums border-r border-black/20">
                      {pStats?.goals || 0}
                    </td>
                    <td className="px-2 py-1 font-mono text-[11px] whitespace-nowrap border-r border-black/20">
                      {getPlayerCharacteristics(p)}
                    </td>
                    <td className="px-1.5 py-1 text-center font-mono tabular-nums border-r border-black/20">
                      {p.age}
                    </td>
                    <td className="px-1.5 py-1 text-center font-mono tabular-nums border-r border-black/20">
                      {pStats?.assists || 0}
                    </td>
                    <td className="px-1.5 py-1 text-center font-mono font-bold tabular-nums">
                      {nm}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
