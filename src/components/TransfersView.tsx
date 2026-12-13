import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Gavel,
  Search,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import {
  Club,
  IncomingTransferOffer,
  Player,
  PositionCode,
  SeasonState,
} from '../types/game';
import { COUNTRIES } from '../data/countriesAndLeagues';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import {
  computeDifficultyRequirements,
  evaluatePurchaseOffer,
  getQuickSellQuote,
} from '../utils/transferEngine';
import { ClubBadge } from './ClubBadge';
import { PlayerStarBadge } from './PlayerStarBadge';

interface TransfersViewProps {
  currentDate: string;
  currentClub: Club | null;
  clubs: Club[];
  players: Player[];
  seasonState: SeasonState;
  currencySymbol: string;
  initialTab?: 'buy' | 'sell' | 'history';
  preselectedSellPlayerId?: string | null;
  onBuyPlayer: (player: Player, fee: number, weeklySalary: number) => void;
  onToggleTransferList: (playerId: string) => void;
  onConvinceTransferStay?: (playerId: string) => void;
  onRespondIncomingOffer: (offer: IncomingTransferOffer, accept: boolean) => void;
  onQuickSellPlayer: (player: Player, buyerClub: Club, amount: number) => void;
  onStartAuction: (player: Player, startingBid: number) => void;
  onAdvanceAuctionRound: () => void;
  onFinalizeAuction: (accept: boolean) => void;
  onRejectedBid?: (playerId: string, reason: string) => void;
}

export const TransfersView: React.FC<TransfersViewProps> = ({
  currentDate,
  currentClub,
  clubs,
  players,
  seasonState,
  currencySymbol,
  initialTab = 'buy',
  preselectedSellPlayerId = null,
  onBuyPlayer,
  onToggleTransferList,
  onConvinceTransferStay,
  onRespondIncomingOffer,
  onQuickSellPlayer,
  onStartAuction,
  onAdvanceAuctionRound,
  onFinalizeAuction,
  onRejectedBid,
}) => {
  const [tab, setTab] = useState<'buy' | 'sell' | 'history'>(initialTab);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [posFilter, setPosFilter] = useState<string>('ALL');
  const [freeOnly, setFreeOnly] = useState<boolean>(false);
  const [originFilter, setOriginFilter] = useState<'ALL' | 'REAL' | 'GENERATED'>('ALL');

  const [negotiatingPlayer, setNegotiatingPlayer] = useState<Player | null>(null);
  const [bidFee, setBidFee] = useState<number>(0);
  const [bidWage, setBidWage] = useState<number>(15000);
  const [negotiationMsg, setNegotiationMsg] = useState<string | null>(null);
  const [activeCounterOffer, setActiveCounterOffer] = useState<{
    fee: number;
    salary: number;
  } | null>(null);

  // Quick Sale or Auction draft
  const [sellActionMode, setSellActionMode] = useState<'auction' | 'quick' | null>(null);
  const [sellTargetPlayerId, setSellTargetPlayerId] = useState<string | null>(null);
  const [auctionStartingBid, setAuctionStartingBid] = useState<number>(0);

  const clubsMap = useMemo(() => new Map(clubs.map((c) => [c.id, c])), [clubs]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (preselectedSellPlayerId) {
      setTab('sell');
      const target = players.find((p) => p.id === preselectedSellPlayerId);
      if (target) {
        setSellTargetPlayerId(target.id);
        setSellActionMode('auction');
        setAuctionStartingBid(Math.max(50000, Math.round((target.marketValue * 0.85) / 50000) * 50000));
      }
    }
  }, [preselectedSellPlayerId, players]);

  const filteredMarket = useMemo(() => {
    return players
      .filter((p) => {
        if (currentClub && p.clubId === currentClub.id) return false;
        if (freeOnly && p.clubId !== null) return false;
        if (originFilter === 'REAL' && p.isGenerated) return false;
        if (originFilter === 'GENERATED' && !p.isGenerated) return false;
        if (posFilter !== 'ALL' && p.primaryPosition !== posFilter) return false;
        if (countryFilter !== 'ALL') {
          const c = p.clubId ? clubsMap.get(p.clubId) : null;
          if (!c || c.countryId !== countryFilter) return false;
        }
        if (deferredSearch.trim()) {
          const q = deferredSearch.toLowerCase();
          const cName = p.clubId ? clubsMap.get(p.clubId)?.name.toLowerCase() || '' : 'livre';
          return (
            p.name.toLowerCase().includes(q) ||
            p.nationality.toLowerCase().includes(q) ||
            cName.includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 60);
  }, [players, currentClub, freeOnly, originFilter, posFilter, countryFilter, deferredSearch, clubsMap]);

  const mySquad = useMemo(() => {
    if (!currentClub) return [];
    return players
      .filter((p) => p.clubId === currentClub.id)
      .sort((a, b) => b.overall - a.overall);
  }, [players, currentClub]);

  const sellTargetPlayer = useMemo(
    () => mySquad.find((p) => p.id === sellTargetPlayerId) || null,
    [mySquad, sellTargetPlayerId]
  );

  const cleanQuickQuote = useMemo(() => {
    if (!sellTargetPlayer || !currentClub) return null;
    const idealAmount = getQuickSellQuote(sellTargetPlayer);
    const affordable = clubs
      .filter((c) => c.id !== currentClub.id && c.divisionId !== 'reserve_pool' && c.budget >= idealAmount)
      .sort(
        (a, b) =>
          Math.abs(a.reputation - sellTargetPlayer.overall) -
          Math.abs(b.reputation - sellTargetPlayer.overall)
      );
    const fallbackBuyer = clubs
      .filter((c) => c.id !== currentClub.id && c.divisionId !== 'reserve_pool')
      .sort((a, b) => b.budget - a.budget)[0];
    const buyer = affordable[0] || fallbackBuyer;
    if (!buyer) return null;
    const offerAmount =
      buyer.budget >= idealAmount
        ? idealAmount
        : Math.max(40000, Math.round((buyer.budget * 0.85) / 20000) * 20000);
    return { buyer, amount: offerAmount };
  }, [sellTargetPlayer, currentClub, clubs]);

  const canSellPlayer = mySquad.length > 13;

  const openAuctionBox = (p: Player) => {
    setSellTargetPlayerId(p.id);
    setSellActionMode('auction');
    setAuctionStartingBid(Math.max(50000, Math.round((p.marketValue * 0.85) / 25000) * 25000));
  };

  const openQuickSaleBox = (p: Player) => {
    setSellTargetPlayerId(p.id);
    setSellActionMode('quick');
  };

  const startNegotiation = (p: Player) => {
    setNegotiatingPlayer(p);
    setBidFee(p.clubId ? p.marketValue : 0);
    setBidWage(Math.max(8000, Math.round(p.weeklySalary * 1.1)));
    setNegotiationMsg(null);
    setActiveCounterOffer(null);
  };

  const submitBidWithValues = (feeToTry: number, wageToTry: number) => {
    if (!currentClub || !negotiatingPlayer) return;
    if (feeToTry > currentClub.budget) {
      setNegotiationMsg(
        `Orçamento insuficiente! Você possui ${formatCurrency(currentClub.budget, currencySymbol)}.`
      );
      return;
    }

    const sellingClub = negotiatingPlayer.clubId
      ? clubsMap.get(negotiatingPlayer.clubId) || null
      : null;

    const evalRes = evaluatePurchaseOffer({
      player: negotiatingPlayer,
      buyingClub: currentClub,
      sellingClub,
      allPlayers: players,
      offeredFee: negotiatingPlayer.clubId ? feeToTry : 0,
      offeredSalary: wageToTry,
      seasonState,
      currentDate,
    });

    if (evalRes.accepted) {
      onBuyPlayer(
        negotiatingPlayer,
        negotiatingPlayer.clubId ? feeToTry : 0,
        wageToTry
      );
      setNegotiationMsg(null);
      setActiveCounterOffer(null);
      setNegotiatingPlayer(null);
      return;
    }

    onRejectedBid?.(negotiatingPlayer.id, evalRes.reason);
    if (evalRes.counterOffer && !evalRes.lockedOut) {
      setActiveCounterOffer(evalRes.counterOffer);
      if (negotiatingPlayer.clubId) {
        setBidFee(evalRes.counterOffer.fee);
      }
      setBidWage(evalRes.counterOffer.salary);
    } else {
      setActiveCounterOffer(null);
    }
    setNegotiationMsg(evalRes.reason);
  };

  const submitBid = () => {
    submitBidWithValues(bidFee, bidWage);
  };

  const negotiationHints = useMemo(() => {
    if (!negotiatingPlayer || !currentClub) return null;
    const sellingClub = negotiatingPlayer.clubId
      ? clubsMap.get(negotiatingPlayer.clubId) || null
      : null;
    return computeDifficultyRequirements(
      negotiatingPlayer,
      currentClub,
      sellingClub,
      players,
      seasonState.transferListedIds.includes(negotiatingPlayer.id)
    );
  }, [negotiatingPlayer, currentClub, clubsMap, players, seasonState.transferListedIds]);

  const activeAuction = seasonState.activeAuction || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            Mercado de Transferências · 2027
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Negocie contratações com resistência real dos clubes, atletas livres, leilões ao vivo ou vendas rápidas.
          </p>
        </div>

        {currentClub && (
          <div className="rounded-lg border border-emerald-500/30 bg-[#121A22] px-4 py-2 text-xs">
            <span className="text-slate-400">Verba de Transferências: </span>
            <span className="font-mono font-bold text-emerald-400 tabular-nums">
              {formatCurrency(currentClub.budget, currencySymbol)}
            </span>
          </div>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('buy')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'buy'
              ? 'bg-emerald-600 text-white'
              : 'border border-slate-800 bg-[#121A22] text-slate-300 hover:text-white'
          }`}
        >
          Contratar Jogadores
        </button>
        {currentClub && (
          <button
            type="button"
            onClick={() => setTab('sell')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'sell'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-800 bg-[#121A22] text-slate-300 hover:text-white'
            }`}
          >
            Vender / Leilão / Propostas ({seasonState.incomingOffers.length + (activeAuction ? 1 : 0)})
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'history'
              ? 'bg-emerald-600 text-white'
              : 'border border-slate-800 bg-[#121A22] text-slate-300 hover:text-white'
          }`}
        >
          Histórico ({seasonState.transfers.length})
        </button>
      </div>

      {/* TAB 1: BUY PLAYERS */}
      {tab === 'buy' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            <div className="relative flex-1 min-w-[210px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar jogador, nacionalidade ou clube..."
                className="w-full rounded-lg border border-slate-800 bg-[#121A22] py-2 pl-9 pr-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-[#121A22] px-3 py-2 text-xs text-white"
            >
              <option value="ALL">Todos os Países</option>
              {COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-[#121A22] px-3 py-2 text-xs text-white"
            >
              <option value="ALL">Todas Posições</option>
              {(['GOL', 'ZAG', 'LD', 'LE', 'VOL', 'MC', 'MEI', 'PD', 'PE', 'ATA'] as PositionCode[]).map(
                (pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                )
              )}
            </select>

            <select
              value={originFilter}
              onChange={(e) => setOriginFilter(e.target.value as 'ALL' | 'REAL' | 'GENERATED')}
              className="rounded-lg border border-slate-800 bg-[#121A22] px-3 py-2 text-xs text-white"
            >
              <option value="ALL">Base Real + Gerados</option>
              <option value="REAL">Somente Base Real</option>
              <option value="GENERATED">Criados pelo Jogo</option>
            </select>

            <button
              type="button"
              onClick={() => setFreeOnly(!freeOnly)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                freeOnly
                  ? 'bg-amber-600 text-white'
                  : 'border border-slate-800 bg-[#121A22] text-slate-300'
              }`}
            >
              Jogadores Livres
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 overflow-x-auto rounded-xl border border-slate-800 bg-[#121A22]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-[#0B1117] text-slate-400">
                  <tr>
                    <th className="px-3.5 py-3">Pos</th>
                    <th className="px-3.5 py-3">Jogador</th>
                    <th className="px-3.5 py-3">Clube Atual</th>
                    <th className="px-3 py-3 text-right">OVR</th>
                    <th className="px-3 py-3 text-right">Passe</th>
                    <th className="px-3.5 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredMarket.map((p) => {
                    const club = p.clubId ? clubsMap.get(p.clubId) : null;
                    return (
                      <tr key={p.id} className="hover:bg-slate-800/35">
                        <td className="px-3.5 py-2.5 font-mono font-bold text-emerald-400">
                          {p.primaryPosition}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <PlayerStarBadge tier={p.starTier} size={13} />
                            <p className="font-semibold text-white">{p.name}</p>
                            {p.transferRequest && (
                              <span
                                title={p.transferRequest.reason}
                                className="rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-300"
                              >
                                Quer sair
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {p.age} anos · {p.nationality} · {p.isGenerated ? 'Criado pelo jogo' : 'Base real'}
                          </p>
                        </td>
                        <td className="px-3.5 py-2.5">
                          {club ? (
                            <div className="flex items-center gap-2">
                              <ClubBadge crest={club.crest} shortName={club.shortName} clubId={club.id} size={20} />
                              <span className="text-slate-300">{club.shortName}</span>
                            </div>
                          ) : (
                            <span className="text-amber-400 font-semibold">Livre no Mercado</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-bold text-white tabular-nums">
                          {p.overall}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono text-slate-300 tabular-nums">
                          {p.clubId ? formatCurrency(p.marketValue, currencySymbol) : 'R$ 0'}
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          {currentClub ? (
                            <button
                              type="button"
                              onClick={() => startNegotiation(p)}
                              className="rounded-md bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
                            >
                              Negociar
                            </button>
                          ) : (
                            <span className="text-slate-500">Sem clube</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Negotiation Box */}
            <div className="lg:col-span-4">
              {negotiatingPlayer && currentClub ? (
                <div className="rounded-xl border border-emerald-500/40 bg-[#121A22] p-5 space-y-4 sticky top-20">
                  <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-xs font-mono text-emerald-400 font-bold">
                        {negotiatingPlayer.primaryPosition} · OVR {negotiatingPlayer.overall}
                      </span>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-2xl font-bold text-white">
                          {negotiatingPlayer.name}
                        </h3>
                        <PlayerStarBadge tier={negotiatingPlayer.starTier} size={15} />
                      </div>
                      <p className="text-xs text-slate-400">
                        {negotiatingPlayer.clubId
                          ? clubsMap.get(negotiatingPlayer.clubId)?.name
                          : 'Passe Livre'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNegotiatingPlayer(null)}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {negotiatingPlayer.clubId !== null && (
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-slate-300">
                        Valor Oferecido ao Clube ({currencySymbol})
                      </label>
                      <input
                        type="number"
                        step={100000}
                        min={0}
                        value={bidFee}
                        onChange={(e) => setBidFee(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2 font-mono text-sm text-white"
                      />
                      <p className="text-[11px] text-slate-400 font-mono">
                        Valor estimado: {formatCurrency(negotiatingPlayer.marketValue, currencySymbol)}
                      </p>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-300">
                      Salário Semanal Oferecido ({currencySymbol})
                    </label>
                    <input
                      type="number"
                      step={2000}
                      min={2000}
                      value={bidWage}
                      onChange={(e) => setBidWage(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2 font-mono text-sm text-white"
                    />
                  </div>

                  {negotiationHints && (
                    <div className="rounded-lg border border-slate-800 bg-[#0B1117] px-3 py-2 text-[11px] text-slate-300 space-y-0.5">
                      {negotiationHints.isKeyStarter && (
                        <p className="text-amber-300">Titular chave — clube pede ágio elevado.</p>
                      )}
                      {negotiationHints.isRival && (
                        <p className="text-red-300">Rival direto — taxa de rivalidade aplicada.</p>
                      )}
                      {negotiationHints.isUntouchableWonderkid && (
                        <p className="text-amber-400">Joia da base — negociação extremamente rígida.</p>
                      )}
                      {seasonState.rejectedBidsByPlayerId?.[negotiatingPlayer.id]?.strikes ? (
                        <p className="text-red-400 font-semibold">
                          Tentativas rejeitadas: {seasonState.rejectedBidsByPlayerId[negotiatingPlayer.id].strikes}/4
                        </p>
                      ) : null}
                    </div>
                  )}

                  {negotiationMsg && (
                    <div className="rounded-lg border border-amber-500/40 bg-amber-950/25 p-3 text-xs text-amber-200 space-y-2">
                      <p>{negotiationMsg}</p>
                      {activeCounterOffer && (
                        <button
                          type="button"
                          disabled={
                            Boolean(negotiatingPlayer.clubId) &&
                            activeCounterOffer.fee > currentClub.budget
                          }
                          onClick={() =>
                            submitBidWithValues(
                              negotiatingPlayer.clubId ? activeCounterOffer.fee : 0,
                              activeCounterOffer.salary
                            )
                          }
                          className="w-full rounded-md bg-amber-500 px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:bg-amber-400 disabled:opacity-45 cursor-pointer"
                        >
                          Aceitar Contraproposta ({negotiatingPlayer.clubId ? `${formatCurrency(activeCounterOffer.fee, currencySymbol)} · ` : ''}{formatCurrency(activeCounterOffer.salary, currencySymbol)}/sem)
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={submitBid}
                    className="w-full rounded-lg bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                  >
                    {negotiatingPlayer.clubId ? 'Enviar Proposta Oficial' : 'Assinar Contrato Livre'}
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-[#121A22] p-6 text-center space-y-2">
                  <ArrowLeftRight className="mx-auto h-8 w-8 text-slate-500" />
                  <p className="text-sm font-semibold text-white">Mesa de Negociação</p>
                  <p className="text-xs text-slate-400">
                    Clique em &quot;Negociar&quot; ao lado de qualquer atleta na lista para enviar uma proposta de transferência ou contrato livre.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SELL / AUCTION / QUICK SALE / INCOMING OFFERS */}
      {tab === 'sell' && currentClub && (
        <div className="space-y-6">
          {/* Active Live Auction Panel */}
          {activeAuction && (
            <section className="rounded-xl border border-amber-500/50 bg-gradient-to-br from-[#161F29] to-[#0E161E] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-lg bg-amber-500/20 p-2 text-amber-400">
                    <Gavel className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                      Leilão em Andamento · Rodada {activeAuction.round}/{activeAuction.maxRounds}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-white">
                      {activeAuction.playerName}
                    </h2>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Maior Lance Atual</span>
                  <span className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                    {formatCurrency(activeAuction.currentBid, currencySymbol)}
                  </span>
                  <p className="text-xs text-amber-300 font-semibold">
                    {activeAuction.highestBidderClubName
                      ? `Líder: ${activeAuction.highestBidderClubName}`
                      : 'Aguardando primeiro lance...'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-2">
                  <p className="text-xs font-semibold text-slate-300">Histórico de Lances dos Clubes</p>
                  {activeAuction.bids.length === 0 ? (
                    <p className="rounded-lg border border-slate-800 bg-[#0B1117] p-3 text-xs text-slate-400">
                      Nenhum lance superou o valor inicial até agora. Clique em &quot;Nova Rodada de Lances&quot; para abrir disputa entre os clubes interessados.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {[...activeAuction.bids].reverse().map((b, i) => (
                        <div
                          key={`${b.clubId}-${b.round}-${i}`}
                          className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1117] px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-white">
                            R{b.round} · {b.clubName}
                          </span>
                          <span className="font-mono font-bold text-emerald-400 tabular-nums">
                            {formatCurrency(b.amount, currencySymbol)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 flex flex-col justify-end gap-2">
                  <button
                    type="button"
                    disabled={activeAuction.round >= activeAuction.maxRounds || activeAuction.status === 'finished'}
                    onClick={onAdvanceAuctionRound}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-500 disabled:opacity-45 cursor-pointer"
                  >
                    <Gavel className="h-3.5 w-3.5" />
                    {activeAuction.round >= activeAuction.maxRounds
                      ? 'Limite de Rodadas Atingido'
                      : 'Nova Rodada de Lances'}
                  </button>
                  <button
                    type="button"
                    disabled={!activeAuction.highestBidderClubId}
                    onClick={() => onFinalizeAuction(true)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-45 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Bater o Martelo e Vender
                  </button>
                  <button
                    type="button"
                    onClick={() => onFinalizeAuction(false)}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    Cancelar Leilão
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Action Setup Box for Quick Sale or New Auction */}
          {sellActionMode && sellTargetPlayer && (
            <section className="rounded-xl border border-emerald-500/40 bg-[#121A22] p-5 space-y-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {sellActionMode === 'quick' ? 'VENDA RÁPIDA IMEDIATA' : 'ABRIR LEILÃO DE ATLETA'}
                  </span>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-2xl font-bold text-white">
                      #{sellTargetPlayer.shirtNumber ?? '-'} · {sellTargetPlayer.name} (OVR {sellTargetPlayer.overall})
                    </h3>
                    <PlayerStarBadge tier={sellTargetPlayer.starTier} size={15} />
                  </div>
                  <p className="text-xs text-slate-400">
                    Valor de mercado: {formatCurrency(sellTargetPlayer.marketValue, currencySymbol)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSellActionMode(null);
                    setSellTargetPlayerId(null);
                  }}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!canSellPlayer && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
                  <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
                  Seu elenco possui apenas {mySquad.length} atletas. O mínimo permitido para vender é 14 jogadores.
                </div>
              )}

              {sellActionMode === 'quick' && cleanQuickQuote && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0B1117] p-4">
                  <div className="flex items-center gap-3">
                    <ClubBadge
                      crest={cleanQuickQuote.buyer.crest}
                      shortName={cleanQuickQuote.buyer.shortName}
                      clubId={cleanQuickQuote.buyer.id}
                      size={42}
                    />
                    <div>
                      <p className="text-xs text-slate-400">Comprador Interessado na Hora</p>
                      <p className="text-sm font-bold text-white">{cleanQuickQuote.buyer.name}</p>
                      <p className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                        Pagamento à vista: {formatCurrency(cleanQuickQuote.amount, currencySymbol)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canSellPlayer}
                    onClick={() => {
                      onQuickSellPlayer(sellTargetPlayer, cleanQuickQuote.buyer, cleanQuickQuote.amount);
                      setSellActionMode(null);
                      setSellTargetPlayerId(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-45 cursor-pointer"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Vender Agora
                  </button>
                </div>
              )}

              {sellActionMode === 'auction' && (
                <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-800 bg-[#0B1117] p-4">
                  <div className="space-y-2 flex-1 min-w-[220px]">
                    <label className="block text-xs font-semibold text-slate-300">
                      Lance Mínimo Inicial ({currencySymbol})
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        step={50000}
                        min={25000}
                        value={auctionStartingBid}
                        onChange={(e) => setAuctionStartingBid(Math.max(25000, Number(e.target.value)))}
                        className="w-48 rounded-lg border border-slate-700 bg-[#121A22] px-3 py-2 font-mono text-sm text-white"
                      />
                      {[0.75, 0.85, 1.0].map((mult) => {
                        const val = Math.max(50000, Math.round((sellTargetPlayer.marketValue * mult) / 25000) * 25000);
                        return (
                          <button
                            key={mult}
                            type="button"
                            onClick={() => setAuctionStartingBid(val)}
                            className="rounded border border-slate-700 bg-[#121A22] px-2.5 py-1.5 text-[11px] font-mono text-slate-300 hover:text-white cursor-pointer"
                          >
                            {Math.round(mult * 100)}%
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canSellPlayer || Boolean(activeAuction)}
                    onClick={() => {
                      onStartAuction(sellTargetPlayer, auctionStartingBid);
                      setSellActionMode(null);
                      setSellTargetPlayerId(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-500 disabled:opacity-45 cursor-pointer"
                  >
                    <Gavel className="h-3.5 w-3.5" />
                    {activeAuction ? 'Finalize o leilão ativo primeiro' : 'Iniciar Leilão'}
                  </button>
                </div>
              )}
            </section>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-display text-xl font-bold text-white">Propostas Recebidas</h2>
              {seasonState.incomingOffers.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#121A22] p-6 text-xs text-slate-400">
                  Nenhuma proposta ativa hoje. Liste atletas ou use <strong className="text-amber-300">Leiloar</strong> / <strong className="text-emerald-400">Venda Rápida</strong> ao lado para fazer caixa imediato.
                </div>
              ) : (
                seasonState.incomingOffers.map((off) => (
                  <div
                    key={off.id}
                    className="rounded-xl border border-emerald-500/30 bg-[#121A22] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-400">{off.buyerClubName}</span>
                      <span className="font-mono text-slate-400">{formatDateBR(off.date)}</span>
                    </div>
                    <p className="text-sm font-bold text-white">
                      Oferta por {off.playerName}:{' '}
                      <span className="text-emerald-400 font-mono">
                        {formatCurrency(off.offerAmount, currencySymbol)}
                      </span>
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onRespondIncomingOffer(off, true)}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Aceitar Venda
                      </button>
                      <button
                        type="button"
                        onClick={() => onRespondIncomingOffer(off, false)}
                        className="flex-1 rounded-lg border border-slate-700 bg-[#0B1117] py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                      >
                        Recusar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="lg:col-span-8 overflow-x-auto rounded-xl border border-slate-800 bg-[#121A22]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-[#0B1117] text-slate-400">
                  <tr>
                    <th className="px-3 py-3 text-center">Nº</th>
                    <th className="px-3 py-3">Pos</th>
                    <th className="px-3 py-3">Atleta do Elenco</th>
                    <th className="px-3 py-3 text-right">OVR</th>
                    <th className="px-3 py-3 text-right">Valor</th>
                    <th className="px-3 py-3 text-right">Ações de Venda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {mySquad.map((p) => {
                    const listed = seasonState.transferListedIds.includes(p.id);
                    return (
                      <tr key={p.id} className="hover:bg-slate-800/35">
                        <td className="px-3 py-2.5 text-center font-mono font-bold text-slate-300">
                          {p.shirtNumber ?? '-'}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold text-emerald-400">
                          {p.primaryPosition}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-white">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <PlayerStarBadge tier={p.starTier} size={13} />
                            <span>{p.name}</span>
                            {p.transferRequest && (
                              <span
                                title={p.transferRequest.reason}
                                className="rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-300"
                              >
                                Quer sair
                              </span>
                            )}
                          </div>
                          {p.transferRequest && (
                            <p className="text-[10px] text-rose-300/90 mt-0.5">{p.transferRequest.reason}</p>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-white tabular-nums">
                          {p.overall}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-slate-300 tabular-nums">
                          {formatCurrency(p.marketValue, currencySymbol)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                            {p.transferRequest && onConvinceTransferStay && (
                              <button
                                type="button"
                                onClick={() => onConvinceTransferStay(p.id)}
                                className="inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-sky-950/40 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-900/60 cursor-pointer"
                              >
                                Convencer
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleTransferList(p.id)}
                              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                listed
                                  ? 'bg-amber-600 text-white'
                                  : 'border border-slate-700 bg-[#0B1117] text-slate-300 hover:text-white'
                              }`}
                            >
                              <Tag className="h-3 w-3" />
                              {listed ? 'À Venda' : 'Listar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openAuctionBox(p)}
                              className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-950/60 cursor-pointer"
                            >
                              <Gavel className="h-3 w-3" />
                              Leiloar
                            </button>
                            <button
                              type="button"
                              onClick={() => openQuickSaleBox(p)}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-950/60 cursor-pointer"
                            >
                              <Zap className="h-3 w-3" />
                              Rápida
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HISTORY */}
      {tab === 'history' && (
        <div className="rounded-xl border border-slate-800 bg-[#121A22] overflow-x-auto">
          {seasonState.transfers.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              Nenhuma negociação concluída nesta temporada ainda.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#0B1117] text-slate-400">
                <tr>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Jogador</th>
                  <th className="px-4 py-3">Origem</th>
                  <th className="px-4 py-3">Destino</th>
                  <th className="px-4 py-3 text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {seasonState.transfers.map((tr) => (
                  <tr key={tr.id}>
                    <td className="px-4 py-2.5 font-mono text-slate-400">{formatDateBR(tr.date)}</td>
                    <td className="px-4 py-2.5 font-semibold text-emerald-400">{tr.type}</td>
                    <td className="px-4 py-2.5 font-semibold text-white">{tr.playerName}</td>
                    <td className="px-4 py-2.5 text-slate-300">{tr.fromClubName}</td>
                    <td className="px-4 py-2.5 text-white">{tr.toClubName}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-400 tabular-nums">
                      {tr.fee > 0 ? formatCurrency(tr.fee, currencySymbol) : 'Livre'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

