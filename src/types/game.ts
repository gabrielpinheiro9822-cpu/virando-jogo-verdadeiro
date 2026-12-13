export type PositionCode = 'GOL' | 'ZAG' | 'LD' | 'LE' | 'VOL' | 'MC' | 'MEI' | 'PD' | 'PE' | 'ATA';

export type PositionGroup = 'GOL' | 'DEF' | 'MEI' | 'ATA';

export type CoachingStyle =
  | 'Ofensivo'
  | 'Equilibrado'
  | 'Defensivo'
  | 'Posse de Bola'
  | 'Contra-Ataque'
  | 'Pressão Alta';

export type CoachReputationTier =
  | 'Novato / Promessa'
  | 'Treinador Regional'
  | 'Treinador Licenciado PRO'
  | 'Ex-Jogador Mundial';

export type StaffRole =
  | 'Auxiliar Técnico'
  | 'Preparador Físico'
  | 'Preparador de Goleiros'
  | 'Médico'
  | 'Fisioterapeuta'
  | 'Analista de Desempenho'
  | 'Olheiro'
  | 'Coordenador da Base';

export type CrestShape = 'shield' | 'classic' | 'circle' | 'diamond' | 'banner';
export type CrestPattern =
  | 'solid'
  | 'vertical'
  | 'horizontal'
  | 'diagonal'
  | 'halves'
  | 'cross'
  | 'tricolor_vertical'
  | 'tricolor_horizontal';
export type KitPattern =
  | 'solid'
  | 'vertical'
  | 'hoops'
  | 'sash'
  | 'halves'
  | 'sleeves'
  | 'tricolor_vertical'
  | 'tricolor_horizontal'
  | 'chevron';

export interface CrestDesign {
  shape: CrestShape;
  pattern: CrestPattern;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  customImageUrl?: string;
}

export interface KitDesign {
  pattern: KitPattern;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  customImageUrl?: string;
}

export interface Country {
  id: string;
  name: string;
  code: string;
  confederation: 'CONMEBOL' | 'UEFA' | 'CONCACAF' | 'AFC' | 'CAF' | 'OFC';
  currencySymbol: string;
  playable: boolean;
}

export interface Division {
  id: string;
  countryId: string;
  name: string;
  shortName: string;
  tier: number; // 1 = top flight, higher = lower division
  maxTeams: number;
  promotionSpots: number;
  relegationSpots: number;
  prizeChampion: number;
  formatSummary: string;
}

export interface ClubTitleHistory {
  competition: string;
  count: number;
  years: number[];
  isSimulated: boolean; // strictly separates real history from simulated career titles
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  countryId: string;
  divisionId: string; // 'reserve_pool' when displaced to regional access pool
  groupName?: string; // e.g. 'Grupo A1'..'Grupo A16' in Série D 2026
  stateCode?: string; // e.g. 'SP', 'RJ', 'MG'
  city: string;
  stadiumName: string;
  stadiumCapacity: number;
  fanbaseSize: number; // 1 to 100 scale + numeric count
  fanCount: number;
  budget: number; // in EUR / BRL unified display units (millions/thousands)
  wageBudgetWeekly: number;
  reputation: number; // 1 to 100
  crest: CrestDesign;
  kits: {
    home: KitDesign;
    away: KitDesign;
    third: KitDesign;
  };
  isCustom: boolean;
  rivals: string[]; // clubIds
  realTitles: ClubTitleHistory[];
  simulatedTitles: ClubTitleHistory[];
  boardExpectation: string;
  boardConfidence: number; // 0-100
  ticketPrice: number;
  stadiumSectors?: {
    geral: number;
    arquibancada: number;
    cadeira: number;
    camarote: number;
  };
  ticketPrices?: {
    geral: number;
    arquibancada: number;
    cadeira: number;
    camarote: number;
    useSuggested: boolean;
  };
}

export interface PlayerAttributes {
  technical: {
    passing: number;
    finishing: number;
    dribbling: number;
    marking: number;
    crossing: number;
    goalkeeping: number;
  };
  physical: {
    pace: number;
    stamina: number;
    strength: number;
    agility: number;
  };
  mental: {
    vision: number;
    positioning: number;
    composure: number;
    workRate: number;
  };
}

export interface PlayerPersonality {
  leadership: number;
  professionalism: number;
  discipline: number;
  ambition: number;
  loyalty: number;
  temperament: number;
}

export type PlayerStarTier = 'none' | 'silver' | 'gold' | 'red';

export interface PlayerTransferRequest {
  reason: string;
  date: string;
  urgency: 'alta' | 'media';
}

export interface Player {
  id: string;
  name: string;
  age: number;
  birthDate: string;
  nationality: string;
  heightCm: number;
  preferredFoot: 'Direito' | 'Esquerdo' | 'Ambidestro';
  primaryPosition: PositionCode;
  secondaryPositions: PositionCode[];
  overall: number;
  potential: number;
  clubId: string | null; // null = Free Agent
  marketValue: number;
  weeklySalary: number;
  contractEndYear: number;
  morale: number; // 0-100
  fitness: number; // 0-100
  injuryDaysLeft: number;
  suspendedMatches: number;
  accumulatedFatigue?: number; // 0-100 accumulated match load
  fatigueRestMatches?: number; // >= 1 means player must sit out matches to rest
  yellowCardsByComp?: Record<string, number>; // accumulated yellows per canonical competitionId
  suspendedByComp?: Record<string, number>; // pending suspensions per canonical competitionId
  retirementIntent?: 'ativo' | 'avaliando' | 'aposenta_fim_temporada';
  retirementPersuadedYear?: number;
  transferRequest?: PlayerTransferRequest;
  persuadedUntilDate?: string;
  positionTraining?: {
    targetPosition: PositionCode;
    progress: number; // 0-100
    sessionsDone: number;
    totalSessions: number;
  };
  attributes: PlayerAttributes;
  personality: PlayerPersonality;
  isGenerated: boolean; // true = fictional player created by game; false = real database player
  squadRole: 'Titular' | 'Reserva' | 'Base' | 'Livre';
  shirtNumber?: number;
  starTier?: PlayerStarTier;
  evolutionXp?: number;
}

export interface StaffMember {
  id: string;
  role: StaffRole;
  name: string;
  age: number;
  nationality: string;
  specialty: string;
  rating: number; // 1 to 20
}

export interface CoachJobRecord {
  id: string;
  entityType: 'club' | 'national_team';
  entityId: string;
  entityName: string;
  countryName: string;
  startDate: string;
  endDate: string | null;
  leaveReason: string | null;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  titlesWon: number;
}

export interface CoachProfile {
  id: string;
  name: string;
  nationality: string;
  birthDate: string;
  city: string;
  photoUrl: string;
  style: CoachingStyle;
  reputationTier: CoachReputationTier;
  reputationScore: number; // 1 to 100
  careerStats: {
    matches: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    titles: number;
    signings: number;
    sales: number;
    youthPromoted: number;
  };
  jobHistory: CoachJobRecord[];
  trophies: {
    id: string;
    season: string;
    competition: string;
    clubName: string;
    date: string;
  }[];
}

export interface TacticalSlot {
  playerId: string;
  x: number; // 0 (left) to 100 (right)
  y: number; // 0 (top/attack) to 100 (bottom/GK)
  assignedRole: PositionCode;
}

export interface TacticsConfig {
  name: string;
  mentality: 'Ofensivo' | 'Equilibrado' | 'Defensivo';
  playFocus: 'Misto' | 'Pelas Laterais' | 'Pelo Meio';
  pressing: 'Baixa' | 'Média' | 'Alta';
  marking: 'Zona' | 'Individual';
  defensiveLine: 'Recuada' | 'Equilibrada' | 'Adiantada';
  tempo: 'Lento' | 'Controlado' | 'Rápido';
  captainId: string | null;
  freeKickTakerId: string | null;
  penaltyTakerId: string | null;
  cornerTakerId: string | null;
  starters: TacticalSlot[];
  benchIds: string[];
}

export interface NewsItem {
  id: string;
  date: string;
  category: 'Carreira' | 'Clube' | 'Mercado' | 'Competição' | 'Mundo';
  title: string;
  summary: string;
  read?: boolean;
}

export interface JobOffer {
  id: string;
  clubId: string;
  clubName: string;
  countryName: string;
  divisionName: string;
  weeklySalary: number;
  transferBudget: number;
  objective: string;
  date: string;
}

export type CareerSection =
  | 'overview'
  | 'calendar'
  | 'squad'
  | 'tactics'
  | 'competitions'
  | 'market'
  | 'staff'
  | 'finances'
  | 'profile'
  | 'save';

export type CompetitionKind = 'league' | 'cup' | 'friendly';

export type RefereeFederation = 'CBF' | 'CONMEBOL' | 'UEFA' | 'FIFA';
export type RefereeStyle = 'Equilibrado' | 'Rigoroso' | 'Dialogador' | 'Severo';

export interface Referee {
  id: string;
  name: string;
  nationality: string;
  federation: RefereeFederation;
  strictness: number; // 1 to 10
  style: RefereeStyle;
}

export interface MatchEvent {
  minute: number;
  addedMinute?: number;
  type: 'goal' | 'yellow' | 'red' | 'sub' | 'chance' | 'injury';
  teamSide: 'home' | 'away';
  clubId: string;
  playerName: string;
  assistName?: string;
  description: string;
  isSecondYellow?: boolean;
  suspensionMatches?: number;
}

export interface MatchFixture {
  id: string;
  competitionId: string; // e.g. 'bra_a', 'bra_b', 'copa_brasil', 'libertadores', 'champions', 'mundial', 'friendly'
  competitionName: string;
  competitionKind: CompetitionKind;
  groupName?: string;
  tieId?: string;
  leg?: 1 | 2;
  allowDraw?: boolean;
  round: number;
  roundLabel: string;
  date: string; // YYYY-MM-DD
  homeClubId: string;
  awayClubId: string;
  played: boolean;
  homeGoals?: number;
  awayGoals?: number;
  homePenalties?: number;
  awayPenalties?: number;
  penaltyWinnerClubId?: string;
  wentToExtraTime?: boolean;
  attendance?: number;
  ticketRevenue?: number;
  refereeId?: string;
  refereeName?: string;
  refereeCountry?: string;
  refereeStrictness?: number;
  refereeStyle?: RefereeStyle;
  events?: MatchEvent[];
}

export interface LeagueStandingRow {
  clubId: string;
  divisionId: string;
  groupName?: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  form: ('V' | 'E' | 'D')[];
}

export interface PlayerSeasonStats {
  playerId: string;
  clubId: string;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  matches: number;
}

export interface TransferRecord {
  id: string;
  date: string;
  playerId: string;
  playerName: string;
  fromClubId: string | null;
  fromClubName: string;
  toClubId: string;
  toClubName: string;
  fee: number;
  weeklySalary: number;
  type: 'Compra' | 'Livre' | 'Venda';
}

export interface IncomingTransferOffer {
  id: string;
  date: string;
  playerId: string;
  playerName: string;
  buyerClubId: string;
  buyerClubName: string;
  offerAmount: number;
}

export interface PlayerAuctionBid {
  clubId: string;
  clubName: string;
  amount: number;
  round: number;
}

export interface PlayerAuction {
  id: string;
  playerId: string;
  playerName: string;
  startingBid: number;
  currentBid: number;
  highestBidderClubId: string | null;
  highestBidderClubName: string | null;
  round: number;
  maxRounds: number;
  interestedClubIds: string[];
  bids: PlayerAuctionBid[];
  status: 'active' | 'finished';
}

export interface YouthPlayer {
  id: string;
  name: string;
  nickname?: string;
  age: number;
  nationality: string;
  primaryPosition: PositionCode;
  preferredFoot: 'Direito' | 'Esquerdo' | 'Ambidestro';
  development: number; // 0..100
  potentialStars: number; // 1..5
  overall: number;
  potential: number;
  estimatedValue: number;
  weeklySalary: number;
  characteristics: string;
}

export interface LoanDeal {
  id: string;
  playerId: string;
  playerName: string;
  fromClubId: string;
  toClubId: string;
  fee: number;
  returnDate: string;
}

export interface ManagerSwitchRecord {
  id: string;
  date: string;
  coachName: string;
  fromClubName: string;
  toClubName: string;
  reason: string;
}

export interface CustomAIManager {
  id: string;
  name: string;
  nationality: string;
  clubId: string | null;
  reputation: number;
  titles: number;
}

export interface BankLoan {
  id: string;
  clubId: string;
  lenderName: string;
  planName: string;
  principal: number;
  interestRate: number; // e.g. 0.12 = 12%
  totalPayable: number;
  remainingAmount: number;
  weeklyInstallment: number;
  weeksTotal: number;
  weeksPaid: number;
  startDate: string;
  status: 'active' | 'paid';
}

export interface SponsorshipContract {
  id: string;
  clubId: string;
  sponsorName: string;
  sector: string;
  tierLabel: 'Regional' | 'Nacional' | 'Master' | 'Global';
  seasonLabel: string;
  signingBonus: number;
  weeklyIncome: number;
  perMatchIncome: number;
  titleBonus: number;
  primaryColor: string;
  signedDate: string;
}

export type TrainingFocus =
  | 'tecnico'
  | 'finalizacao'
  | 'defesa'
  | 'fisico'
  | 'goleiros'
  | 'regenerativo';

export type TrainingDayPlan = TrainingFocus | 'folga';

export interface ClubTrainingSchedule {
  /** 0 = Domingo, 1 = Segunda, ..., 6 = Sábado */
  weekdayPlan: Record<number, TrainingDayPlan>;
  /** Ajustes por data específica (YYYY-MM-DD) marcados direto no calendário */
  dateOverrides?: Record<string, TrainingDayPlan>;
  /** Jogadores (elenco + base) com Foco 2x nos treinos automáticos e manuais */
  focusPlayerIds?: string[];
  /** Registro das datas já executadas automaticamente para exibição no calendário */
  executedDates?: Record<string, TrainingDayPlan>;
}

export interface TrainingWeekState {
  weekKey: string;
  sessionsUsed: number;
  maxSessionsPerWeek: number;
  lastFocus?: TrainingFocus;
  lastReport?: string;
}

export interface RetiredPlayerRecord {
  id: string;
  name: string;
  age: number;
  nationality: string;
  lastClubId: string | null;
  lastClubName: string;
  primaryPosition: PositionCode;
  overall: number;
  year: number;
}

export interface SeasonState {
  seasonYear: number;
  americasYear?: number;
  euroYear?: number;
  euroEndYear?: number;
  lastAgedYear?: number;
  lastSeasonChampions?: {
    ucl?: string;
    uel?: string;
    ksa_1?: string;
    libertadores?: string;
    usa_1?: string;
  };
  fixtures: MatchFixture[];
  standings: Record<string, LeagueStandingRow[]>; // keyed by divisionId or cup/continental stage key
  playerStats: Record<string, PlayerSeasonStats>; // keyed by playerId
  competitionPlayerStats?: Record<string, Record<string, PlayerSeasonStats>>; // keyed by canonical competitionId -> playerId
  transfers: TransferRecord[];
  incomingOffers: IncomingTransferOffer[];
  transferListedIds: string[];
  activeAuction?: PlayerAuction | null;
  youthAcademy?: Record<string, YouthPlayer[]>;
  loans?: LoanDeal[];
  bankLoans?: BankLoan[];
  activeSponsors?: Record<string, SponsorshipContract>;
  trainingByClub?: Record<string, TrainingWeekState>;
  trainingSchedules?: Record<string, ClubTrainingSchedule>;
  retiredPlayers?: RetiredPlayerRecord[];
  managerSwitches?: ManagerSwitchRecord[];
  aiManagers?: CustomAIManager[];
  serieCPhase2Generated?: boolean;
  serieCFinalGenerated?: boolean;
  serieDKnockoutRound?: number; // 0 = groups, 1 = 64-avos, 2 = 32-avos, 3 = Oitavas, 4 = Quartas, 5 = Semis + Playoffs, 6 = Final
  copaBrasilStage?: number; // 1..9 real progressive Copa do Brasil phases (126 clubes)
  copaBrasilEntrants?: {
    f1: string[]; // 28 clubes
    f2: string[]; // 74 clubes
    f3: string[]; // 4 clubes
    f5: string[]; // 20 clubes (Série A)
  };
  copaNordesteStage?: number; // 1 = Grupos (A vs B / C vs D), 2 = Quartas (único), 3 = Semis (ida/volta), 4 = Final (ida/volta)
  copaVerdeStage?: number; // 1 = Grupos Norte+CO, 2 = Semis Regionais, 3 = Finais Regionais, 4 = Final Copa Verde
  copaSulSudesteStage?: number; // 1 = Grupos (A vs B), 2 = Semis (ida/volta), 3 = Final (ida/volta)
  preLibertadoresStage?: number; // 1 = 1ª Fase, 2 = 2ª Fase, 3 = 3ª Fase (4 vagas Lib + 4 Sul-Americana), 4 = concluída
  libertadoresStage?: number; // 1 = 8 Grupos, 2 = Oitavas, 3 = Quartas, 4 = Semis, 5 = Final Única
  sulAmericanaStage?: number; // 1 = 8 Grupos, 2 = Oitavas, 3 = Quartas, 4 = Semis, 5 = Final Única
  championsStage?: number; // 1 = League Phase, 2 = Oitavas, 3 = Quartas, 4 = Semis, 5 = Final
  europaLeagueStage?: number; // 1 = 8 Grupos, 2 = Oitavas, 3 = Quartas, 4 = Semis, 5 = Final
  conferenceLeagueStage?: number; // 1 = 8 Grupos, 2 = Oitavas, 3 = Quartas, 4 = Semis, 5 = Final
  recopaStage?: number; // 1 = Final scheduled
  supercopaBrasilStage?: number; // 1 = Final scheduled
  uefaSuperCupStage?: number; // 1 = Final scheduled
  paulistaA1Stage?: number; // 1 = 1ª Fase, 2 = Quartas, 3 = Semis, 4 = Final
  paulistaA2Stage?: number; // 1 = 1ª Fase, 2 = Quartas, 3 = Semis, 4 = Final
  estaduaisStage?: number; // 1 = 1ª Fase, 2 = Semis, 3 = Final
  nationalCupsStage?: Record<string, number>; // cupId -> stage (1..4)
  intercontinentalStage?: number; // 1 = 1ª/2ª Fase, 2 = Challenger Cup, 3 = Final
  mundialStage?: number; // 1 = Groups, 2 = Quartas, 3 = Semis, 4 = Final
  copaBrasilViceClubId?: string | null;
  rejectedBidsByPlayerId?: Record<string, { strikes: number; lockedUntilDate?: string; lastReason?: string }>;
  lastMarketTickDate?: string;
  championRecords?: { competitionId: string; competitionName: string; clubId: string; runnerUpClubId?: string; date: string }[];
  careerChampionHistory?: { competitionId: string; competitionName: string; clubId: string; runnerUpClubId?: string; date: string; year: number }[];
}

export interface HumanCoachSlot {
  id: string;
  coach: CoachProfile;
  staff: StaffMember[];
  currentClubId: string | null;
  tactics: TacticsConfig;
  selectedKit?: 'home' | 'away' | 'third';
}

export interface CareerSave {
  version: number;
  slotId: string;
  saveName: string;
  createdAt: string;
  updatedAt: string;
  season: string; // '2026'
  currentDate: string; // ISO YYYY-MM-DD
  coach: CoachProfile;
  staff: StaffMember[];
  currentClubId: string | null; // null = unemployed
  selectedKit?: 'home' | 'away' | 'third';
  humanCoaches?: HumanCoachSlot[]; // up to 10 human coaches in the same save
  activeCoachIndex?: number;
  multiCoachTurnReadyIds?: string[];
  pendingHumanMatchQueue?: string[];
  clubs: Club[];
  players: Player[];
  tactics: TacticsConfig;
  news: NewsItem[];
  jobOffers: JobOffer[];
  displacedClubNote?: string;
  seasonState?: SeasonState;
}

export interface SaveSlotMetadata {
  slotId: string;
  saveName: string;
  coachName: string;
  clubName: string;
  season: string;
  currentDate: string;
  updatedAt: string;
  isUnemployed: boolean;
}
