import React, { useMemo } from 'react';
import { Trophy } from 'lucide-react';
import { Club, MatchFixture } from '../types/game';
import { ClubBadge } from './ClubBadge';

interface KnockoutBracketTreeProps {
  fixtures: MatchFixture[];
  clubsMap: Map<string, Club>;
  currentClubId: string | null;
  competitionTitle: string;
  subtitle?: string;
}

interface BracketTie {
  key: string;
  round: number;
  roundLabel: string;
  clubAId: string;
  clubBId: string;
  goalsA: number | null;
  goalsB: number | null;
  played: boolean;
  winnerId: string | null;
  legsCount: number;
}

type StageSlot = 'oitavas' | 'quartas' | 'semis' | 'final';

function detectStageSlot(label: string, round: number, maxRound: number): StageSlot | 'earlier' {
  const low = label.toLowerCase();
  if (
    low.includes('final') &&
    !low.includes('semi') &&
    !low.includes('quarta') &&
    !low.includes('oitava') &&
    !low.includes('3º') &&
    !low.includes('16-avos') &&
    !low.includes('32-avos') &&
    !low.includes('64-avos')
  ) {
    return 'final';
  }
  if (low.includes('semifinal') || low.includes('semi-final') || /\bsemi\b/.test(low)) {
    return 'semis';
  }
  if (low.includes('quarta')) {
    return 'quartas';
  }
  if (low.includes('oitava')) {
    return 'oitavas';
  }
  if (low.includes('16-avos') || low.includes('32-avos') || low.includes('64-avos') || low.includes('fase')) {
    return 'earlier';
  }
  const diff = maxRound - round;
  if (diff === 0) return 'final';
  if (diff === 1) return 'semis';
  if (diff === 2) return 'quartas';
  if (diff === 3) return 'oitavas';
  return 'earlier';
}

function buildBracketTies(fixtures: MatchFixture[]): Record<StageSlot, BracketTie[]> & { earlierCount: number } {
  const nonThird = fixtures.filter((f) => !f.roundLabel.toLowerCase().includes('3º'));
  const maxRound = nonThird.reduce((acc, f) => Math.max(acc, f.round), 1);

  const grouped = new Map<string, MatchFixture[]>();
  nonThird.forEach((fx) => {
    const k = fx.tieId || fx.id;
    const arr = grouped.get(k);
    if (arr) arr.push(fx);
    else grouped.set(k, [fx]);
  });

  const stageBuckets: Record<StageSlot, BracketTie[]> = {
    oitavas: [],
    quartas: [],
    semis: [],
    final: [],
  };
  let earlierCount = 0;

  const allTies: { slot: StageSlot | 'earlier'; tie: BracketTie }[] = [];

  grouped.forEach((legs, key) => {
    const sortedLegs = [...legs].sort((a, b) => (a.leg || 1) - (b.leg || 1) || a.date.localeCompare(b.date));
    const first = sortedLegs[0];
    const clubAId = first.homeClubId;
    const clubBId = first.awayClubId;
    const allPlayed = sortedLegs.every((l) => l.played);
    const anyPlayed = sortedLegs.some((l) => l.played);

    let gA = 0;
    let gB = 0;
    sortedLegs.forEach((l) => {
      if (!l.played) return;
      if (l.homeClubId === clubAId) {
        gA += l.homeGoals ?? 0;
        gB += l.awayGoals ?? 0;
      } else {
        gB += l.homeGoals ?? 0;
        gA += l.awayGoals ?? 0;
      }
    });

    let winnerId: string | null = null;
    if (allPlayed) {
      if (gA > gB) winnerId = clubAId;
      else if (gB > gA) winnerId = clubBId;
      else {
        const penLeg = sortedLegs.find((l) => l.penaltyWinnerClubId);
        if (penLeg?.penaltyWinnerClubId) {
          winnerId = penLeg.penaltyWinnerClubId;
        }
      }
    }

    const slot = detectStageSlot(first.roundLabel, first.round, maxRound);
    allTies.push({
      slot,
      tie: {
        key,
        round: first.round,
        roundLabel: first.roundLabel,
        clubAId,
        clubBId,
        goalsA: anyPlayed ? gA : null,
        goalsB: anyPlayed ? gB : null,
        played: allPlayed,
        winnerId,
        legsCount: sortedLegs.length,
      },
    });
  });

  // Refine winner for penalty draws by checking who advanced to the next round
  const clubsInSlot = (slot: StageSlot): Set<string> => {
    const set = new Set<string>();
    allTies
      .filter((t) => t.slot === slot)
      .forEach((t) => {
        set.add(t.tie.clubAId);
        set.add(t.tie.clubBId);
      });
    return set;
  };

  const nextSlotMap: Record<StageSlot, StageSlot | null> = {
    oitavas: 'quartas',
    quartas: 'semis',
    semis: 'final',
    final: null,
  };

  allTies.forEach(({ slot, tie }) => {
    if (slot === 'earlier') {
      earlierCount += 1;
      return;
    }
    if (tie.played && !tie.winnerId) {
      const nxt = nextSlotMap[slot];
      if (nxt) {
        const nextClubs = clubsInSlot(nxt);
        if (nextClubs.has(tie.clubAId) && !nextClubs.has(tie.clubBId)) tie.winnerId = tie.clubAId;
        else if (nextClubs.has(tie.clubBId) && !nextClubs.has(tie.clubAId)) tie.winnerId = tie.clubBId;
      }
    }
    stageBuckets[slot].push(tie);
  });

  (['oitavas', 'quartas', 'semis', 'final'] as StageSlot[]).forEach((s) => {
    stageBuckets[s].sort((a, b) => a.key.localeCompare(b.key));
  });

  return { ...stageBuckets, earlierCount };
}

const BracketTieCard: React.FC<{
  tie?: BracketTie;
  clubsMap: Map<string, Club>;
  currentClubId: string | null;
  placeholderLabel: string;
}> = ({ tie, clubsMap, currentClubId, placeholderLabel }) => {
  if (!tie) {
    return (
      <div className="rounded border border-[#C69C46]/35 bg-[#3D2E14]/55 px-2 py-2 flex flex-col items-center justify-center gap-1 min-h-[62px]">
        <Trophy className="h-4 w-4 text-[#D9B15F]/55" />
        <span className="text-[9px] font-bold uppercase tracking-wider text-[#D9B15F]/65">
          {placeholderLabel}
        </span>
      </div>
    );
  }

  const clubA = clubsMap.get(tie.clubAId);
  const clubB = clubsMap.get(tie.clubBId);
  const userInTie =
    currentClubId && (tie.clubAId === currentClubId || tie.clubBId === currentClubId);

  const renderRow = (club: Club | undefined, clubId: string, goals: number | null) => {
    const isWinner = tie.winnerId === clubId;
    const isUser = currentClubId === clubId;
    return (
      <div
        className={`flex items-center justify-between gap-1.5 px-1.5 py-1 rounded-sm ${
          isUser
            ? 'bg-emerald-500/25 text-white'
            : isWinner
            ? 'bg-[#C69C46]/25 text-amber-100'
            : 'text-slate-200'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {club && (
            <ClubBadge
              crest={club.crest}
              shortName={club.shortName}
              clubId={club.id}
              size={18}
            />
          )}
          <span
            className={`text-[11px] truncate ${
              isWinner || isUser ? 'font-bold text-white' : 'font-medium'
            }`}
          >
            {club?.shortName || clubId.toUpperCase()}
          </span>
        </div>
        <span
          className={`font-mono text-[11px] font-bold tabular-nums px-1 ${
            isWinner ? 'text-amber-300' : 'text-slate-300'
          }`}
        >
          {goals !== null ? goals : '-'}
        </span>
      </div>
    );
  };

  return (
    <div
      className={`rounded border p-1 space-y-0.5 shadow-md ${
        userInTie
          ? 'border-emerald-400 bg-[#0F2A22]/90'
          : 'border-[#C69C46]/65 bg-[#19150E]/90'
      }`}
    >
      {renderRow(clubA, tie.clubAId, tie.goalsA)}
      <div className="border-t border-[#C69C46]/20" />
      {renderRow(clubB, tie.clubBId, tie.goalsB)}
    </div>
  );
};

export const KnockoutBracketTree: React.FC<KnockoutBracketTreeProps> = ({
  fixtures,
  clubsMap,
  currentClubId,
  competitionTitle,
  subtitle,
}) => {
  const bracket = useMemo(() => buildBracketTies(fixtures), [fixtures]);

  if (fixtures.length === 0) {
    return null;
  }

  const hasOitavas = bracket.oitavas.length > 0;
  const hasQuartas = hasOitavas || bracket.quartas.length > 0;
  const hasSemis = hasQuartas || bracket.semis.length > 0;

  // Split each stage symmetrically: left half vs right half
  const splitHalf = (arr: BracketTie[], expectedPairs: number): [BracketTie[], BracketTie[]] => {
    const half = expectedPairs / 2;
    const left: BracketTie[] = [];
    const right: BracketTie[] = [];
    for (let i = 0; i < half; i++) {
      if (arr[i]) left.push(arr[i]);
    }
    for (let i = half; i < expectedPairs; i++) {
      if (arr[i]) right.push(arr[i]);
    }
    return [left, right];
  };

  const [oitLeft, oitRight] = splitHalf(bracket.oitavas, 8);
  const [quaLeft, quaRight] = splitHalf(bracket.quartas, 4);
  const [semLeft, semRight] = splitHalf(bracket.semis, 2);
  const finalTie = bracket.final[0];
  const championClub = finalTie?.winnerId ? clubsMap.get(finalTie.winnerId) : null;

  return (
    <div className="rounded border border-[#C69C46]/50 bg-gradient-to-b from-[#080B10] via-[#0B1017] to-[#080B10] p-3 sm:p-4 text-white shadow-xl overflow-x-auto">
      {/* Header matching mata_62b5aca8.png */}
      <div className="text-center pb-3 mb-3 border-b border-[#C69C46]/30">
        {subtitle && (
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9B15F]">
            - {subtitle} -
          </p>
        )}
        <h4 className="font-display text-lg sm:text-xl font-bold tracking-wide text-white uppercase">
          {competitionTitle}
        </h4>
        {bracket.earlierCount > 0 && (
          <p className="text-[10px] text-sky-300 mt-0.5">
            Inclui {bracket.earlierCount} confrontos de fases preliminares listados abaixo
          </p>
        )}
      </div>

      {/* Symmetrical Tournament Bracket Grid */}
      <div className="min-w-[680px] flex items-stretch justify-center gap-2 sm:gap-3">
        {/* LEFT OITAVAS */}
        {hasOitavas && (
          <div className="w-[122px] shrink-0 flex flex-col">
            <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[#D9B15F] mb-2">
              Oitavas
            </div>
            <div className="flex-1 flex flex-col justify-around gap-2">
              {[0, 1, 2, 3].map((idx) => (
                <BracketTieCard
                  key={`ol_${idx}`}
                  tie={oitLeft[idx]}
                  clubsMap={clubsMap}
                  currentClubId={currentClubId}
                  placeholderLabel="Oitavas"
                />
              ))}
            </div>
          </div>
        )}

        {/* LEFT QUARTAS */}
        {hasQuartas && (
          <div className="w-[122px] shrink-0 flex flex-col">
            <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[#D9B15F] mb-2">
              Quartas
            </div>
            <div className="flex-1 flex flex-col justify-around gap-4 py-4">
              {[0, 1].map((idx) => (
                <BracketTieCard
                  key={`ql_${idx}`}
                  tie={quaLeft[idx]}
                  clubsMap={clubsMap}
                  currentClubId={currentClubId}
                  placeholderLabel="Quartas"
                />
              ))}
            </div>
          </div>
        )}

        {/* LEFT SEMIFINAL */}
        {hasSemis && (
          <div className="w-[122px] shrink-0 flex flex-col">
            <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[#D9B15F] mb-2">
              Semifinal
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <BracketTieCard
                tie={semLeft[0]}
                clubsMap={clubsMap}
                currentClubId={currentClubId}
                placeholderLabel="Semifinal"
              />
            </div>
          </div>
        )}

        {/* CENTER FINAL */}
        <div className="w-[156px] shrink-0 flex flex-col items-center justify-center px-1">
          <div className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-amber-300 mb-2">
            FINAL
          </div>
          <div className="w-full rounded-md border-2 border-[#C69C46] bg-gradient-to-b from-[#6F5220]/60 via-[#382910]/85 to-[#1E170A] p-2.5 text-center space-y-2 shadow-lg">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/50 bg-amber-400/15 text-amber-300">
              <Trophy className="h-5 w-5" />
            </div>

            {finalTie ? (
              <div className="space-y-1 text-left">
                {[
                  { id: finalTie.clubAId, goals: finalTie.goalsA },
                  { id: finalTie.clubBId, goals: finalTie.goalsB },
                ].map((side) => {
                  const cl = clubsMap.get(side.id);
                  const isChamp = finalTie.winnerId === side.id;
                  const isUser = currentClubId === side.id;
                  return (
                    <div
                      key={side.id}
                      className={`flex items-center justify-between gap-1.5 rounded px-1.5 py-1 ${
                        isChamp
                          ? 'bg-amber-400/25 border border-amber-300/60'
                          : isUser
                          ? 'bg-emerald-500/25'
                          : 'bg-black/35'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        {cl && (
                          <ClubBadge
                            crest={cl.crest}
                            shortName={cl.shortName}
                            clubId={cl.id}
                            size={18}
                          />
                        )}
                        <span className="text-[11px] font-bold truncate text-white">
                          {cl?.shortName || side.id}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-extrabold text-amber-300 tabular-nums">
                        {side.goals !== null ? side.goals : '-'}
                      </span>
                    </div>
                  );
                })}
                {championClub && (
                  <div className="pt-1 text-center">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300 block">
                      Campeão
                    </span>
                    <span className="text-[11px] font-extrabold text-white truncate block">
                      {championClub.name}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[10px] font-semibold text-amber-200/80">
                Aguardando finalistas
              </p>
            )}
          </div>
        </div>

        {/* RIGHT SEMIFINAL */}
        {hasSemis && (
          <div className="w-[122px] shrink-0 flex flex-col">
            <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[#D9B15F] mb-2">
              Semifinal
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <BracketTieCard
                tie={semRight[0]}
                clubsMap={clubsMap}
                currentClubId={currentClubId}
                placeholderLabel="Semifinal"
              />
            </div>
          </div>
        )}

        {/* RIGHT QUARTAS */}
        {hasQuartas && (
          <div className="w-[122px] shrink-0 flex flex-col">
            <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[#D9B15F] mb-2">
              Quartas
            </div>
            <div className="flex-1 flex flex-col justify-around gap-4 py-4">
              {[0, 1].map((idx) => (
                <BracketTieCard
                  key={`qr_${idx}`}
                  tie={quaRight[idx]}
                  clubsMap={clubsMap}
                  currentClubId={currentClubId}
                  placeholderLabel="Quartas"
                />
              ))}
            </div>
          </div>
        )}

        {/* RIGHT OITAVAS */}
        {hasOitavas && (
          <div className="w-[122px] shrink-0 flex flex-col">
            <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[#D9B15F] mb-2">
              Oitavas
            </div>
            <div className="flex-1 flex flex-col justify-around gap-2">
              {[0, 1, 2, 3].map((idx) => (
                <BracketTieCard
                  key={`or_${idx}`}
                  tie={oitRight[idx]}
                  clubsMap={clubsMap}
                  currentClubId={currentClubId}
                  placeholderLabel="Oitavas"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
