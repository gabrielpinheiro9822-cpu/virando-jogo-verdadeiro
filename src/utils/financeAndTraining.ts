import { DIVISIONS } from '../data/countriesAndLeagues';
import {
  BankLoan,
  Club,
  ClubTrainingSchedule,
  Player,
  PositionCode,
  SeasonState,
  SponsorshipContract,
  StaffMember,
  TrainingDayPlan,
  TrainingFocus,
  TrainingWeekState,
  YouthPlayer,
} from '../types/game';
import {
  computeRealisticMarketValueBRL,
  computeWeeklySalaryBRL,
  resolveInitialStarTier,
} from './playerEvolution';

// ============================================================================
// 1. PATROCÍNIOS REAIS DA TEMPORADA (ESCALADOS POR PAÍS, DIVISÃO E REPUTAÇÃO)
// ============================================================================

export interface SponsorOfferTemplate {
  sponsorName: string;
  sector: string;
  placement?: string;
  tierLabel: SponsorshipContract['tierLabel'];
  primaryColor: string;
  minRep: number;
  signingBonus: number;
  weeklyIncome: number;
  perMatchIncome: number;
  titleBonus: number;
}

interface CatalogSponsorEntry {
  sponsorName: string;
  sector: string;
  placement: string;
  tierLabel: SponsorshipContract['tierLabel'];
  primaryColor: string;
  minRep: number;
  multiplier: number;
  countries?: string[]; // omit = global fallback
}

const SPONSOR_CATALOG: CatalogSponsorEntry[] = [
  // BRASIL — Globais & Máster de Elite (Rep >= 77)
  { sponsorName: 'Betano', sector: 'Apostas Esportivas', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#FF5A00', minRep: 76, multiplier: 1.44, countries: ['bra', 'por', 'arg'] },
  { sponsorName: 'Superbet', sector: 'Apostas Esportivas', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#E11D48', minRep: 75, multiplier: 1.40, countries: ['bra'] },
  { sponsorName: 'Mercado Livre', sector: 'E-commerce & Fintech', placement: 'Máster & Manga', tierLabel: 'Global', primaryColor: '#FFE600', minRep: 77, multiplier: 1.38, countries: ['bra', 'arg', 'col', 'chi', 'uru'] },
  { sponsorName: 'Crefisa', sector: 'Crédito & Finanças', placement: 'Máster Exclusivo', tierLabel: 'Global', primaryColor: '#0284C7', minRep: 78, multiplier: 1.42, countries: ['bra'] },
  { sponsorName: 'Sportingbet', sector: 'Entretenimento Esportivo', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#1D4ED8', minRep: 76, multiplier: 1.35, countries: ['bra'] },
  { sponsorName: 'BYD Auto', sector: 'Automotiva Elétrica', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#0F172A', minRep: 76, multiplier: 1.34, countries: ['bra'] },
  { sponsorName: 'Itaú Unibanco', sector: 'Banco & Serviços', placement: 'Máster & Naming', tierLabel: 'Global', primaryColor: '#EC7000', minRep: 77, multiplier: 1.36, countries: ['bra'] },

  // BRASIL — Master Nacionais (Rep >= 66)
  { sponsorName: 'Esportes da Sorte', sector: 'Apostas Esportivas', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#0F766E', minRep: 66, multiplier: 1.22, countries: ['bra'] },
  { sponsorName: 'Pixbet', sector: 'Entretenimento Esportivo', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#0EA5E9', minRep: 67, multiplier: 1.20, countries: ['bra'] },
  { sponsorName: 'Banco BRB', sector: 'Banco & Cartões', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#0369A1', minRep: 67, multiplier: 1.18, countries: ['bra'] },
  { sponsorName: 'Banrisul', sector: 'Banco Regional', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#1E40AF', minRep: 65, multiplier: 1.15, countries: ['bra'] },
  { sponsorName: 'Betnacional', sector: 'Apostas Esportivas', placement: 'Máster Frente', tierLabel: 'Master', primaryColor: '#EAB308', minRep: 66, multiplier: 1.16, countries: ['bra'] },
  { sponsorName: 'Banco Inter', sector: 'Banco Digital', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#FF7A00', minRep: 66, multiplier: 1.14, countries: ['bra'] },
  { sponsorName: 'Brahma (Ambev)', sector: 'Bebidas & Cervejaria', placement: 'Máster & Arena', tierLabel: 'Master', primaryColor: '#DC2626', minRep: 68, multiplier: 1.19, countries: ['bra'] },

  // BRASIL — Nacionais (Rep >= 54)
  { sponsorName: 'Sicredi', sector: 'Cooperativa de Crédito', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#16A34A', minRep: 54, multiplier: 1.04, countries: ['bra'] },
  { sponsorName: 'MRV Engenharia', sector: 'Construção Civil', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#059669', minRep: 55, multiplier: 1.02, countries: ['bra'] },
  { sponsorName: 'PagBank', sector: 'Fintech & Pagamentos', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#10B981', minRep: 56, multiplier: 1.05, countries: ['bra'] },
  { sponsorName: 'EstrelaBet', sector: 'Apostas Esportivas', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#F59E0B', minRep: 55, multiplier: 1.03, countries: ['bra'] },
  { sponsorName: 'Unimed', sector: 'Saúde & Planos', placement: 'Máster & Barra', tierLabel: 'Nacional', primaryColor: '#047857', minRep: 52, multiplier: 0.98, countries: ['bra'] },
  { sponsorName: 'Localiza', sector: 'Mobilidade & Locação', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#15803D', minRep: 55, multiplier: 1.00, countries: ['bra'] },

  // BRASIL — Regionais / Série C e D (Qualquer clube)
  { sponsorName: 'Sicoob Cooperativa', sector: 'Crédito Cooperativo', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#003641', minRep: 1, multiplier: 0.90, countries: ['bra'] },
  { sponsorName: 'Cimed Farmacêutica', sector: 'Saúde & Vitaminas', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#FACC15', minRep: 1, multiplier: 0.92, countries: ['bra'] },
  { sponsorName: 'Atacadão', sector: 'Varejo & Atacado', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#EA580C', minRep: 1, multiplier: 0.88, countries: ['bra'] },
  { sponsorName: 'Casa de Apostas', sector: 'Apostas Esportivas', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#2563EB', minRep: 1, multiplier: 0.89, countries: ['bra'] },
  { sponsorName: 'Havan', sector: 'Varejo Nacional', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#1D4ED8', minRep: 1, multiplier: 0.86, countries: ['bra'] },

  // INGLATERRA
  { sponsorName: 'Etihad Airways', sector: 'Aviação Internacional', placement: 'Máster & Naming', tierLabel: 'Global', primaryColor: '#C5A059', minRep: 80, multiplier: 1.48, countries: ['eng'] },
  { sponsorName: 'Standard Chartered', sector: 'Banco Internacional', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#0072AA', minRep: 79, multiplier: 1.45, countries: ['eng'] },
  { sponsorName: 'Emirates', sector: 'Aviação Internacional', placement: 'Máster & Estádio', tierLabel: 'Global', primaryColor: '#D71921', minRep: 78, multiplier: 1.46 },
  { sponsorName: 'AIA Group', sector: 'Seguros & Finanças', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#D31145', minRep: 74, multiplier: 1.28, countries: ['eng'] },
  { sponsorName: 'Snapdragon', sector: 'Tecnologia & Chips', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#E11D48', minRep: 77, multiplier: 1.38, countries: ['eng'] },
  { sponsorName: 'Betway', sector: 'Apostas Esportivas', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#10B981', minRep: 55, multiplier: 1.05, countries: ['eng'] },
  { sponsorName: 'Three UK', sector: 'Telecomunicações', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#0F172A', minRep: 1, multiplier: 0.90, countries: ['eng'] },

  // ESPANHA
  { sponsorName: 'Spotify', sector: 'Streaming & Mídia', placement: 'Máster & Estádio', tierLabel: 'Global', primaryColor: '#1DB954', minRep: 80, multiplier: 1.46, countries: ['esp'] },
  { sponsorName: 'Riyadh Air', sector: 'Aviação Internacional', placement: 'Máster & Estádio', tierLabel: 'Global', primaryColor: '#4F46E5', minRep: 77, multiplier: 1.42, countries: ['esp', 'ksa'] },
  { sponsorName: 'Estrella Galicia', sector: 'Bebidas & Cervejaria', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#B91C1C', minRep: 55, multiplier: 1.04, countries: ['esp'] },
  { sponsorName: 'Digi Telecom', sector: 'Telecomunicações', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#0284C7', minRep: 1, multiplier: 0.92, countries: ['esp'] },

  // ALEMANHA
  { sponsorName: 'Deutsche Telekom (T)', sector: 'Telecomunicações', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#E20074', minRep: 79, multiplier: 1.45, countries: ['ger'] },
  { sponsorName: 'Volkswagen', sector: 'Automotiva', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#001E50', minRep: 68, multiplier: 1.24, countries: ['ger'] },
  { sponsorName: 'Allianz', sector: 'Seguros & Finanças', placement: 'Máster & Arena', tierLabel: 'Global', primaryColor: '#003781', minRep: 74, multiplier: 1.32 },
  { sponsorName: '1&1 Telecom', sector: 'Telecomunicações', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#1D4ED8', minRep: 56, multiplier: 1.04, countries: ['ger'] },
  { sponsorName: 'Lufthansa', sector: 'Aviação', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#F59E0B', minRep: 1, multiplier: 0.92, countries: ['ger'] },

  // ITÁLIA
  { sponsorName: 'Jeep', sector: 'Automotiva', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#1E293B', minRep: 76, multiplier: 1.38, countries: ['ita'] },
  { sponsorName: 'MSC Cruises', sector: 'Turismo & Cruzeiros', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#0F172A', minRep: 68, multiplier: 1.22, countries: ['ita'] },
  { sponsorName: 'Betsson.sport', sector: 'Entretenimento Esportivo', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#F97316', minRep: 74, multiplier: 1.34, countries: ['ita', 'arg', 'col', 'chi'] },
  { sponsorName: 'Lavazza', sector: 'Alimentos & Café', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#0284C7', minRep: 1, multiplier: 0.90, countries: ['ita'] },

  // FRANÇA / PORTUGAL / EUROPA
  { sponsorName: 'Qatar Airways', sector: 'Aviação Internacional', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#5C0632', minRep: 78, multiplier: 1.44 },
  { sponsorName: 'CMA CGM', sector: 'Logística Marítima', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#0369A1', minRep: 66, multiplier: 1.20, countries: ['fra'] },
  { sponsorName: 'Bwin', sector: 'Apostas Esportivas', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#EAB308', minRep: 52, multiplier: 1.04, countries: ['por', 'fra', 'eur'] },
  { sponsorName: 'MEO Telecom', sector: 'Telecomunicações', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#0EA5E9', minRep: 1, multiplier: 0.90, countries: ['por'] },

  // ARÁBIA SAUDITA
  { sponsorName: 'Saudi Aramco', sector: 'Energia & Petróleo', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#15803D', minRep: 72, multiplier: 1.46, countries: ['ksa'] },
  { sponsorName: 'Visit Saudi', sector: 'Turismo Oficial', placement: 'Máster & Manga', tierLabel: 'Master', primaryColor: '#7C3AED', minRep: 60, multiplier: 1.26, countries: ['ksa'] },
  { sponsorName: 'STC Telecom', sector: 'Telecomunicações', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#6D28D9', minRep: 1, multiplier: 1.08, countries: ['ksa'] },

  // EUA / MLS & AMÉRICA DO SUL
  { sponsorName: 'Apple TV', sector: 'Tecnologia & Streaming', placement: 'Máster & Mídia', tierLabel: 'Global', primaryColor: '#1E293B', minRep: 68, multiplier: 1.38, countries: ['usa'] },
  { sponsorName: 'Royal Caribbean', sector: 'Turismo & Cruzeiros', placement: 'Máster Camisa', tierLabel: 'Global', primaryColor: '#1D4ED8', minRep: 68, multiplier: 1.34, countries: ['usa'] },
  { sponsorName: 'BMO Bank', sector: 'Banco & Finanças', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#0284C7', minRep: 1, multiplier: 0.98, countries: ['usa'] },
  { sponsorName: 'Banco Macro', sector: 'Banco & Finanças', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#0369A1', minRep: 62, multiplier: 1.18, countries: ['arg', 'uru'] },
  { sponsorName: 'YPF Energia', sector: 'Energia & Combustíveis', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#1E40AF', minRep: 1, multiplier: 0.96, countries: ['arg'] },

  // GLOBAIS GENÉRICOS PARA QUALQUER PAÍS
  { sponsorName: 'Red Bull', sector: 'Bebidas & Esportes', placement: 'Máster & Naming', tierLabel: 'Global', primaryColor: '#DC2626', minRep: 70, multiplier: 1.28 },
  { sponsorName: 'Rakuten', sector: 'Tecnologia & E-commerce', placement: 'Máster Camisa', tierLabel: 'Master', primaryColor: '#BF0000', minRep: 66, multiplier: 1.16 },
  { sponsorName: 'Heineken', sector: 'Bebidas & Eventos', placement: 'Máster & Arena', tierLabel: 'Nacional', primaryColor: '#16A34A', minRep: 54, multiplier: 1.00 },
  { sponsorName: 'Toyota', sector: 'Automotiva', placement: 'Máster Camisa', tierLabel: 'Nacional', primaryColor: '#DC2626', minRep: 52, multiplier: 0.98 },
  { sponsorName: 'DHL Express', sector: 'Logística Global', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#EAB308', minRep: 1, multiplier: 0.86 },
  { sponsorName: 'Puma Energy', sector: 'Energia & Varejo', placement: 'Máster Camisa', tierLabel: 'Regional', primaryColor: '#EF4444', minRep: 1, multiplier: 0.84 },
];

export function generateSponsorOffersForClub(club: Club, _seasonLabel: string): SponsorOfferTemplate[] {
  const div = DIVISIONS.find((d) => d.id === club.divisionId);
  const divTier = div?.tier ?? 3;
  const rep = club.reputation || 65;

  // Escala progressiva realista baseada em divisão + reputação + torcida
  const tierFactor = divTier === 1 ? 1.48 : divTier === 2 ? 0.72 : divTier === 3 ? 0.34 : 0.2;
  const repScale = Math.pow(Math.max(45, rep) / 60, 2.85);
  const fanScale = 0.75 + Math.min(1.45, (club.fanbaseSize || 50) / 85);

  const baseAnnualPot = Math.max(480_000, Math.round(3_600_000 * repScale * tierFactor * fanScale));

  const countryMatches = SPONSOR_CATALOG.filter(
    (s) => s.countries?.includes(club.countryId) && rep >= s.minRep
  );
  const globalMatches = SPONSOR_CATALOG.filter(
    (s) => !s.countries && rep >= s.minRep
  );

  const sortedCountry = [...countryMatches].sort((a, b) => b.multiplier - a.multiplier);
  const sortedGlobal = [...globalMatches].sort((a, b) => b.multiplier - a.multiplier);

  const chosen: CatalogSponsorEntry[] = [];
  const usedNames = new Set<string>();
  const pushUnique = (entry: CatalogSponsorEntry | undefined) => {
    if (!entry || usedNames.has(entry.sponsorName)) return;
    usedNames.add(entry.sponsorName);
    chosen.push(entry);
  };

  if (sortedCountry.length > 0) {
    pushUnique(sortedCountry[0]);
    if (sortedCountry.length > 1) pushUnique(sortedCountry[1]);
    if (sortedCountry.length > 3) pushUnique(sortedCountry[Math.floor(sortedCountry.length / 2)]);
    if (sortedCountry.length > 2) pushUnique(sortedCountry[sortedCountry.length - 1]);
  }
  for (const g of sortedGlobal) {
    if (chosen.length >= 4) break;
    pushUnique(g);
  }
  for (const c of sortedCountry) {
    if (chosen.length >= 4) break;
    pushUnique(c);
  }

  return chosen.slice(0, 4).map((tpl, idx) => {
    const pot = baseAnnualPot * tpl.multiplier;
    const signingShare = idx === 0 ? 0.38 : idx === 1 ? 0.30 : idx === 2 ? 0.25 : 0.44;
    const weeklyShare = idx === 0 ? 0.40 : idx === 1 ? 0.46 : idx === 2 ? 0.42 : 0.35;
    const matchShare = 1 - signingShare - weeklyShare;

    const roundMoney = (val: number) => {
      if (val >= 1_000_000) return Math.round(val / 100_000) * 100_000;
      if (val >= 100_000) return Math.round(val / 10_000) * 10_000;
      return Math.max(5_000, Math.round(val / 2_500) * 2_500);
    };

    const signingBonus = roundMoney(pot * signingShare);
    const weeklyIncome = roundMoney((pot * weeklyShare) / 42);
    const perMatchIncome = roundMoney((pot * matchShare) / 36);
    const titleBonus = roundMoney(pot * (idx === 2 ? 0.55 : 0.35));

    return {
      sponsorName: tpl.sponsorName,
      sector: tpl.sector,
      placement: tpl.placement,
      tierLabel: tpl.tierLabel,
      primaryColor: tpl.primaryColor,
      minRep: tpl.minRep,
      signingBonus,
      weeklyIncome,
      perMatchIncome,
      titleBonus,
    };
  });
}

export function createSponsorshipContract(
  clubId: string,
  offer: SponsorOfferTemplate,
  seasonLabel: string,
  currentDate: string
): SponsorshipContract {
  return {
    id: `spon_${clubId}_${seasonLabel.replace(/\W/g, '')}_${Date.now()}`,
    clubId,
    sponsorName: offer.sponsorName,
    sector: offer.sector,
    tierLabel: offer.tierLabel,
    seasonLabel,
    signingBonus: offer.signingBonus,
    weeklyIncome: offer.weeklyIncome,
    perMatchIncome: offer.perMatchIncome,
    titleBonus: offer.titleBonus,
    primaryColor: offer.primaryColor,
    signedDate: currentDate,
  };
}

export function hasSponsorForSeason(
  seasonState: SeasonState | undefined,
  clubId: string | null,
  seasonLabel: string
): boolean {
  if (!clubId || !seasonState?.activeSponsors) return false;
  const active = seasonState.activeSponsors[clubId];
  return Boolean(active && active.seasonLabel === seasonLabel);
}

// ============================================================================
// 1B. DESPESAS SEMANAIS DO CLUBE (FOLHA + COMISSÃO + ESTÁDIO/CT + EMPRÉSTIMOS)
// ============================================================================

export interface ClubWeeklyExpensesBreakdown {
  squadWages: number;
  staffWages: number;
  stadiumMaintenance: number;
  loanInstallments: number;
  totalExpenses: number;
  sponsorWeeklyIncome: number;
  netWeeklyCashflow: number;
}

export function calculateClubWeeklyExpenses(params: {
  club: Club;
  squadWages: number;
  staff?: StaffMember[];
  loans?: BankLoan[];
  activeSponsor?: SponsorshipContract;
}): ClubWeeklyExpensesBreakdown {
  const { club, squadWages, staff, loans = [], activeSponsor } = params;
  const div = DIVISIONS.find((d) => d.id === club.divisionId);
  const divTier = div?.tier ?? 3;
  const tierMult = divTier === 1 ? 1.0 : divTier === 2 ? 0.55 : divTier === 3 ? 0.3 : 0.18;

  const staffWages =
    staff && staff.length > 0
      ? staff.reduce((acc, m) => acc + Math.round(m.rating * 1_350 * tierMult), 0)
      : Math.round((club.reputation || 65) * 1_650 * tierMult);

  const seatCostPerWeek = divTier === 1 ? 3.2 : divTier === 2 ? 2.1 : divTier === 3 ? 1.35 : 0.9;
  const ctLevel = Math.max(1, Math.round((club.reputation || 60) / 18));
  const stadiumMaintenance = Math.round(
    club.stadiumCapacity * seatCostPerWeek + ctLevel * 7_000 * tierMult
  );

  const loanInstallments = loans
    .filter((l) => l.clubId === club.id && l.status === 'active' && l.remainingAmount > 0)
    .reduce((acc, l) => acc + l.weeklyInstallment, 0);

  const totalExpenses = squadWages + staffWages + stadiumMaintenance + loanInstallments;
  const sponsorWeeklyIncome = activeSponsor?.weeklyIncome || 0;
  const netWeeklyCashflow = sponsorWeeklyIncome - totalExpenses;

  return {
    squadWages,
    staffWages,
    stadiumMaintenance,
    loanInstallments,
    totalExpenses,
    sponsorWeeklyIncome,
    netWeeklyCashflow,
  };
}

// ============================================================================
// 2. BANCO PARA EMPRÉSTIMOS
// ============================================================================

export interface BankLoanOffer {
  planId: string;
  lenderName: string;
  planName: string;
  principal: number;
  interestRate: number;
  weeksTotal: number;
  totalPayable: number;
  weeklyInstallment: number;
  description: string;
}

export function generateBankLoanOffers(club: Club): BankLoanOffer[] {
  const rep = Math.max(45, club.reputation || 65);
  const div = DIVISIONS.find((d) => d.id === club.divisionId);
  const divFactor = div?.tier === 1 ? 1.35 : div?.tier === 2 ? 0.7 : div?.tier === 3 ? 0.35 : 0.2;
  const baseLimit = Math.max(
    600_000,
    Math.round(Math.pow(rep / 60, 2.6) * 4_500_000 * divFactor)
  );

  const roundClean = (v: number) => {
    if (v >= 1_000_000) return Math.round(v / 100_000) * 100_000;
    return Math.max(50_000, Math.round(v / 25_000) * 25_000);
  };

  const plans: {
    planId: string;
    lenderName: string;
    planName: string;
    ratio: number;
    interestRate: number;
    weeksTotal: number;
    description: string;
  }[] = [
    {
      planId: 'quick',
      lenderName: 'Banco Nacional do Futebol',
      planName: 'Crédito Emergencial Curto',
      ratio: 0.35,
      interestRate: 0.08,
      weeksTotal: 12,
      description: 'Juros baixos para equilibrar folha salarial ou renovações imediatas.',
    },
    {
      planId: 'capital',
      lenderName: 'Caixa Esportiva S.A.',
      planName: 'Capital de Giro Temporada',
      ratio: 0.75,
      interestRate: 0.13,
      weeksTotal: 24,
      description: 'Parcelamento equilibrado ao longo de meio ano de competições.',
    },
    {
      planId: 'expansion',
      lenderName: 'Banco Safra Pro',
      planName: 'Linha Reforços & Infraestrutura',
      ratio: 1.25,
      interestRate: 0.18,
      weeksTotal: 36,
      description: 'Alto aporte para contratações de peso ou ampliação do estádio.',
    },
    {
      planId: 'master',
      lenderName: 'CrediArena Consórcios',
      planName: 'Crédito Master Plurianual',
      ratio: 1.85,
      interestRate: 0.24,
      weeksTotal: 52,
      description: 'Limite máximo do clube diluído em 1 ano de parcelas semanais.',
    },
  ];

  return plans.map((pl) => {
    const principal = roundClean(baseLimit * pl.ratio);
    const totalPayable = Math.round(principal * (1 + pl.interestRate));
    const weeklyInstallment = Math.ceil(totalPayable / pl.weeksTotal);
    return {
      planId: pl.planId,
      lenderName: pl.lenderName,
      planName: pl.planName,
      principal,
      interestRate: pl.interestRate,
      weeksTotal: pl.weeksTotal,
      totalPayable,
      weeklyInstallment,
      description: pl.description,
    };
  });
}

export function createBankLoanRecord(
  clubId: string,
  offer: BankLoanOffer,
  startDate: string
): BankLoan {
  return {
    id: `loan_bank_${clubId}_${Date.now()}`,
    clubId,
    lenderName: offer.lenderName,
    planName: offer.planName,
    principal: offer.principal,
    interestRate: offer.interestRate,
    totalPayable: offer.totalPayable,
    remainingAmount: offer.totalPayable,
    weeklyInstallment: offer.weeklyInstallment,
    weeksTotal: offer.weeksTotal,
    weeksPaid: 0,
    startDate,
    status: 'active',
  };
}

// ============================================================================
// 3. TREINAMENTOS DURANTE A SEMANA & MUDANÇA DE POSIÇÃO
// ============================================================================

export function getIsoWeekKey(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '2027-W01';
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getClubTrainingWeekState(
  seasonState: SeasonState | undefined,
  clubId: string,
  currentDate: string,
  staff: StaffMember[] = []
): TrainingWeekState {
  const weekKey = getIsoWeekKey(currentDate);
  const prepRating = staff.find((s) => s.role === 'Preparador Físico')?.rating || 12;
  const maxSessionsPerWeek = prepRating >= 16 ? 3 : 2;
  const existing = seasonState?.trainingByClub?.[clubId];
  if (existing && existing.weekKey === weekKey) {
    return {
      ...existing,
      maxSessionsPerWeek: Math.max(existing.maxSessionsPerWeek, maxSessionsPerWeek),
    };
  }
  return {
    weekKey,
    sessionsUsed: 0,
    maxSessionsPerWeek,
  };
}

export const DEFAULT_WEEKDAY_TRAINING_PLAN: Record<number, TrainingDayPlan> = {
  0: 'folga',        // Domingo
  1: 'fisico',       // Segunda
  2: 'tecnico',      // Terça
  3: 'defesa',       // Quarta
  4: 'finalizacao',  // Quinta
  5: 'tecnico',      // Sexta
  6: 'regenerativo', // Sábado
};

export const TRAINING_DAY_PLAN_LABELS: Record<TrainingDayPlan, string> = {
  folga: 'Folga',
  tecnico: 'Técnico',
  finalizacao: 'Finalização',
  defesa: 'Defesa',
  fisico: 'Físico',
  goleiros: 'Goleiros',
  regenerativo: 'Regenerativo',
};

export function getDayOfWeekUTC(isoDate: string): number {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 1;
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).getUTCDay();
}

export function getClubTrainingSchedule(
  seasonState: SeasonState | undefined,
  clubId: string
): ClubTrainingSchedule {
  const existing = seasonState?.trainingSchedules?.[clubId];
  return {
    weekdayPlan: {
      ...DEFAULT_WEEKDAY_TRAINING_PLAN,
      ...(existing?.weekdayPlan || {}),
    },
    dateOverrides: existing?.dateOverrides ? { ...existing.dateOverrides } : {},
    focusPlayerIds: existing?.focusPlayerIds ? [...existing.focusPlayerIds] : [],
    executedDates: existing?.executedDates ? { ...existing.executedDates } : {},
  };
}

export function resolveTrainingPlanForDate(
  schedule: ClubTrainingSchedule,
  isoDate: string,
  hasMatchOnDate: boolean,
  hadMatchYesterday: boolean
): TrainingDayPlan | 'jogo' {
  if (hasMatchOnDate) return 'jogo';
  const override = schedule.dateOverrides?.[isoDate];
  if (override) return override;
  if (hadMatchYesterday) return 'regenerativo';
  const dow = getDayOfWeekUTC(isoDate);
  return schedule.weekdayPlan[dow] ?? DEFAULT_WEEKDAY_TRAINING_PLAN[dow] ?? 'tecnico';
}

export function applyFolgaRestDay(params: {
  players: Player[];
  youthPlayers?: YouthPlayer[];
  clubId: string;
}): {
  updatedPlayers: Player[];
  updatedYouthPlayers: YouthPlayer[];
  report: string;
} {
  const { players, youthPlayers = [], clubId } = params;
  const updatedPlayers = players.map((p) => {
    if (p.clubId !== clubId) return p;
    const nextFatigue = Math.max(0, (p.accumulatedFatigue ?? 0) - 18);
    const nextFitness = Math.min(100, p.fitness + 10);
    const nextRest =
      nextFatigue < 45 && (p.fatigueRestMatches ?? 0) > 0
        ? Math.max(0, (p.fatigueRestMatches ?? 0) - 1)
        : p.fatigueRestMatches ?? 0;
    return {
      ...p,
      fitness: nextFitness,
      accumulatedFatigue: nextFatigue,
      fatigueRestMatches: nextRest,
      morale: Math.min(100, p.morale + 2),
    };
  });

  const updatedYouthPlayers = youthPlayers.map((yp) => ({
    ...yp,
    development: Math.min(100, yp.development + 2),
  }));

  return {
    updatedPlayers,
    updatedYouthPlayers,
    report: 'Dia de Folga: elenco profissional e base descansaram, recuperando energia e aliviando desgaste.',
  };
}

export function getSessionsNeededForPositionSwitch(
  fromPos: PositionCode,
  toPos: PositionCode,
  playerAge: number
): number {
  if (fromPos === toPos) return 0;
  const sector = (p: PositionCode) => {
    if (p === 'GOL') return 0;
    if (p === 'ZAG' || p === 'LD' || p === 'LE') return 1;
    if (p === 'VOL' || p === 'MC' || p === 'MEI') return 2;
    return 3;
  };
  const s1 = sector(fromPos);
  const s2 = sector(toPos);
  const dist = s1 === 0 || s2 === 0 ? 4 : Math.abs(s1 - s2);
  const base = dist === 0 ? 2 : dist === 1 ? 3 : 4;
  return playerAge >= 31 ? base + 1 : base;
}

function applyTrainingXpToPlayer(
  p: Player,
  xpGain: number,
  attrBoostFocus: TrainingFocus
): { player: Player; leveledUp: boolean } {
  const clamp = (v: number) => Math.max(20, Math.min(99, v));
  const nextAttrs: Player['attributes'] = {
    technical: { ...p.attributes.technical },
    physical: { ...p.attributes.physical },
    mental: { ...p.attributes.mental },
  };

  if (attrBoostFocus === 'tecnico') {
    if (p.primaryPosition !== 'GOL') {
      nextAttrs.technical.passing = clamp(nextAttrs.technical.passing + 1);
      nextAttrs.technical.dribbling = clamp(nextAttrs.technical.dribbling + 1);
    }
    nextAttrs.mental.vision = clamp(nextAttrs.mental.vision + 1);
  } else if (attrBoostFocus === 'finalizacao') {
    if (['ATA', 'PD', 'PE', 'MEI', 'MC'].includes(p.primaryPosition)) {
      nextAttrs.technical.finishing = clamp(nextAttrs.technical.finishing + 1);
      nextAttrs.mental.composure = clamp(nextAttrs.mental.composure + 1);
    } else {
      nextAttrs.technical.passing = clamp(nextAttrs.technical.passing + 1);
    }
  } else if (attrBoostFocus === 'defesa') {
    if (['ZAG', 'LD', 'LE', 'VOL', 'MC'].includes(p.primaryPosition)) {
      nextAttrs.technical.marking = clamp(nextAttrs.technical.marking + 1);
      nextAttrs.mental.positioning = clamp(nextAttrs.mental.positioning + 1);
    } else {
      nextAttrs.mental.workRate = clamp(nextAttrs.mental.workRate + 1);
    }
  } else if (attrBoostFocus === 'fisico') {
    nextAttrs.physical.stamina = clamp(nextAttrs.physical.stamina + 1);
    nextAttrs.physical.strength = clamp(nextAttrs.physical.strength + 1);
    if (p.age <= 27) nextAttrs.physical.pace = clamp(nextAttrs.physical.pace + 1);
  } else if (attrBoostFocus === 'goleiros') {
    if (p.primaryPosition === 'GOL') {
      nextAttrs.technical.goalkeeping = clamp(nextAttrs.technical.goalkeeping + 2);
      nextAttrs.mental.positioning = clamp(nextAttrs.mental.positioning + 1);
    } else {
      nextAttrs.technical.finishing = clamp(nextAttrs.technical.finishing + 1);
    }
  }

  let nextXp = (p.evolutionXp ?? 0) + xpGain;
  let nextOverall = p.overall;
  let leveledUp = false;
  const maxCap = Math.min(97, Math.max(p.potential + (p.age <= 26 ? 1 : 0), p.overall));

  while (nextXp >= 100 && nextOverall < maxCap) {
    nextXp -= 100;
    nextOverall += 1;
    leveledUp = true;
  }
  if (nextOverall >= maxCap && nextXp > 99) {
    nextXp = 99;
  }

  const tier = p.starTier || resolveInitialStarTier(p);
  const nextMarketValue = leveledUp
    ? computeRealisticMarketValueBRL({
        overall: nextOverall,
        potential: p.potential,
        age: p.age,
        primaryPosition: p.primaryPosition,
        starTier: tier,
        clubId: p.clubId,
      })
    : p.marketValue;
  const nextSalary = leveledUp
    ? computeWeeklySalaryBRL(nextMarketValue, nextOverall, tier)
    : p.weeklySalary;

  return {
    leveledUp,
    player: {
      ...p,
      overall: nextOverall,
      attributes: nextAttrs,
      evolutionXp: Math.round(nextXp),
      marketValue: nextMarketValue,
      weeklySalary: nextSalary,
    },
  };
}

export function executeWeeklyTrainingSession(params: {
  players: Player[];
  youthPlayers?: YouthPlayer[];
  clubId: string;
  focus: TrainingFocus;
  focusPlayerIds: string[];
  staff: StaffMember[];
  intensityMultiplier?: number;
}): {
  updatedPlayers: Player[];
  updatedYouthPlayers: YouthPlayer[];
  leveledUpNames: string[];
  youthLeveledUpNames: string[];
  convertedPositions: { playerName: string; from: PositionCode; to: PositionCode }[];
  report: string;
} {
  const {
    players,
    youthPlayers = [],
    clubId,
    focus,
    focusPlayerIds,
    staff,
    intensityMultiplier = 1,
  } = params;
  const focusSet = new Set(focusPlayerIds);
  const auxRating = staff.find((s) => s.role === 'Auxiliar Técnico')?.rating || 12;
  const prepRating = staff.find((s) => s.role === 'Preparador Físico')?.rating || 12;
  const gkCoachRating = staff.find((s) => s.role === 'Preparador de Goleiros')?.rating || 12;
  const youthCoachRating =
    staff.find((s) => s.role === 'Coordenador da Base')?.rating || auxRating;

  const staffMult =
    focus === 'goleiros'
      ? 0.9 + gkCoachRating * 0.025
      : focus === 'fisico' || focus === 'regenerativo'
      ? 0.9 + prepRating * 0.025
      : 0.9 + auxRating * 0.025;

  const youthStaffMult = 0.9 + ((youthCoachRating + auxRating) / 2) * 0.025;

  const leveledUpNames: string[] = [];
  const youthLeveledUpNames: string[] = [];
  const convertedPositions: { playerName: string; from: PositionCode; to: PositionCode }[] = [];

  const updatedPlayers = players.map((p) => {
    if (p.clubId !== clubId) return p;

    // Jogadores lesionados não participam de treinos pesados
    if (p.injuryDaysLeft > 0) {
      if (focus === 'regenerativo') {
        return {
          ...p,
          fitness: Math.min(100, p.fitness + 6),
          accumulatedFatigue: Math.max(0, (p.accumulatedFatigue ?? 0) - 10),
        };
      }
      return p;
    }

    // Treino Regenerativo: foco em recuperação física e redução de cansaço acumulado
    if (focus === 'regenerativo') {
      const nextFatigue = Math.max(0, (p.accumulatedFatigue ?? 0) - Math.round(24 * staffMult));
      const nextFitness = Math.min(100, p.fitness + Math.round(14 * staffMult));
      const nextRest =
        nextFatigue < 55 && (p.fatigueRestMatches ?? 0) > 0
          ? Math.max(0, (p.fatigueRestMatches ?? 0) - 1)
          : p.fatigueRestMatches ?? 0;
      return {
        ...p,
        fitness: nextFitness,
        accumulatedFatigue: nextFatigue,
        fatigueRestMatches: nextRest,
        morale: Math.min(100, p.morale + 2),
      };
    }

    const isFocused = focusSet.has(p.id);
    const ageMult = p.age <= 22 ? 1.35 : p.age <= 28 ? 1.05 : p.age <= 34 ? 0.72 : 0.45;
    const roleMatch =
      focus === 'goleiros'
        ? p.primaryPosition === 'GOL'
          ? 1.5
          : 0.55
        : focus === 'finalizacao'
        ? ['ATA', 'PD', 'PE', 'MEI'].includes(p.primaryPosition)
          ? 1.35
          : 0.85
        : focus === 'defesa'
        ? ['ZAG', 'LD', 'LE', 'VOL'].includes(p.primaryPosition)
          ? 1.35
          : 0.85
        : 1.1;

    const baseXp = (isFocused ? 36 : 16) * ageMult * roleMatch * staffMult * intensityMultiplier;
    const evolved = applyTrainingXpToPlayer(p, baseXp, focus);
    let nextP = evolved.player;
    if (evolved.leveledUp) leveledUpNames.push(nextP.name);

    // Pequeno desgaste por treino intenso (compensado em parte nos dias seguintes)
    const fatigueAdd = focus === 'fisico' ? 5 : 2;
    nextP = {
      ...nextP,
      accumulatedFatigue: Math.min(99, (nextP.accumulatedFatigue ?? 0) + fatigueAdd),
      fitness: Math.max(45, nextP.fitness - (focus === 'fisico' ? 3 : 1)),
    };

    // Avança treino de mudança de posição caso o atleta tenha um plano ativo
    if (nextP.positionTraining) {
      const step = isFocused ? 2 : 1;
      const done = nextP.positionTraining.sessionsDone + step;
      const total = nextP.positionTraining.totalSessions;
      if (done >= total) {
        const oldPos = nextP.primaryPosition;
        const newPos = nextP.positionTraining.targetPosition;
        const nextSecondaries = Array.from(
          new Set([oldPos, ...nextP.secondaryPositions.filter((pos) => pos !== newPos)])
        ).slice(0, 3);
        convertedPositions.push({ playerName: nextP.name, from: oldPos, to: newPos });
        nextP = {
          ...nextP,
          primaryPosition: newPos,
          secondaryPositions: nextSecondaries,
          positionTraining: undefined,
        };
      } else {
        nextP = {
          ...nextP,
          positionTraining: {
            ...nextP.positionTraining,
            sessionsDone: done,
            progress: Math.min(99, Math.round((done / total) * 100)),
          },
        };
      }
    }

    return nextP;
  });

  // Garotos da base treinam integrados junto ao elenco principal
  const updatedYouthPlayers = youthPlayers.map((yp) => {
    const isFocused = focusSet.has(yp.id);
    if (focus === 'regenerativo') {
      return {
        ...yp,
        development: Math.min(100, yp.development + (isFocused ? 5 : 3)),
      };
    }

    const roleMatch =
      focus === 'goleiros'
        ? yp.primaryPosition === 'GOL'
          ? 1.45
          : 0.65
        : focus === 'finalizacao'
        ? ['ATA', 'PD', 'PE', 'MEI'].includes(yp.primaryPosition)
          ? 1.35
          : 0.9
        : focus === 'defesa'
        ? ['ZAG', 'LD', 'LE', 'VOL'].includes(yp.primaryPosition)
          ? 1.35
          : 0.9
        : 1.15;

    const devGain = Math.max(
      2,
      Math.round((isFocused ? 15 : 7) * roleMatch * youthStaffMult * intensityMultiplier)
    );
    let nextDev = yp.development + devGain;
    let nextOverall = yp.overall;
    let leveledUp = false;

    if (nextDev >= 100 && yp.overall < yp.potential) {
      nextOverall = Math.min(yp.potential, yp.overall + 1);
      nextDev = 72;
      leveledUp = true;
    } else {
      nextDev = Math.min(100, nextDev);
    }

    if (leveledUp) {
      const displayName = yp.nickname ? `${yp.name} (${yp.nickname})` : yp.name;
      youthLeveledUpNames.push(displayName);
      leveledUpNames.push(`${displayName} (Base)`);
    }

    const starTier = resolveInitialStarTier({
      id: yp.id,
      name: yp.name,
      age: yp.age,
      overall: nextOverall,
      potential: yp.potential,
    });
    const nextValue = leveledUp
      ? computeRealisticMarketValueBRL({
          overall: nextOverall,
          potential: yp.potential,
          age: yp.age,
          primaryPosition: yp.primaryPosition,
          starTier,
          clubId,
        })
      : yp.estimatedValue;
    const nextSalary = leveledUp
      ? computeWeeklySalaryBRL(nextValue, nextOverall, starTier)
      : yp.weeklySalary;

    return {
      ...yp,
      overall: nextOverall,
      development: nextDev,
      estimatedValue: nextValue,
      weeklySalary: nextSalary,
    };
  });

  const parts: string[] = [];
  const integratedMsg =
    updatedYouthPlayers.length > 0
      ? ` (${updatedYouthPlayers.length} jovens da base integrados ao treino)`
      : '';

  if (focus === 'regenerativo') {
    parts.push(
      `Sessão regenerativa concluída: elenco recuperou energia e reduziu desgaste acumulado${integratedMsg}.`
    );
  } else {
    parts.push(`Treino (${focus}) aplicado em conjunto para profissional e base${integratedMsg}.`);
  }
  if (leveledUpNames.length > 0) {
    parts.push(`Evolução de OVR (+1): ${leveledUpNames.join(', ')}.`);
  }
  if (convertedPositions.length > 0) {
    parts.push(
      `Mudança de posição concluída: ${convertedPositions
        .map((c) => `${c.playerName} (${c.from} → ${c.to})`)
        .join(', ')}.`
    );
  }

  return {
    updatedPlayers,
    updatedYouthPlayers,
    leveledUpNames,
    youthLeveledUpNames,
    convertedPositions,
    report: parts.join(' '),
  };
}

// ============================================================================
// 4. DISPONIBILIDADE (CANSAÇO ACUMULADO / SUSPENSÃO / LESÃO) & APOSENTADORIA
// ============================================================================

export function canonicalCompIdHelper(competitionId: string): string {
  if (!competitionId) return 'other';
  if (competitionId.startsWith('bra_c_')) return 'bra_c';
  if (competitionId === 'bra_d_ko') return 'bra_d';
  if (competitionId.endsWith('_ko')) return competitionId.slice(0, -3);
  return competitionId;
}

export function isPlayerSuspendedForCompetition(
  player: Player,
  competitionId?: string | null
): boolean {
  if (competitionId) {
    const canon = canonicalCompIdHelper(competitionId);
    if ((player.suspendedByComp?.[canon] ?? 0) > 0) return true;
    // Se tiver suspensão antiga sem mapa por competição, respeita suspendedMatches apenas se não houver mapa
    if (!player.suspendedByComp && player.suspendedMatches > 0) return true;
    return false;
  }
  return player.suspendedMatches > 0;
}

export function getPlayerAvailabilityStatus(
  player: Player,
  competitionId?: string | null
): {
  unavailable: boolean;
  reason: 'injured' | 'suspended' | 'fatigued' | null;
  shortTag: string | null;
  description: string | null;
} {
  if (player.injuryDaysLeft > 0) {
    return {
      unavailable: true,
      reason: 'injured',
      shortTag: `LES (${player.injuryDaysLeft}d)`,
      description: `Lesionado — ${player.injuryDaysLeft} dia(s) para retorno`,
    };
  }
  if (isPlayerSuspendedForCompetition(player, competitionId)) {
    const canon = competitionId ? canonicalCompIdHelper(competitionId) : null;
    const count = canon
      ? player.suspendedByComp?.[canon] ?? player.suspendedMatches
      : player.suspendedMatches;
    return {
      unavailable: true,
      reason: 'suspended',
      shortTag: `SUS (${Math.max(1, count)}j)`,
      description: `Suspenso por cartões nesta competição (${Math.max(1, count)} jogo(s))`,
    };
  }
  if ((player.fatigueRestMatches ?? 0) > 0) {
    const games = player.fatigueRestMatches ?? 1;
    return {
      unavailable: true,
      reason: 'fatigued',
      shortTag: `CAN (${games}j)`,
      description: `Fora por cansaço acumulado — precisa descansar ${games} partida(s)`,
    };
  }
  return {
    unavailable: false,
    reason: null,
    shortTag: null,
    description: null,
  };
}

export function evaluateRetirementDecisionForAge(player: Player): Player['retirementIntent'] {
  if (player.age >= 50) return 'aposenta_fim_temporada';
  if (player.age < 35) return 'ativo';

  // Já avaliado positivamente ou mantido pelo técnico neste ano
  if (player.retirementPersuadedYear && player.age < 50) {
    return 'avaliando';
  }

  // Probabilidade determinística por id + idade para o atleta decidir se aposentar entre 35 e 50
  let hash = 0;
  for (let i = 0; i < player.id.length; i++) {
    hash = (hash * 31 + player.id.charCodeAt(i)) >>> 0;
  }
  const roll = ((hash + player.age * 17) % 100) / 100;

  // Chance cresce suavemente de 35 (12%) até 49 (85%); 50 é 100% obrigatório
  const ageOffset = player.age - 35;
  const ovrPenalty = player.overall >= 82 ? -0.1 : player.overall < 70 ? 0.1 : 0;
  const retireChance = Math.min(0.88, Math.max(0.08, 0.12 + ageOffset * 0.052 + ovrPenalty));

  if (roll < retireChance) return 'aposenta_fim_temporada';
  if (player.age >= 35) return 'avaliando';
  return 'ativo';
}

const YOUTH_FIRST_NAMES = ['Lucas', 'Gabriel', 'Matheus', 'Rafael', 'Cauã', 'João', 'Pedro', 'Bernardo', 'Enzo', 'Vitor', 'Igor', 'Caio', 'Bruno', 'Henrique'];
const YOUTH_LAST_NAMES = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Lima', 'Ferreira', 'Mendes', 'Barbosa', 'Cardoso', 'Ribeiro'];

export function createRetirementReplacementPlayer(
  club: Club,
  position: PositionCode,
  seasonYear: number,
  seqIndex: number
): Player {
  const f = YOUTH_FIRST_NAMES[(seqIndex + club.name.length) % YOUTH_FIRST_NAMES.length];
  const l = YOUTH_LAST_NAMES[(seqIndex * 3 + club.shortName.length) % YOUTH_LAST_NAMES.length];
  const age = 17 + (seqIndex % 3);
  const overall = Math.max(58, Math.min(72, Math.round((club.reputation || 65) * 0.84) + (seqIndex % 4)));
  const potential = Math.min(89, overall + 8 + (seqIndex % 7));
  const starTier = resolveInitialStarTier({
    id: `youth_rep_${club.id}_${seasonYear}_${seqIndex}`,
    name: `${f} ${l}`,
    age,
    overall,
    potential,
  });
  const marketValue = computeRealisticMarketValueBRL({
    overall,
    potential,
    age,
    primaryPosition: position,
    starTier,
    clubId: club.id,
  });
  const weeklySalary = computeWeeklySalaryBRL(marketValue, overall, starTier);
  const isGK = position === 'GOL';

  return {
    id: `p_base_${club.id}_${seasonYear}_${seqIndex}_${Math.floor(Math.random() * 10000)}`,
    name: `${f} ${l}`,
    age,
    birthDate: `${seasonYear - age}-04-12`,
    nationality: club.countryId === 'bra' ? 'Brasil' : club.city || 'Local',
    heightCm: isGK ? 189 : 178,
    preferredFoot: seqIndex % 4 === 0 ? 'Esquerdo' : 'Direito',
    primaryPosition: position,
    secondaryPositions: [],
    overall,
    potential,
    clubId: club.id,
    marketValue,
    weeklySalary,
    contractEndYear: seasonYear + 3,
    morale: 78,
    fitness: 100,
    injuryDaysLeft: 0,
    suspendedMatches: 0,
    accumulatedFatigue: 0,
    fatigueRestMatches: 0,
    retirementIntent: 'ativo',
    attributes: {
      technical: {
        passing: isGK ? 54 : overall - 2,
        finishing: ['ATA', 'PD', 'PE', 'MEI'].includes(position) ? overall : Math.max(40, overall - 14),
        dribbling: isGK ? 45 : overall - 3,
        marking: ['ZAG', 'LD', 'LE', 'VOL'].includes(position) ? overall : Math.max(40, overall - 12),
        crossing: ['LD', 'LE', 'PD', 'PE'].includes(position) ? overall - 1 : Math.max(45, overall - 9),
        goalkeeping: isGK ? overall + 2 : 25,
      },
      physical: {
        pace: isGK ? 52 : overall + 3,
        stamina: overall + 2,
        strength: overall - 4,
        agility: overall + 2,
      },
      mental: {
        vision: overall - 3,
        positioning: overall - 2,
        composure: overall - 4,
        workRate: overall + 2,
      },
    },
    personality: {
      leadership: 55,
      professionalism: 74,
      discipline: 72,
      ambition: 80,
      loyalty: 75,
      temperament: 72,
    },
    isGenerated: true,
    squadRole: 'Base',
    starTier,
    evolutionXp: 0,
  };
}

