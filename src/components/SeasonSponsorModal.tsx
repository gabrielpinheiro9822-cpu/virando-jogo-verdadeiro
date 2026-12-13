import React, { useMemo } from 'react';
import { Award, CheckCircle2, Coins, Sparkles, TrendingUp, X } from 'lucide-react';
import { Club, SponsorshipContract } from '../types/game';
import {
  generateSponsorOffersForClub,
  SponsorOfferTemplate,
} from '../utils/financeAndTraining';
import { formatCurrency } from '../utils/formatters';

interface SeasonSponsorModalProps {
  club: Club;
  seasonLabel: string;
  currentContract?: SponsorshipContract;
  onSelectSponsor: (offer: SponsorOfferTemplate) => void;
  onClose: () => void;
}

export const SeasonSponsorModal: React.FC<SeasonSponsorModalProps> = ({
  club,
  seasonLabel,
  currentContract,
  onSelectSponsor,
  onClose,
}) => {
  const offers = useMemo(
    () => generateSponsorOffersForClub(club, seasonLabel),
    [club, seasonLabel]
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-slate-700/80 bg-[#0F161E] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 bg-[#131C26] px-6 py-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Patrocínio Master · Temporada {seasonLabel}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-white">
              Escolha o Patrocinador do {club.name}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Clubes com maior reputação ({club.reputation}/100) e torcida atraem cotas Master e Globais maiores.
              O valor das luvas cai imediatamente no caixa ao assinar.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar janela de patrocínio"
            className="rounded-lg border border-slate-700/70 bg-slate-800/70 p-2 text-slate-400 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[76vh] overflow-y-auto p-6">
          {currentContract && currentContract.seasonLabel === seasonLabel && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>
                  Contrato vigente nesta temporada: <strong>{currentContract.sponsorName}</strong> ({currentContract.tierLabel}).
                </span>
              </div>
              <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                {formatCurrency(currentContract.weeklyIncome)}/sem
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {offers.map((offer) => {
              const estTotal =
                offer.signingBonus + offer.weeklyIncome * 42 + offer.perMatchIncome * 36;
              const isCurrent =
                currentContract?.seasonLabel === seasonLabel &&
                currentContract?.sponsorName === offer.sponsorName;

              return (
                <div
                  key={offer.sponsorName}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-[#141D27] transition hover:border-slate-600"
                >
                  <div>
                    <div
                      className="h-1.5 w-full"
                      style={{ backgroundColor: offer.primaryColor }}
                    />
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {offer.tierLabel} · {offer.sector}
                            {offer.placement ? ` · ${offer.placement}` : ''}
                          </div>
                          <h3 className="mt-0.5 text-lg font-bold text-white">
                            {offer.sponsorName}
                          </h3>
                        </div>
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-400 tabular-nums">
                          Rep {offer.minRep}+
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-2.5">
                          <div className="flex items-center gap-1 text-slate-400">
                            <Coins className="h-3.5 w-3.5 text-emerald-400" />
                            Luvas à vista
                          </div>
                          <div className="mt-1 font-mono text-sm font-bold text-emerald-300 tabular-nums">
                            {formatCurrency(offer.signingBonus)}
                          </div>
                        </div>

                        <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-2.5">
                          <div className="flex items-center gap-1 text-slate-400">
                            <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                            Receita Semanal
                          </div>
                          <div className="mt-1 font-mono text-sm font-bold text-sky-300 tabular-nums">
                            {formatCurrency(offer.weeklyIncome)}
                          </div>
                        </div>

                        <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-2.5">
                          <div className="text-slate-400">Bônus por Jogo</div>
                          <div className="mt-1 font-mono text-sm font-semibold text-slate-200 tabular-nums">
                            {formatCurrency(offer.perMatchIncome)}
                          </div>
                        </div>

                        <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-2.5">
                          <div className="flex items-center gap-1 text-slate-400">
                            <Award className="h-3.5 w-3.5 text-amber-400" />
                            Bônus por Título
                          </div>
                          <div className="mt-1 font-mono text-sm font-semibold text-amber-300 tabular-nums">
                            {formatCurrency(offer.titleBonus)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800/80 bg-[#101821] px-4 py-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">
                        Potencial anual est.
                      </div>
                      <div className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                        ~{formatCurrency(estTotal)}
                      </div>
                    </div>
                    <button
                      onClick={() => onSelectSponsor(offer)}
                      disabled={Boolean(currentContract && currentContract.seasonLabel === seasonLabel)}
                      className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                        isCurrent
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : currentContract && currentContract.seasonLabel === seasonLabel
                          ? 'cursor-not-allowed bg-slate-800 text-slate-500'
                          : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      }`}
                    >
                      {isCurrent ? 'Contrato Ativo' : 'Assinar Contrato'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
