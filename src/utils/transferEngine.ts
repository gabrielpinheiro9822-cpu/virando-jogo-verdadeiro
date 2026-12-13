import { Club, NewsItem, Player, SeasonState, TransferRecord } from '../types/game';
import { getDivisionById } from '../data/countriesAndLeagues';

export interface TransferEvaluationResult {
  accepted: boolean;
  reason: string;
  requiredFee: number;
  requiredSalary: number;
  lockedOut?: boolean;
  isStarOrUntouchable?: boolean;
  counterOffer?: {
    fee: number;
    salary: number;
  };
}

function getClubTier(club: Club): number {
  return getDivisionById(club.divisionId)?.tier ?? 4;
}

export function computeDifficultyRequirements(
  player: Player,
  buyingClub: Club,
  sellingClub: Club | null,
  allPlayers: Player[],
  isTransferListed: boolean
): {
  minimumFee: number;
  demandedSalary: number;
  isRival: boolean;
  isKeyStarter: boolean;
  isUntouchableWonderkid: boolean;
  sellerSquadCount: number;
  repGapTooBig: boolean;
} {
  const isFreeAgent = !sellingClub;
  const sellerSquad = sellingClub
    ? allPlayers.filter((p) => p.clubId === sellingClub.id)
    : [];
  const sellerSquadCount = sellerSquad.length;
  const top3Cutoff =
    sellerSquad.length >= 3
      ? [...sellerSquad].sort((a, b) => b.overall - a.overall)[2].overall
      : 75;

  const isKeyStarter =
    !isFreeAgent &&
    !isTransferListed &&
    (player.overall >= top3Cutoff ||
      player.overall >= (sellingClub?.reputation || 70) + 1);

  const isUntouchableWonderkid =
    !isFreeAgent &&
    !isTransferListed &&
    player.age <= 21 &&
    player.potential >= 87 &&
    player.overall >= 74 &&
    buyingClub.reputation < (sellingClub?.reputation || 75) + 12;

  const isRival = sellingClub
    ? sellingClub.rivals.includes(buyingClub.id) ||
      buyingClub.rivals.includes(sellingClub.id)
    : false;

  let multiplier = 1.0;

  if (isFreeAgent) {
    multiplier = 0; // signing bonus is zeroed, only wage + agent realism
  } else {
    if (isTransferListed) {
      multiplier = 0.92;
    } else if (player.transferRequest) {
      multiplier = 0.98;
      if (isRival) multiplier += 0.35;
      if (player.starTier === 'red') multiplier += 0.2;
    } else {
      multiplier = 1.32;
      if (isKeyStarter) multiplier += 0.35;
      if (player.starTier === 'red') multiplier += 0.45;
      else if (player.starTier === 'gold') multiplier += 0.25;
      else if (player.starTier === 'silver') multiplier += 0.18;
      if (player.age <= 23 && player.potential >= 82) multiplier += 0.25;
      if (player.contractEndYear >= 2028) multiplier += 0.15;
      if (sellingClub && sellingClub.budget > 350_000_000) multiplier += 0.18;
      if (isRival) multiplier += 0.55;
      if (sellerSquadCount <= 19) multiplier += 0.3;
    }
  }

  const minimumFee = isFreeAgent
    ? 0
    : Math.max(150_000, Math.round((player.marketValue * multiplier) / 50_000) * 50_000);

  // Salary resistance
  const buyingTier = getClubTier(buyingClub);
  const sellingTier = sellingClub ? getClubTier(sellingClub) : 4;
  let salaryMult = isFreeAgent ? 1.2 : isTransferListed ? 1.05 : 1.28;
  if (buyingTier > sellingTier) salaryMult += 0.25; // lower tier must overpay wages
  if (isRival) salaryMult += 0.2;
  if (player.overall >= 78) salaryMult += 0.15;

  const demandedSalary = Math.max(
    1800,
    Math.round((Math.max(player.weeklySalary, 2000) * salaryMult) / 500) * 500
  );

  const repGapTooBig =
    !isTransferListed &&
    sellingClub !== null &&
    buyingClub.reputation + 9 < sellingClub.reputation &&
    buyingTier >= sellingTier;

  return {
    minimumFee,
    demandedSalary,
    isRival,
    isKeyStarter,
    isUntouchableWonderkid,
    sellerSquadCount,
    repGapTooBig,
  };
}

export function evaluatePurchaseOffer(params: {
  player: Player;
  buyingClub: Club;
  sellingClub: Club | null;
  allPlayers: Player[];
  offeredFee: number;
  offeredSalary: number;
  seasonState?: SeasonState;
  currentDate: string;
}): TransferEvaluationResult {
  const {
    player,
    buyingClub,
    sellingClub,
    allPlayers,
    offeredFee,
    offeredSalary,
    seasonState,
  } = params;

  const rejectRecord = seasonState?.rejectedBidsByPlayerId?.[player.id];
  if (rejectRecord && rejectRecord.strikes >= 4) {
    return {
      accepted: false,
      lockedOut: true,
      requiredFee: player.marketValue * 2,
      requiredSalary: player.weeklySalary * 1.4,
      reason:
        rejectRecord.lastReason ||
        `${sellingClub?.shortName || 'O estafe'} encerrou as negociações por ${player.name} após propostas insuficientes.`,
    };
  }

  const isListed = Boolean(seasonState?.transferListedIds?.includes(player.id));
  const req = computeDifficultyRequirements(
    player,
    buyingClub,
    sellingClub,
    allPlayers,
    isListed
  );

  if (sellingClub && req.sellerSquadCount <= 16) {
    return {
      accepted: false,
      requiredFee: req.minimumFee,
      requiredSalary: req.demandedSalary,
      reason: `${sellingClub.shortName} tem elenco reduzido (${req.sellerSquadCount} atletas) e bloqueou qualquer saída.`,
    };
  }

  if (req.isUntouchableWonderkid && offeredFee < Math.round(player.marketValue * 2.4)) {
    return {
      accepted: false,
      isStarOrUntouchable: true,
      requiredFee: Math.round(player.marketValue * 2.4),
      requiredSalary: req.demandedSalary,
      reason: `${sellingClub?.shortName} considera ${player.name} joia inegociável da base e só conversa por oferta irrecusável acima de ${(player.marketValue * 2.4 / 1_000_000).toFixed(1)}M.`,
      counterOffer: {
        fee: Math.round(player.marketValue * 2.4),
        salary: req.demandedSalary,
      },
    };
  }

  if (req.repGapTooBig && offeredSalary < Math.round(req.demandedSalary * 1.45)) {
    return {
      accepted: false,
      requiredFee: req.minimumFee,
      requiredSalary: Math.round(req.demandedSalary * 1.45),
      reason: `${player.name} não vê avanço esportivo em trocar ${sellingClub?.shortName} por ${buyingClub.shortName} com este salário.`,
      counterOffer: {
        fee: req.minimumFee,
        salary: Math.round(req.demandedSalary * 1.45),
      },
    };
  }

  if (req.isRival && offeredFee < Math.round(req.minimumFee * 1.1)) {
    return {
      accepted: false,
      requiredFee: Math.round(req.minimumFee * 1.1),
      requiredSalary: req.demandedSalary,
      reason: `Clube rival! ${sellingClub?.shortName} exige taxa de rivalidade pesada para liberar ${player.name}.`,
      counterOffer: {
        fee: Math.round(req.minimumFee * 1.1),
        salary: req.demandedSalary,
      },
    };
  }

  if (buyingClub.budget < offeredFee) {
    return {
      accepted: false,
      requiredFee: req.minimumFee,
      requiredSalary: req.demandedSalary,
      reason: `Saldo insuficiente em caixa no ${buyingClub.shortName} para cobrir esta proposta.`,
    };
  }

  if (sellingClub && offeredFee < req.minimumFee) {
    return {
      accepted: false,
      requiredFee: req.minimumFee,
      requiredSalary: req.demandedSalary,
      reason: `${sellingClub.shortName} recusou a proposta por ${player.name}. A diretoria exige no mínimo ${Math.round(req.minimumFee).toLocaleString('pt-BR')} para liberar o passe.`,
      counterOffer: {
        fee: req.minimumFee,
        salary: req.demandedSalary,
      },
    };
  }

  if (offeredSalary < req.demandedSalary) {
    return {
      accepted: false,
      requiredFee: req.minimumFee,
      requiredSalary: req.demandedSalary,
      reason: `O clube aceitaria o valor de transferência, mas ${player.name} recusou o salário oferecido (pede ${Math.round(req.demandedSalary).toLocaleString('pt-BR')}/sem).`,
      counterOffer: {
        fee: Math.max(offeredFee, req.minimumFee),
        salary: req.demandedSalary,
      },
    };
  }

  return {
    accepted: true,
    requiredFee: offeredFee,
    requiredSalary: offeredSalary,
    reason: 'Acordo fechado entre clubes e jogador!',
  };
}

export function evaluateLoanRequest(params: {
  player: Player;
  buyingClub: Club;
  sellingClub: Club;
  allPlayers: Player[];
}): { accepted: boolean; fee: number; reason: string } {
  const { player, buyingClub, sellingClub, allPlayers } = params;
  const sellerSquad = allPlayers.filter((p) => p.clubId === sellingClub.id);

  if (sellerSquad.length <= 18) {
    return {
      accepted: false,
      fee: 0,
      reason: `${sellingClub.shortName} não pode emprestar atletas com elenco curto.`,
    };
  }

  if (sellingClub.rivals.includes(buyingClub.id) || buyingClub.rivals.includes(sellingClub.id)) {
    return {
      accepted: false,
      fee: 0,
      reason: `${sellingClub.shortName} não empresta jogadores para rivais diretos.`,
    };
  }

  const sorted = [...sellerSquad].sort((a, b) => b.overall - a.overall);
  const top11Cut = sorted[Math.min(10, sorted.length - 1)]?.overall || 75;
  if (player.overall >= top11Cut && player.age >= 22) {
    return {
      accepted: false,
      fee: 0,
      reason: `${player.name} é titular importante no ${sellingClub.shortName} e só sai em venda definitiva.`,
    };
  }

  if (buyingClub.reputation + 14 < sellingClub.reputation && getClubTier(buyingClub) > getClubTier(sellingClub) + 1) {
    return {
      accepted: false,
      fee: 0,
      reason: `${sellingClub.shortName} prefere emprestar ${player.name} para divisão superior.`,
    };
  }

  const fee = Math.max(90_000, Math.round(player.marketValue * 0.16));
  if (buyingClub.budget < fee) {
    return {
      accepted: false,
      fee,
      reason: `Orçamento insuficiente para pagar a taxa de empréstimo.`,
    };
  }

  return {
    accepted: true,
    fee,
    reason: `${sellingClub.shortName} aceitou o empréstimo de ${player.name} até o fim da temporada.`,
  };
}

export function getQuickSellQuote(player: Player): number {
  return Math.max(50_000, Math.round((player.marketValue * 0.62) / 25_000) * 25_000);
}

function diffIsoDaysSafe(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T12:00:00Z`).getTime();
  const b = new Date(`${toIso}T12:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86_400_000);
}

export function allocShirtNumberFromSet(used: Set<number>, primaryPosition: Player['primaryPosition']): number {
  const preferredByPos: Record<Player['primaryPosition'], number[]> = {
    GOL: [1, 12, 22, 23, 31, 40],
    LD: [2, 13, 22, 24, 32],
    ZAG: [3, 4, 14, 15, 25, 26],
    LE: [6, 16, 21, 36],
    VOL: [5, 15, 18, 28, 35],
    MC: [8, 18, 20, 27, 29],
    MEI: [10, 17, 20, 21, 30],
    PD: [7, 11, 19, 27, 77],
    PE: [11, 17, 19, 29, 99],
    ATA: [9, 19, 29, 39, 90],
  };
  for (const num of preferredByPos[primaryPosition]) {
    if (!used.has(num)) {
      used.add(num);
      return num;
    }
  }
  for (let n = 1; n <= 99; n++) {
    if (!used.has(n)) {
      used.add(n);
      return n;
    }
  }
  return 99;
}

export function runWeeklyMarketAndTransferRequests(params: {
  clubs: Club[];
  players: Player[];
  seasonState: SeasonState;
  targetDate: string;
  humanClubIds: Set<string>;
  userClubId: string | null;
  humanStarterIds: Set<string>;
  forceRun?: boolean;
  openingWave?: boolean;
}): {
  clubs: Club[];
  players: Player[];
  seasonState: SeasonState;
  addedNews: NewsItem[];
} {
  const {
    clubs,
    players,
    seasonState,
    targetDate,
    humanClubIds,
    userClubId,
    humanStarterIds,
    forceRun = false,
    openingWave = false,
  } = params;
  const lastTick = seasonState.lastMarketTickDate;
  if (!forceRun && lastTick && diffIsoDaysSafe(lastTick, targetDate) < 5) {
    return { clubs, players, seasonState, addedNews: [] };
  }

  const americasYr = seasonState.americasYear || seasonState.seasonYear || Number(targetDate.slice(0, 4)) || 2027;
  const clubsMap = new Map(clubs.map((c) => [c.id, c]));

  // O(P) single-pass indexation so weekly market simulation runs in <2ms
  const squadByClub = new Map<string, Player[]>();
  const usedNumbersByClub = new Map<string, Set<number>>();
  const freeAgents: Player[] = [];
  const playerIndexById = new Map<string, number>();

  const nextPlayers = [...players];
  for (let i = 0; i < nextPlayers.length; i++) {
    const p = nextPlayers[i];
    playerIndexById.set(p.id, i);
    if (!p.clubId) {
      if (p.age <= 38 && p.injuryDaysLeft === 0) freeAgents.push(p);
      continue;
    }
    let arr = squadByClub.get(p.clubId);
    if (!arr) {
      arr = [];
      squadByClub.set(p.clubId, arr);
    }
    arr.push(p);

    if (p.shirtNumber) {
      let numSet = usedNumbersByClub.get(p.clubId);
      if (!numSet) {
        numSet = new Set<number>();
        usedNumbersByClub.set(p.clubId, numSet);
      }
      numSet.add(p.shirtNumber);
    }
  }

  const transferListedSet = new Set(seasonState.transferListedIds || []);
  const addedNews: NewsItem[] = [];
  const newTransfers: TransferRecord[] = [];
  const clubBudgetDelta = new Map<string, number>();

  // 1. Evaluate players asking to leave (user clubs + rotating slice of AI clubs)
  const activeClubs = clubs.filter((c) => c.divisionId !== 'reserve_pool');
  const aiClubs = activeClubs.filter((c) => !humanClubIds.has(c.id));
  const tickNumber = Math.floor(new Date(`${targetDate}T12:00:00Z`).getTime() / (86_400_000 * 5));
  const sliceSize = openingWave ? Math.min(80, aiClubs.length) : 30;
  const bucketCount = Math.max(1, Math.ceil(aiClubs.length / Math.max(1, sliceSize)));
  const startSlice = (tickNumber % bucketCount) * sliceSize;
  const evaluatedAiClubs = aiClubs.slice(startSlice, startSlice + sliceSize);
  const clubsToEvaluate = [
    ...activeClubs.filter((c) => humanClubIds.has(c.id)),
    ...evaluatedAiClubs,
  ];

  for (const club of clubsToEvaluate) {
    const squad = squadByClub.get(club.id);
    if (!squad || squad.length < 18) continue;

    const isHumanClub = humanClubIds.has(club.id);
    const sorted = [...squad].sort((a, b) => b.overall - a.overall);
    const top11Cutoff = sorted[Math.min(10, sorted.length - 1)]?.overall ?? 72;
    let clubPlayedMatches = 0;
    for (const sp of squad) {
      const m = seasonState.playerStats[sp.id]?.matches || 0;
      if (m > clubPlayedMatches) clubPlayedMatches = m;
    }

    let activeReqCount = squad.filter((sp) => Boolean(sp.transferRequest)).length;
    const maxReqPerClub = isHumanClub ? 2 : 3;

    // During opening wave / regular season, AI clubs with deep squads proactively transfer-list surplus players
    if (!isHumanClub && squad.length >= 23 && transferListedSet.size < 45) {
      const surplus = [...sorted]
        .reverse()
        .find(
          (sp) =>
            !transferListedSet.has(sp.id) &&
            sp.primaryPosition !== 'GOL' &&
            sp.injuryDaysLeft <= 0 &&
            sp.overall <= top11Cutoff - 1
        );
      if (surplus && (openingWave || Math.random() < 0.25)) {
        transferListedSet.add(surplus.id);
      }
    }

    for (const p of squad) {
      const pIdx = playerIndexById.get(p.id);
      if (pIdx === undefined) continue;
      const pStatsMatches = seasonState.playerStats[p.id]?.matches || 0;

      // Clear transfer request naturally if unhappy bench player started playing and recovered morale
      if (p.transferRequest) {
        if (
          (humanStarterIds.has(p.id) || pStatsMatches >= Math.max(4, clubPlayedMatches * 0.45)) &&
          p.morale >= 76 &&
          p.transferRequest.reason.includes('minutos')
        ) {
          nextPlayers[pIdx] = { ...nextPlayers[pIdx], transferRequest: undefined };
          activeReqCount = Math.max(0, activeReqCount - 1);
        }
        continue;
      }

      if (activeReqCount >= maxReqPerClub) break;
      if (p.injuryDaysLeft > 0 || p.retirementIntent === 'aposenta_fim_temporada') continue;
      if (p.persuadedUntilDate && p.persuadedUntilDate >= targetDate) continue;

      let reason: string | null = null;
      let urgency: 'alta' | 'media' = 'media';

      const lowMinutes =
        clubPlayedMatches >= 5 &&
        !humanStarterIds.has(p.id) &&
        pStatsMatches <= Math.floor(clubPlayedMatches * 0.25) &&
        p.overall >= top11Cutoff - 3 &&
        p.personality.ambition >= 64;

      const outgrewClub =
        p.overall >= club.reputation + 5 &&
        p.age <= 30 &&
        p.personality.ambition >= 72 &&
        p.personality.loyalty < 78;

      const expiringContract =
        p.contractEndYear <= americasYr &&
        p.personality.loyalty < 74 &&
        p.overall >= club.reputation - 4;

      const lowMorale = p.morale < 63 && p.personality.loyalty < 78;

      if (lowMinutes) {
        reason = 'Busca mais minutos como titular';
        urgency = p.overall >= top11Cutoff ? 'alta' : 'media';
      } else if (outgrewClub) {
        reason = 'Quer atuar em clube de maior expressão';
        urgency = p.overall >= club.reputation + 8 ? 'alta' : 'media';
      } else if (expiringContract) {
        reason = 'Deseja novos desafios antes do fim do contrato';
        urgency = 'media';
      } else if (lowMorale) {
        reason = 'Insatisfeito com o momento atual no clube';
        urgency = p.morale < 52 ? 'alta' : 'media';
      }

      if (!reason) continue;

      const triggerChance = isHumanClub
        ? urgency === 'alta'
          ? 0.26
          : 0.16
        : urgency === 'alta'
          ? 0.42
          : 0.26;
      if (Math.random() > triggerChance) continue;

      nextPlayers[pIdx] = {
        ...nextPlayers[pIdx],
        transferRequest: {
          reason,
          date: targetDate,
          urgency,
        },
        morale: Math.max(35, p.morale - 6),
      };
      activeReqCount += 1;

      if (!isHumanClub) {
        transferListedSet.add(p.id);
      }

      if (p.clubId === userClubId || p.overall >= 79) {
        addedNews.push({
          id: `news_treq_${targetDate}_${p.id}`,
          date: targetDate,
          category: 'Mercado',
          title: `${p.name} pede para deixar o ${club.shortName}`,
          summary: `${reason}. ${
            p.clubId === userClubId
              ? 'Você pode conversar para convencê-lo ou negociá-lo no Mercado.'
              : 'Clubes interessados já monitoram a situação.'
          }`,
          read: false,
        });
      }
    }
  }

  // 2. Dynamic AI-to-AI market rotation (keeps clubs >= 22 players and at least 2 GKs)
  const month = Number(targetDate.slice(5, 7)) || 1;
  const isPeakWindow = month <= 3 || month === 7 || month === 8;
  const targetClubDeals = openingWave ? 10 : isPeakWindow ? 6 : 3;
  const targetFreeDeals = openingWave ? 6 : isPeakWindow ? 3 : 2;

  const sellerCandidates: Player[] = [];
  for (const club of aiClubs) {
    const squad = squadByClub.get(club.id);
    if (!squad || squad.length < 24) continue;
    const gkCount = squad.filter((sp) => sp.primaryPosition === 'GOL').length;
    for (const sp of squad) {
      if (sp.injuryDaysLeft > 0 || sp.retirementIntent === 'aposenta_fim_temporada') continue;
      if (sp.primaryPosition === 'GOL' && gkCount < 3) continue;
      const isAskingOrListed = Boolean(sp.transferRequest) || transferListedSet.has(sp.id);
      const isExpiring = sp.contractEndYear <= americasYr;
      const isMarketMove = isAskingOrListed || isExpiring || (squad.length >= 25 && sp.age <= 32);
      if (isMarketMove) {
        sellerCandidates.push(sp);
      }
    }
  }

  // Prioritize players who asked to leave / are transfer-listed, plus a random sample of others
  const hotSellers = sellerCandidates.filter((p) => Boolean(p.transferRequest) || transferListedSet.has(p.id));
  const regularSellers = sellerCandidates.filter((p) => !p.transferRequest && !transferListedSet.has(p.id));
  const pickRandomSubset = (arr: Player[], maxCount: number): Player[] => {
    if (arr.length <= maxCount) return [...arr];
    const picked: Player[] = [];
    const seen = new Set<number>();
    while (picked.length < maxCount && seen.size < arr.length) {
      const idx = Math.floor(Math.random() * arr.length);
      if (!seen.has(idx)) {
        seen.add(idx);
        picked.push(arr[idx]);
      }
    }
    return picked;
  };
  const prioritizedPool = [
    ...pickRandomSubset(hotSellers, openingWave ? 28 : 20),
    ...pickRandomSubset(regularSellers, openingWave ? 36 : 24),
  ];

  const clubDealCounts = new Map<string, number>();
  let completedClubDeals = 0;

  for (const cand of prioritizedPool) {
    if (completedClubDeals >= targetClubDeals) break;
    if (!cand.clubId) continue;
    const fromClub = clubsMap.get(cand.clubId);
    if (!fromClub) continue;

    const fromSquad = squadByClub.get(fromClub.id) || [];
    if (fromSquad.length - (clubDealCounts.get(fromClub.id) || 0) <= 22) continue;

    const discount = cand.transferRequest ? 0.85 : transferListedSet.has(cand.id) ? 0.9 : 1.08;
    const fee = Math.max(100_000, Math.round((cand.marketValue * discount) / 50_000) * 50_000);

    // Pick a realistic AI buyer club
    let bestBuyer: Club | null = null;
    for (let attempt = 0; attempt < 24; attempt++) {
      const candidateBuyer = aiClubs[Math.floor(Math.random() * aiClubs.length)];
      if (!candidateBuyer || candidateBuyer.id === fromClub.id) continue;
      if (fromClub.rivals.includes(candidateBuyer.id) || candidateBuyer.rivals.includes(fromClub.id)) continue;
      const buyerEffectiveBudget = candidateBuyer.budget + (clubBudgetDelta.get(candidateBuyer.id) || 0);
      if (buyerEffectiveBudget < fee * 1.15) continue;
      const buyerSquad = squadByClub.get(candidateBuyer.id) || [];
      if (buyerSquad.length + (clubDealCounts.get(candidateBuyer.id) || 0) >= 32) continue;
      const repDiff = Math.abs(candidateBuyer.reputation - cand.overall);
      if (repDiff <= 9 || (cand.transferRequest && candidateBuyer.reputation >= fromClub.reputation)) {
        bestBuyer = candidateBuyer;
        break;
      }
    }

    if (!bestBuyer) continue;

    const pIdx = playerIndexById.get(cand.id);
    if (pIdx === undefined) continue;

    let buyerNums = usedNumbersByClub.get(bestBuyer.id);
    if (!buyerNums) {
      buyerNums = new Set<number>();
      usedNumbersByClub.set(bestBuyer.id, buyerNums);
    }
    const oldNum = cand.shirtNumber;
    if (oldNum) usedNumbersByClub.get(fromClub.id)?.delete(oldNum);
    const assignedNumber = allocShirtNumberFromSet(buyerNums, cand.primaryPosition);

    const newSalary = Math.max(cand.weeklySalary, Math.round((cand.weeklySalary * 1.12) / 500) * 500);
    nextPlayers[pIdx] = {
      ...nextPlayers[pIdx],
      clubId: bestBuyer.id,
      shirtNumber: assignedNumber,
      weeklySalary: newSalary,
      contractEndYear: Math.max(americasYr + 2, cand.contractEndYear + 1),
      morale: Math.min(94, Math.max(76, cand.morale + 14)),
      squadRole: 'Reserva',
      transferRequest: undefined,
      persuadedUntilDate: undefined,
    };

    transferListedSet.delete(cand.id);
    clubBudgetDelta.set(fromClub.id, (clubBudgetDelta.get(fromClub.id) || 0) + fee);
    clubBudgetDelta.set(bestBuyer.id, (clubBudgetDelta.get(bestBuyer.id) || 0) - fee);
    clubDealCounts.set(fromClub.id, (clubDealCounts.get(fromClub.id) || 0) - 1);
    clubDealCounts.set(bestBuyer.id, (clubDealCounts.get(bestBuyer.id) || 0) + 1);

    newTransfers.push({
      id: `tr_ai_${targetDate}_${cand.id}`,
      date: targetDate,
      playerId: cand.id,
      playerName: cand.name,
      fromClubId: fromClub.id,
      fromClubName: fromClub.name,
      toClubId: bestBuyer.id,
      toClubName: bestBuyer.name,
      fee,
      weeklySalary: newSalary,
      type: 'Compra',
    });

    if (
      cand.overall >= 78 ||
      fromClub.divisionId === 'bra_a' ||
      bestBuyer.divisionId === 'bra_a' ||
      cand.transferRequest
    ) {
      addedNews.push({
        id: `news_ai_tr_${targetDate}_${cand.id}`,
        date: targetDate,
        category: 'Mercado',
        title: `Mercado: ${cand.name} acerta com ${bestBuyer.shortName}`,
        summary: `Em negociação direta, o ${bestBuyer.name} contratou ${cand.name} (${cand.primaryPosition}, OVR ${cand.overall}) junto ao ${fromClub.name}.`,
        read: false,
      });
    }

    completedClubDeals += 1;
  }

  // 3. Free Agent signings so free-agent pool rotates realistically
  let completedFreeDeals = 0;
  const shuffledFree = pickRandomSubset(freeAgents, 10);
  for (const fa of shuffledFree) {
    if (completedFreeDeals >= targetFreeDeals) break;
    const pIdx = playerIndexById.get(fa.id);
    if (pIdx === undefined) continue;

    let buyerClub: Club | null = null;
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate = aiClubs[Math.floor(Math.random() * aiClubs.length)];
      if (!candidate) continue;
      const buyerSquad = squadByClub.get(candidate.id) || [];
      if (buyerSquad.length + (clubDealCounts.get(candidate.id) || 0) >= 31) continue;
      if (Math.abs(candidate.reputation - fa.overall) <= 10) {
        buyerClub = candidate;
        break;
      }
    }
    if (!buyerClub) continue;

    let buyerNums = usedNumbersByClub.get(buyerClub.id);
    if (!buyerNums) {
      buyerNums = new Set<number>();
      usedNumbersByClub.set(buyerClub.id, buyerNums);
    }
    const assignedNumber = allocShirtNumberFromSet(buyerNums, fa.primaryPosition);
    const weeklySalary = Math.max(2500, fa.weeklySalary || 5000);

    nextPlayers[pIdx] = {
      ...nextPlayers[pIdx],
      clubId: buyerClub.id,
      shirtNumber: assignedNumber,
      weeklySalary,
      contractEndYear: americasYr + 2,
      morale: 80,
      squadRole: 'Reserva',
      transferRequest: undefined,
      persuadedUntilDate: undefined,
    };
    clubDealCounts.set(buyerClub.id, (clubDealCounts.get(buyerClub.id) || 0) + 1);

    newTransfers.push({
      id: `tr_fa_${targetDate}_${fa.id}`,
      date: targetDate,
      playerId: fa.id,
      playerName: fa.name,
      fromClubId: null,
      fromClubName: 'Livre no Mercado',
      toClubId: buyerClub.id,
      toClubName: buyerClub.name,
      fee: 0,
      weeklySalary,
      type: 'Livre',
    });

    if (fa.overall >= 74 || buyerClub.divisionId === 'bra_a') {
      addedNews.push({
        id: `news_ai_fa_${targetDate}_${fa.id}`,
        date: targetDate,
        category: 'Mercado',
        title: `${buyerClub.shortName} assina com ${fa.name} (Livre)`,
        summary: `Sem clube, ${fa.name} (${fa.primaryPosition}, OVR ${fa.overall}) reforça o ${buyerClub.name}.`,
        read: false,
      });
    }

    completedFreeDeals += 1;
  }

  const nextClubs =
    clubBudgetDelta.size > 0
      ? clubs.map((c) => {
          const delta = clubBudgetDelta.get(c.id);
          return delta ? { ...c, budget: Math.max(0, c.budget + delta) } : c;
        })
      : clubs;

  const nextSeasonState: SeasonState = {
    ...seasonState,
    lastMarketTickDate: targetDate,
    transferListedIds: Array.from(transferListedSet),
    transfers:
      newTransfers.length > 0
        ? [...newTransfers, ...seasonState.transfers].slice(0, 260)
        : seasonState.transfers,
  };

  return {
    clubs: nextClubs,
    players: nextPlayers,
    seasonState: nextSeasonState,
    addedNews: addedNews.slice(0, 6),
  };
}
