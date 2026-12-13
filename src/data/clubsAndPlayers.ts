import {
  Club,
  Player,
  PlayerAttributes,
  PositionCode,
  TacticsConfig,
  TacticalSlot,
} from '../types/game';
import { applyCustomDatabase } from '../utils/customDatabase';
import {
  resolveInitialStarTier,
  syncPlayerEconomyAndStars,
} from '../utils/playerEvolution';
import {
  BRAZIL_SERIE_A_2026,
  BRAZIL_SERIE_B_2026,
  BRAZIL_SERIE_C_2026,
  BRAZIL_SERIE_D_2026,
  RawClubSeed,
} from './brazil2026Clubs';
import { CONMEBOL_2026_CLUBS } from './conmebol2026Clubs';
import { VERIFIED_BRAZIL_2026_PLAYERS } from './brazil2026Players';
import {
  EUROPEAN_2026_CLUBS,
  EUROPEAN_REAL_STARS_2026,
  EXTRA_REAL_TITLES_BY_CLUB,
  SP_EXTRA_CLUBS_2026,
} from './european2026ClubsAndPlayers';
import { WORLD_2027_CLUBS, WORLD_2027_STARS } from './world2027ClubsAndPlayers';
import { LOWER_DIVISIONS_2027_CLUBS } from './lowerDivisions2027Clubs';

interface RawPlayerSeed {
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
  clubId: string | null;
  marketValue: number;
  weeklySalary: number;
  contractEndYear: number;
  shirtNumber?: number;
}

const INTERNATIONAL_CLUBS: RawClubSeed[] = [
  // INGLATERRA
  {
    id: 'mci', name: 'Manchester City', shortName: 'MCI', countryId: 'eng', divisionId: 'eng_1',
    city: 'Manchester', stadiumName: 'Etihad Stadium', stadiumCapacity: 53400, fanbaseSize: 88, fanCount: 45000000,
    budget: 290000000, reputation: 93, colors: ['#6CABDD', '#FFFFFF', '#1C2C5B'], crestShape: 'circle', crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['mun', 'liv'],
    realTitles: [{ competition: 'Premier League', count: 10, years: [1937, 1968, 2012, 2014, 2018, 2019, 2021, 2022, 2023, 2024], isSimulated: false }],
    boardExpectation: 'Conquistar a Premier League e a Liga dos Campeões',
  },
  {
    id: 'ars', name: 'Arsenal FC', shortName: 'ARS', countryId: 'eng', divisionId: 'eng_1',
    city: 'Londres', stadiumName: 'Emirates Stadium', stadiumCapacity: 60704, fanbaseSize: 90, fanCount: 52000000,
    budget: 215000000, reputation: 91, colors: ['#EF0107', '#FFFFFF', '#063672'], crestPattern: 'solid', kitPattern: 'sleeves',
    rivals: ['che', 'mun'],
    realTitles: [{ competition: 'Premier League', count: 13, years: [1998, 2002, 2004], isSimulated: false }],
    boardExpectation: 'Disputar o título inglês até a última rodada',
  },
  {
    id: 'liv', name: 'Liverpool FC', shortName: 'LIV', countryId: 'eng', divisionId: 'eng_1',
    city: 'Liverpool', stadiumName: 'Anfield', stadiumCapacity: 61276, fanbaseSize: 93, fanCount: 65000000,
    budget: 225000000, reputation: 92, colors: ['#C8102E', '#FFFFFF', '#00B2A9'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['mun', 'mci'],
    realTitles: [{ competition: 'Premier League', count: 19, years: [1990, 2020], isSimulated: false }],
    boardExpectation: 'Lutar pelo título nacional e europeu',
  },
  {
    id: 'che', name: 'Chelsea FC', shortName: 'CHE', countryId: 'eng', divisionId: 'eng_1',
    city: 'Londres', stadiumName: 'Stamford Bridge', stadiumCapacity: 40343, fanbaseSize: 89, fanCount: 48000000,
    budget: 210000000, reputation: 88, colors: ['#034694', '#FFFFFF', '#DBA111'], crestShape: 'circle', crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['ars'],
    realTitles: [{ competition: 'Premier League', count: 6, years: [2005, 2006, 2010, 2015, 2017], isSimulated: false }],
    boardExpectation: 'Voltar ao G4 da Premier League',
  },
  {
    id: 'mun', name: 'Manchester United', shortName: 'MUN', countryId: 'eng', divisionId: 'eng_1',
    city: 'Manchester', stadiumName: 'Old Trafford', stadiumCapacity: 74310, fanbaseSize: 95, fanCount: 75000000,
    budget: 145000000, reputation: 88, colors: ['#DA291C', '#111111', '#FBE122'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['liv', 'mci', 'ars'],
    realTitles: [{ competition: 'Premier League', count: 20, years: [2007, 2008, 2009, 2011, 2013], isSimulated: false }],
    boardExpectation: 'Classificação para a Liga dos Campeões',
  },
  {
    id: 'lee', name: 'Leeds United', shortName: 'LEE', countryId: 'eng', divisionId: 'eng_2',
    city: 'Leeds', stadiumName: 'Elland Road', stadiumCapacity: 37608, fanbaseSize: 74, fanCount: 4200000,
    budget: 48000000, reputation: 77, colors: ['#FFFFFF', '#1D428A', '#FFCD00'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['mun'],
    boardExpectation: 'Subir para a Premier League',
  },
  {
    id: 'sun', name: 'Sunderland AFC', shortName: 'SUN', countryId: 'eng', divisionId: 'eng_2',
    city: 'Sunderland', stadiumName: 'Stadium of Light', stadiumCapacity: 49000, fanbaseSize: 71, fanCount: 2800000,
    budget: 30000000, reputation: 74, colors: ['#EB172B', '#FFFFFF', '#111111'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: [],
    boardExpectation: 'Disputar os playoffs de acesso',
  },

  // ESPANHA
  {
    id: 'rma', name: 'Real Madrid CF', shortName: 'RMA', countryId: 'esp', divisionId: 'esp_1',
    city: 'Madri', stadiumName: 'Santiago Bernabéu', stadiumCapacity: 81044, fanbaseSize: 99, fanCount: 140000000,
    budget: 320000000, reputation: 96, colors: ['#FFFFFF', '#FEBE10', '#00529F'], crestShape: 'circle', crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['bar', 'atm'],
    realTitles: [
      { competition: 'La Liga', count: 36, years: [2020, 2022, 2024], isSimulated: false },
      { competition: 'UEFA Champions League', count: 15, years: [2014, 2016, 2017, 2018, 2022, 2024], isSimulated: false },
    ],
    boardExpectation: 'Vencer La Liga e a Champions League',
  },
  {
    id: 'bar', name: 'FC Barcelona', shortName: 'BAR', countryId: 'esp', divisionId: 'esp_1',
    city: 'Barcelona', stadiumName: 'Spotify Camp Nou', stadiumCapacity: 99354, fanbaseSize: 98, fanCount: 130000000,
    budget: 75000000, reputation: 94, colors: ['#004D98', '#A50044', '#EDBB00'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: ['rma', 'atm'],
    realTitles: [
      { competition: 'La Liga', count: 27, years: [2018, 2019, 2023], isSimulated: false },
      { competition: 'UEFA Champions League', count: 5, years: [1992, 2006, 2009, 2011, 2015], isSimulated: false },
    ],
    boardExpectation: 'Conquistar La Liga e equilibrar o fair play financeiro',
  },
  {
    id: 'atm', name: 'Atlético de Madrid', shortName: 'ATM', countryId: 'esp', divisionId: 'esp_1',
    city: 'Madri', stadiumName: 'Riyadh Air Metropolitano', stadiumCapacity: 70460, fanbaseSize: 86, fanCount: 25000000,
    budget: 115000000, reputation: 88, colors: ['#CB3524', '#FFFFFF', '#272E61'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: ['rma', 'bar'],
    realTitles: [{ competition: 'La Liga', count: 11, years: [2014, 2021], isSimulated: false }],
    boardExpectation: 'Top 3 de La Liga e quartas da Champions',
  },
  {
    id: 'dep', name: 'Deportivo La Coruña', shortName: 'DEP', countryId: 'esp', divisionId: 'esp_2',
    city: 'A Coruña', stadiumName: 'Riazor', stadiumCapacity: 32660, fanbaseSize: 70, fanCount: 2100000,
    budget: 16000000, reputation: 73, colors: ['#00529F', '#FFFFFF', '#111111'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: [],
    realTitles: [{ competition: 'La Liga', count: 1, years: [2000], isSimulated: false }],
    boardExpectation: 'Retornar à elite espanhola',
  },
  {
    id: 'zar', name: 'Real Zaragoza', shortName: 'ZAR', countryId: 'esp', divisionId: 'esp_2',
    city: 'Zaragoza', stadiumName: 'La Romareda', stadiumCapacity: 33608, fanbaseSize: 68, fanCount: 1700000,
    budget: 15000000, reputation: 72, colors: ['#FFFFFF', '#00529F', '#D4AF37'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: [],
    boardExpectation: 'Brigar pelos playoffs de acesso',
  },

  // ITÁLIA
  {
    id: 'int_ita', name: 'Inter de Milão', shortName: 'INT', countryId: 'ita', divisionId: 'ita_1',
    city: 'Milão', stadiumName: 'San Siro', stadiumCapacity: 75817, fanbaseSize: 90, fanCount: 44000000,
    budget: 115000000, reputation: 91, colors: ['#010E80', '#111111', '#D4AF37'], crestShape: 'circle', crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: ['mil', 'juv_ita'],
    realTitles: [{ competition: 'Serie A', count: 20, years: [2021, 2024], isSimulated: false }],
    boardExpectation: 'Defender o Scudetto e avançar na Champions',
  },
  {
    id: 'mil', name: 'AC Milan', shortName: 'MIL', countryId: 'ita', divisionId: 'ita_1',
    city: 'Milão', stadiumName: 'San Siro', stadiumCapacity: 75817, fanbaseSize: 91, fanCount: 50000000,
    budget: 110000000, reputation: 88, colors: ['#FB090B', '#111111', '#FFFFFF'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: ['int_ita', 'juv_ita'],
    realTitles: [{ competition: 'Serie A', count: 19, years: [2011, 2022], isSimulated: false }],
    boardExpectation: 'Terminar no Top 4 da Serie A',
  },
  {
    id: 'juv_ita', name: 'Juventus FC', shortName: 'JUV', countryId: 'ita', divisionId: 'ita_1',
    city: 'Turim', stadiumName: 'Allianz Stadium', stadiumCapacity: 41507, fanbaseSize: 92, fanCount: 58000000,
    budget: 120000000, reputation: 89, colors: ['#111111', '#FFFFFF', '#D4AF37'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: ['int_ita', 'mil'],
    realTitles: [{ competition: 'Serie A', count: 36, years: [2018, 2019, 2020], isSimulated: false }],
    boardExpectation: 'Voltar a conquistar o título italiano',
  },
  {
    id: 'pal_ita', name: 'Palermo FC', shortName: 'PAL', countryId: 'ita', divisionId: 'ita_2',
    city: 'Palermo', stadiumName: 'Renzo Barbera', stadiumCapacity: 36365, fanbaseSize: 67, fanCount: 1600000,
    budget: 24000000, reputation: 73, colors: ['#F472B6', '#111111', '#FFFFFF'], crestPattern: 'halves', kitPattern: 'solid',
    rivals: [],
    boardExpectation: 'Conquistar o acesso à Serie A',
  },

  // ALEMANHA
  {
    id: 'bay', name: 'Bayern de Munique', shortName: 'FCB', countryId: 'ger', divisionId: 'ger_1',
    city: 'Munique', stadiumName: 'Allianz Arena', stadiumCapacity: 75024, fanbaseSize: 95, fanCount: 82000000,
    budget: 250000000, reputation: 94, colors: ['#DC052D', '#FFFFFF', '#0066B2'], crestShape: 'diamond', crestPattern: 'diagonal', kitPattern: 'solid',
    rivals: ['bvb', 'lev'],
    realTitles: [{ competition: 'Bundesliga', count: 33, years: [2021, 2022, 2023], isSimulated: false }],
    boardExpectation: 'Vencer a Bundesliga e disputar a final da Champions',
  },
  {
    id: 'lev', name: 'Bayer Leverkusen', shortName: 'B04', countryId: 'ger', divisionId: 'ger_1',
    city: 'Leverkusen', stadiumName: 'BayArena', stadiumCapacity: 30210, fanbaseSize: 79, fanCount: 6500000,
    budget: 125000000, reputation: 88, colors: ['#E32221', '#111111', '#FFFFFF'], crestPattern: 'diagonal', kitPattern: 'sash',
    rivals: ['bay'],
    realTitles: [{ competition: 'Bundesliga', count: 1, years: [2024], isSimulated: false }],
    boardExpectation: 'Manter-se na disputa pelo título',
  },
  {
    id: 'bvb', name: 'Borussia Dortmund', shortName: 'BVB', countryId: 'ger', divisionId: 'ger_1',
    city: 'Dortmund', stadiumName: 'Signal Iduna Park', stadiumCapacity: 81365, fanbaseSize: 90, fanCount: 38000000,
    budget: 118000000, reputation: 87, colors: ['#FDE100', '#111111', '#FFFFFF'], crestShape: 'circle', crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['bay', 's04'],
    realTitles: [{ competition: 'Bundesliga', count: 8, years: [2011, 2012], isSimulated: false }],
    boardExpectation: 'Vaga na Liga dos Campeões',
  },
  {
    id: 's04', name: 'Schalke 04', shortName: 'S04', countryId: 'ger', divisionId: 'ger_2',
    city: 'Gelsenkirchen', stadiumName: 'Veltins-Arena', stadiumCapacity: 62271, fanbaseSize: 80, fanCount: 7200000,
    budget: 14000000, reputation: 75, colors: ['#004D9D', '#FFFFFF', '#111111'], crestShape: 'circle', crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['bvb'],
    boardExpectation: 'Voltar à elite alemã com orçamento controlado',
  },

  // FRANÇA
  {
    id: 'psg', name: 'Paris Saint-Germain', shortName: 'PSG', countryId: 'fra', divisionId: 'fra_1',
    city: 'Paris', stadiumName: 'Parc des Princes', stadiumCapacity: 47929, fanbaseSize: 93, fanCount: 70000000,
    budget: 280000000, reputation: 92, colors: ['#004170', '#DA291C', '#FFFFFF'], crestShape: 'circle', crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: ['om'],
    realTitles: [{ competition: 'Ligue 1', count: 12, years: [2022, 2023, 2024], isSimulated: false }],
    boardExpectation: 'Ganhar a Ligue 1 e alcançar as fases finais da Champions',
  },
  {
    id: 'om', name: 'Olympique de Marseille', shortName: 'OM', countryId: 'fra', divisionId: 'fra_1',
    city: 'Marselha', stadiumName: 'Stade Vélodrome', stadiumCapacity: 67394, fanbaseSize: 84, fanCount: 15000000,
    budget: 60000000, reputation: 82, colors: ['#FFFFFF', '#009FE3', '#D4AF37'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['psg'],
    realTitles: [{ competition: 'UEFA Champions League', count: 1, years: [1993], isSimulated: false }],
    boardExpectation: 'Classificação para a Liga dos Campeões',
  },
  {
    id: 'pfc', name: 'Paris FC', shortName: 'PFC', countryId: 'fra', divisionId: 'fra_2',
    city: 'Paris', stadiumName: 'Stade Charléty', stadiumCapacity: 19151, fanbaseSize: 58, fanCount: 650000,
    budget: 38000000, reputation: 73, colors: ['#1E3A8A', '#FFFFFF', '#0EA5E9'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['psg'],
    boardExpectation: 'Subir para a Ligue 1',
  },

  // PORTUGAL
  {
    id: 'ben', name: 'SL Benfica', shortName: 'SLB', countryId: 'por', divisionId: 'por_1',
    city: 'Lisboa', stadiumName: 'Estádio da Luz', stadiumCapacity: 64642, fanbaseSize: 90, fanCount: 14000000,
    budget: 68000000, reputation: 86, colors: ['#E30613', '#FFFFFF', '#D4AF37'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: ['scp', 'fcp'],
    realTitles: [{ competition: 'Liga Portugal', count: 38, years: [2019, 2023], isSimulated: false }],
    boardExpectation: 'Conquistar o campeonato português',
  },
  {
    id: 'scp', name: 'Sporting CP', shortName: 'SCP', countryId: 'por', divisionId: 'por_1',
    city: 'Lisboa', stadiumName: 'Estádio José Alvalade', stadiumCapacity: 50095, fanbaseSize: 86, fanCount: 8500000,
    budget: 62000000, reputation: 86, colors: ['#008057', '#FFFFFF', '#111111'], crestPattern: 'horizontal', kitPattern: 'hoops',
    rivals: ['ben', 'fcp'],
    realTitles: [{ competition: 'Liga Portugal', count: 20, years: [2021, 2024], isSimulated: false }],
    boardExpectation: 'Lutar pelo bicampeonato nacional',
  },
  {
    id: 'fcp', name: 'FC Porto', shortName: 'FCP', countryId: 'por', divisionId: 'por_1',
    city: 'Porto', stadiumName: 'Estádio do Dragão', stadiumCapacity: 50033, fanbaseSize: 87, fanCount: 9000000,
    budget: 52000000, reputation: 85, colors: ['#003893', '#FFFFFF', '#D4AF37'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: ['ben', 'scp'],
    realTitles: [{ competition: 'Liga Portugal', count: 30, years: [2020, 2022], isSimulated: false }],
    boardExpectation: 'Disputar o título nacional',
  },
  {
    id: 'mar_por', name: 'CS Marítimo', shortName: 'CSM', countryId: 'por', divisionId: 'por_2',
    city: 'Funchal', stadiumName: 'Estádio do Marítimo', stadiumCapacity: 10600, fanbaseSize: 60, fanCount: 550000,
    budget: 8000000, reputation: 70, colors: ['#15803D', '#DC2626', '#FFFFFF'], crestPattern: 'vertical', kitPattern: 'vertical',
    rivals: [],
    boardExpectation: 'Subir à primeira divisão',
  },

  // ARGENTINA
  {
    id: 'riv', name: 'River Plate', shortName: 'RIV', countryId: 'arg', divisionId: 'arg_1',
    city: 'Buenos Aires', stadiumName: 'Mâs Monumental', stadiumCapacity: 84567, fanbaseSize: 94, fanCount: 19000000,
    budget: 58000000, reputation: 85, colors: ['#FFFFFF', '#D91E2A', '#111111'], crestPattern: 'diagonal', kitPattern: 'sash',
    rivals: ['boc'],
    realTitles: [
      { competition: 'Liga Profesional', count: 38, years: [2021, 2023], isSimulated: false },
      { competition: 'Copa Libertadores', count: 4, years: [1986, 1996, 2015, 2018], isSimulated: false },
    ],
    boardExpectation: 'Vencer o campeonato argentino e brigar pela Libertadores',
  },
  {
    id: 'boc', name: 'Boca Juniors', shortName: 'BOC', countryId: 'arg', divisionId: 'arg_1',
    city: 'Buenos Aires', stadiumName: 'La Bombonera', stadiumCapacity: 54000, fanbaseSize: 95, fanCount: 21000000,
    budget: 48000000, reputation: 84, colors: ['#003DA5', '#F3B229', '#FFFFFF'], crestPattern: 'horizontal', kitPattern: 'hoops',
    rivals: ['riv'],
    realTitles: [
      { competition: 'Liga Profesional', count: 35, years: [2020, 2022], isSimulated: false },
      { competition: 'Copa Libertadores', count: 6, years: [1977, 1978, 2000, 2001, 2003, 2007], isSimulated: false },
    ],
    boardExpectation: 'Disputar a Libertadores e conquistar títulos',
  },
  {
    id: 'fer_arg', name: 'Ferro Carril Oeste', shortName: 'FCO', countryId: 'arg', divisionId: 'arg_2',
    city: 'Buenos Aires', stadiumName: 'Arquitecto Ricardo Etcheverri', stadiumCapacity: 24442, fanbaseSize: 58, fanCount: 420000,
    budget: 5500000, reputation: 68, colors: ['#15803D', '#FFFFFF', '#111111'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: [],
    boardExpectation: 'Lutar pelo acesso à Liga Profesional',
  },

  // GLOBAL CLUBS (EXTENSIBLE ARCHITECTURE FOR MESSI & CR7)
  {
    id: 'mia', name: 'Inter Miami CF', shortName: 'MIA', countryId: 'usa', divisionId: 'usa_1',
    city: 'Fort Lauderdale', stadiumName: 'Chase Stadium', stadiumCapacity: 21550, fanbaseSize: 82, fanCount: 16000000,
    budget: 72000000, reputation: 80, colors: ['#F472B6', '#111111', '#FFFFFF'], crestShape: 'circle', crestPattern: 'solid', kitPattern: 'solid',
    rivals: [],
    boardExpectation: 'Competir pelo título da MLS',
  },
  {
    id: 'aln', name: 'Al-Nassr FC', shortName: 'NAS', countryId: 'ksa', divisionId: 'ksa_1',
    city: 'Riad', stadiumName: 'Al-Awwal Park', stadiumCapacity: 25000, fanbaseSize: 85, fanCount: 22000000,
    budget: 260000000, reputation: 82, colors: ['#FACC15', '#1D4ED8', '#FFFFFF'], crestPattern: 'solid', kitPattern: 'solid',
    rivals: [],
    boardExpectation: 'Vencer a Saudi Pro League',
  },
];

const RAW_CLUBS: RawClubSeed[] = [
  ...BRAZIL_SERIE_A_2026,
  ...BRAZIL_SERIE_B_2026,
  ...BRAZIL_SERIE_C_2026,
  ...BRAZIL_SERIE_D_2026,
  ...SP_EXTRA_CLUBS_2026,
  ...INTERNATIONAL_CLUBS,
  ...EUROPEAN_2026_CLUBS,
  ...CONMEBOL_2026_CLUBS,
  ...WORLD_2027_CLUBS,
  ...LOWER_DIVISIONS_2027_CLUBS,
];

const WORLD_2027_STAR_SEEDS: RawPlayerSeed[] = WORLD_2027_STARS.map((ws) => {
  const birthYear = Number(ws.birthDate.slice(0, 4)) || 1998;
  const age = Math.max(17, 2027 - birthYear);
  const marketValue = Math.round((Math.pow(ws.ovr / 50, 4.6) * 420000) / 100000) * 100000;
  const weeklySalary = Math.max(15000, Math.round((marketValue * 0.0085) / 1000) * 1000);
  return {
    id: ws.id,
    name: ws.name,
    age,
    birthDate: ws.birthDate,
    nationality: ws.nationality,
    heightCm: ws.pos === 'GOL' || ws.pos === 'ZAG' ? 186 : 176,
    preferredFoot: 'Direito',
    primaryPosition: ws.pos,
    secondaryPositions: ws.pos === 'MC' ? ['VOL', 'MEI'] : ws.pos === 'PE' ? ['PD'] : [],
    overall: ws.ovr,
    potential: Math.min(92, age <= 24 ? ws.ovr + 4 : ws.ovr + 1),
    clubId: ws.clubId,
    marketValue,
    weeklySalary,
    contractEndYear: 2029,
    shirtNumber: ws.shirtNumber,
  };
});

const REAL_INTERNATIONAL_STARS: RawPlayerSeed[] = [
  ...EUROPEAN_REAL_STARS_2026,
  ...WORLD_2027_STAR_SEEDS,
  { id: 'p_messi', name: 'Lionel Messi', age: 40, birthDate: '1987-06-24', nationality: 'Argentina', heightCm: 170, preferredFoot: 'Esquerdo', primaryPosition: 'MEI', secondaryPositions: ['PD', 'ATA'], overall: 87, potential: 87, clubId: 'mia', marketValue: 18000000, weeklySalary: 520000, contractEndYear: 2028, shirtNumber: 10 },
  { id: 'p_cr7', name: 'Cristiano Ronaldo', age: 42, birthDate: '1985-02-05', nationality: 'Portugal', heightCm: 187, preferredFoot: 'Ambidestro', primaryPosition: 'ATA', secondaryPositions: ['PE'], overall: 86, potential: 86, clubId: 'aln', marketValue: 14000000, weeklySalary: 680000, contractEndYear: 2028, shirtNumber: 7 },

  // Real Madrid
  { id: 'p_mbappe', name: 'Kylian Mbappé', age: 27, birthDate: '1998-12-20', nationality: 'França', heightCm: 178, preferredFoot: 'Direito', primaryPosition: 'ATA', secondaryPositions: ['PE', 'PD'], overall: 92, potential: 94, clubId: 'rma', marketValue: 180000000, weeklySalary: 600000, contractEndYear: 2029, shirtNumber: 10 },
  { id: 'p_vini', name: 'Vinícius Júnior', age: 26, birthDate: '2000-07-12', nationality: 'Brasil', heightCm: 176, preferredFoot: 'Direito', primaryPosition: 'PE', secondaryPositions: ['ATA', 'MEI'], overall: 92, potential: 94, clubId: 'rma', marketValue: 185000000, weeklySalary: 520000, contractEndYear: 2028, shirtNumber: 7 },
  { id: 'p_bellingham', name: 'Jude Bellingham', age: 23, birthDate: '2003-06-29', nationality: 'Inglaterra', heightCm: 186, preferredFoot: 'Direito', primaryPosition: 'MEI', secondaryPositions: ['MC', 'ATA'], overall: 91, potential: 94, clubId: 'rma', marketValue: 180000000, weeklySalary: 440000, contractEndYear: 2029, shirtNumber: 5 },
  { id: 'p_rodrygo', name: 'Rodrygo', age: 25, birthDate: '2001-01-09', nationality: 'Brasil', heightCm: 174, preferredFoot: 'Direito', primaryPosition: 'PD', secondaryPositions: ['PE', 'ATA'], overall: 87, potential: 90, clubId: 'rma', marketValue: 105000000, weeklySalary: 320000, contractEndYear: 2028, shirtNumber: 11 },
  { id: 'p_valverde', name: 'Federico Valverde', age: 28, birthDate: '1998-07-22', nationality: 'Uruguai', heightCm: 182, preferredFoot: 'Direito', primaryPosition: 'MC', secondaryPositions: ['VOL', 'LD'], overall: 89, potential: 90, clubId: 'rma', marketValue: 120000000, weeklySalary: 350000, contractEndYear: 2029, shirtNumber: 8 },
  { id: 'p_courtois', name: 'Thibaut Courtois', age: 34, birthDate: '1992-05-11', nationality: 'Bélgica', heightCm: 200, preferredFoot: 'Esquerdo', primaryPosition: 'GOL', secondaryPositions: [], overall: 89, potential: 89, clubId: 'rma', marketValue: 28000000, weeklySalary: 310000, contractEndYear: 2027, shirtNumber: 1 },
  { id: 'p_endrick', name: 'Endrick', age: 20, birthDate: '2006-07-21', nationality: 'Brasil', heightCm: 173, preferredFoot: 'Esquerdo', primaryPosition: 'ATA', secondaryPositions: ['PD'], overall: 81, potential: 91, clubId: 'rma', marketValue: 65000000, weeklySalary: 140000, contractEndYear: 2030, shirtNumber: 9 },

  // FC Barcelona
  { id: 'p_yamal', name: 'Lamine Yamal', age: 19, birthDate: '2007-07-13', nationality: 'Espanha', heightCm: 180, preferredFoot: 'Esquerdo', primaryPosition: 'PD', secondaryPositions: ['MEI'], overall: 89, potential: 95, clubId: 'bar', marketValue: 175000000, weeklySalary: 260000, contractEndYear: 2030, shirtNumber: 10 },
  { id: 'p_pedri', name: 'Pedri', age: 24, birthDate: '2002-11-25', nationality: 'Espanha', heightCm: 174, preferredFoot: 'Direito', primaryPosition: 'MC', secondaryPositions: ['MEI'], overall: 88, potential: 91, clubId: 'bar', marketValue: 110000000, weeklySalary: 280000, contractEndYear: 2029, shirtNumber: 8 },
  { id: 'p_raphinha', name: 'Raphinha', age: 29, birthDate: '1996-12-14', nationality: 'Brasil', heightCm: 176, preferredFoot: 'Esquerdo', primaryPosition: 'PE', secondaryPositions: ['PD', 'MEI'], overall: 88, potential: 88, clubId: 'bar', marketValue: 85000000, weeklySalary: 290000, contractEndYear: 2028, shirtNumber: 11 },
  { id: 'p_gavi', name: 'Gavi', age: 22, birthDate: '2004-08-05', nationality: 'Espanha', heightCm: 173, preferredFoot: 'Direito', primaryPosition: 'MC', secondaryPositions: ['VOL'], overall: 84, potential: 90, clubId: 'bar', marketValue: 80000000, weeklySalary: 210000, contractEndYear: 2029, shirtNumber: 6 },
  { id: 'p_cubarsi', name: 'Pau Cubarsí', age: 19, birthDate: '2007-01-22', nationality: 'Espanha', heightCm: 184, preferredFoot: 'Direito', primaryPosition: 'ZAG', secondaryPositions: [], overall: 83, potential: 91, clubId: 'bar', marketValue: 75000000, weeklySalary: 140000, contractEndYear: 2029, shirtNumber: 5 },

  // Manchester City
  { id: 'p_haaland', name: 'Erling Haaland', age: 26, birthDate: '2000-07-21', nationality: 'Noruega', heightCm: 195, preferredFoot: 'Esquerdo', primaryPosition: 'ATA', secondaryPositions: [], overall: 92, potential: 94, clubId: 'mci', marketValue: 190000000, weeklySalary: 550000, contractEndYear: 2030, shirtNumber: 9 },
  { id: 'p_rodri', name: 'Rodri', age: 30, birthDate: '1996-06-22', nationality: 'Espanha', heightCm: 191, preferredFoot: 'Direito', primaryPosition: 'VOL', secondaryPositions: ['MC'], overall: 91, potential: 91, clubId: 'mci', marketValue: 120000000, weeklySalary: 420000, contractEndYear: 2028, shirtNumber: 16 },
  { id: 'p_foden', name: 'Phil Foden', age: 26, birthDate: '2000-05-28', nationality: 'Inglaterra', heightCm: 171, preferredFoot: 'Esquerdo', primaryPosition: 'MEI', secondaryPositions: ['PD', 'PE'], overall: 88, potential: 90, clubId: 'mci', marketValue: 125000000, weeklySalary: 330000, contractEndYear: 2029, shirtNumber: 47 },
  { id: 'p_ruben_dias', name: 'Rúben Dias', age: 29, birthDate: '1997-05-14', nationality: 'Portugal', heightCm: 187, preferredFoot: 'Direito', primaryPosition: 'ZAG', secondaryPositions: [], overall: 88, potential: 88, clubId: 'mci', marketValue: 78000000, weeklySalary: 290000, contractEndYear: 2028, shirtNumber: 3 },

  // Arsenal
  { id: 'p_saka', name: 'Bukayo Saka', age: 25, birthDate: '2001-09-05', nationality: 'Inglaterra', heightCm: 178, preferredFoot: 'Esquerdo', primaryPosition: 'PD', secondaryPositions: ['PE'], overall: 89, potential: 91, clubId: 'ars', marketValue: 145000000, weeklySalary: 350000, contractEndYear: 2028, shirtNumber: 7 },
  { id: 'p_gyokeres', name: 'Viktor Gyökeres', age: 28, birthDate: '1998-06-04', nationality: 'Suécia', heightCm: 187, preferredFoot: 'Direito', primaryPosition: 'ATA', secondaryPositions: [], overall: 87, potential: 88, clubId: 'ars', marketValue: 85000000, weeklySalary: 270000, contractEndYear: 2029, shirtNumber: 14 },
  { id: 'p_odegaard', name: 'Martin Ødegaard', age: 27, birthDate: '1998-12-17', nationality: 'Noruega', heightCm: 178, preferredFoot: 'Esquerdo', primaryPosition: 'MEI', secondaryPositions: ['MC'], overall: 88, potential: 89, clubId: 'ars', marketValue: 105000000, weeklySalary: 320000, contractEndYear: 2028, shirtNumber: 8 },
  { id: 'p_rice', name: 'Declan Rice', age: 27, birthDate: '1999-01-14', nationality: 'Inglaterra', heightCm: 188, preferredFoot: 'Direito', primaryPosition: 'VOL', secondaryPositions: ['MC'], overall: 88, potential: 89, clubId: 'ars', marketValue: 115000000, weeklySalary: 310000, contractEndYear: 2029, shirtNumber: 41 },
  { id: 'p_saliba', name: 'William Saliba', age: 25, birthDate: '2001-03-24', nationality: 'França', heightCm: 192, preferredFoot: 'Direito', primaryPosition: 'ZAG', secondaryPositions: [], overall: 88, potential: 91, clubId: 'ars', marketValue: 95000000, weeklySalary: 260000, contractEndYear: 2028, shirtNumber: 2 },

  // Liverpool
  { id: 'p_salah', name: 'Mohamed Salah', age: 34, birthDate: '1992-06-15', nationality: 'Egito', heightCm: 175, preferredFoot: 'Esquerdo', primaryPosition: 'PD', secondaryPositions: ['ATA'], overall: 89, potential: 89, clubId: 'liv', marketValue: 55000000, weeklySalary: 410000, contractEndYear: 2027, shirtNumber: 11 },
  { id: 'p_wirtz', name: 'Florian Wirtz', age: 23, birthDate: '2003-05-03', nationality: 'Alemanha', heightCm: 177, preferredFoot: 'Direito', primaryPosition: 'MEI', secondaryPositions: ['PE'], overall: 88, potential: 93, clubId: 'liv', marketValue: 135000000, weeklySalary: 300000, contractEndYear: 2030, shirtNumber: 7 },
  { id: 'p_vandijk', name: 'Virgil van Dijk', age: 35, birthDate: '1991-07-08', nationality: 'Holanda', heightCm: 195, preferredFoot: 'Direito', primaryPosition: 'ZAG', secondaryPositions: [], overall: 88, potential: 88, clubId: 'liv', marketValue: 26000000, weeklySalary: 340000, contractEndYear: 2027, shirtNumber: 4 },
  { id: 'p_macallister', name: 'Alexis Mac Allister', age: 27, birthDate: '1998-12-24', nationality: 'Argentina', heightCm: 176, preferredFoot: 'Direito', primaryPosition: 'MC', secondaryPositions: ['VOL', 'MEI'], overall: 87, potential: 88, clubId: 'liv', marketValue: 85000000, weeklySalary: 240000, contractEndYear: 2028, shirtNumber: 10 },

  // Chelsea & Manchester United & Atlético de Madrid
  { id: 'p_palmer', name: 'Cole Palmer', age: 24, birthDate: '2002-05-06', nationality: 'Inglaterra', heightCm: 185, preferredFoot: 'Esquerdo', primaryPosition: 'MEI', secondaryPositions: ['PD'], overall: 88, potential: 91, clubId: 'che', marketValue: 125000000, weeklySalary: 270000, contractEndYear: 2031, shirtNumber: 10 },
  { id: 'p_estevao_che', name: 'Estêvão', age: 19, birthDate: '2007-04-24', nationality: 'Brasil', heightCm: 176, preferredFoot: 'Esquerdo', primaryPosition: 'PD', secondaryPositions: ['MEI'], overall: 82, potential: 92, clubId: 'che', marketValue: 68000000, weeklySalary: 145000, contractEndYear: 2031, shirtNumber: 41 },
  { id: 'p_enzo_f', name: 'Enzo Fernández', age: 25, birthDate: '2001-01-17', nationality: 'Argentina', heightCm: 178, preferredFoot: 'Direito', primaryPosition: 'MC', secondaryPositions: ['VOL'], overall: 85, potential: 88, clubId: 'che', marketValue: 78000000, weeklySalary: 230000, contractEndYear: 2031, shirtNumber: 8 },
  { id: 'p_bruno_f', name: 'Bruno Fernandes', age: 32, birthDate: '1994-09-08', nationality: 'Portugal', heightCm: 179, preferredFoot: 'Direito', primaryPosition: 'MEI', secondaryPositions: ['MC'], overall: 86, potential: 86, clubId: 'mun', marketValue: 58000000, weeklySalary: 320000, contractEndYear: 2028, shirtNumber: 8 },
  { id: 'p_alvarez', name: 'Julián Álvarez', age: 26, birthDate: '2000-01-31', nationality: 'Argentina', heightCm: 170, preferredFoot: 'Direito', primaryPosition: 'ATA', secondaryPositions: ['MEI'], overall: 87, potential: 89, clubId: 'atm', marketValue: 92000000, weeklySalary: 260000, contractEndYear: 2029, shirtNumber: 19 },

  // PSG, Bayern, Inter, Milan, Juventus
  { id: 'p_dembele', name: 'Ousmane Dembélé', age: 29, birthDate: '1997-05-15', nationality: 'França', heightCm: 178, preferredFoot: 'Ambidestro', primaryPosition: 'PD', secondaryPositions: ['PE'], overall: 89, potential: 89, clubId: 'psg', marketValue: 90000000, weeklySalary: 360000, contractEndYear: 2028, shirtNumber: 10 },
  { id: 'p_vitinha', name: 'Vitinha', age: 26, birthDate: '2000-02-13', nationality: 'Portugal', heightCm: 172, preferredFoot: 'Direito', primaryPosition: 'MC', secondaryPositions: ['VOL'], overall: 88, potential: 90, clubId: 'psg', marketValue: 85000000, weeklySalary: 240000, contractEndYear: 2029, shirtNumber: 17 },
  { id: 'p_hakimi', name: 'Achraf Hakimi', age: 27, birthDate: '1998-11-04', nationality: 'Marrocos', heightCm: 181, preferredFoot: 'Direito', primaryPosition: 'LD', secondaryPositions: ['PD'], overall: 87, potential: 88, clubId: 'psg', marketValue: 75000000, weeklySalary: 280000, contractEndYear: 2028, shirtNumber: 2 },
  { id: 'p_kane', name: 'Harry Kane', age: 33, birthDate: '1993-07-28', nationality: 'Inglaterra', heightCm: 188, preferredFoot: 'Direito', primaryPosition: 'ATA', secondaryPositions: ['MEI'], overall: 90, potential: 90, clubId: 'bay', marketValue: 80000000, weeklySalary: 450000, contractEndYear: 2028, shirtNumber: 9 },
  { id: 'p_musiala', name: 'Jamal Musiala', age: 23, birthDate: '2003-02-26', nationality: 'Alemanha', heightCm: 184, preferredFoot: 'Direito', primaryPosition: 'MEI', secondaryPositions: ['PE', 'MC'], overall: 89, potential: 93, clubId: 'bay', marketValue: 138000000, weeklySalary: 310000, contractEndYear: 2029, shirtNumber: 10 },
  { id: 'p_olise', name: 'Michael Olise', age: 24, birthDate: '2001-12-12', nationality: 'França', heightCm: 184, preferredFoot: 'Esquerdo', primaryPosition: 'PD', secondaryPositions: ['MEI'], overall: 86, potential: 90, clubId: 'bay', marketValue: 90000000, weeklySalary: 230000, contractEndYear: 2029, shirtNumber: 17 },
  { id: 'p_kimmich', name: 'Joshua Kimmich', age: 31, birthDate: '1995-02-08', nationality: 'Alemanha', heightCm: 177, preferredFoot: 'Direito', primaryPosition: 'VOL', secondaryPositions: ['MC', 'LD'], overall: 88, potential: 88, clubId: 'bay', marketValue: 55000000, weeklySalary: 320000, contractEndYear: 2028, shirtNumber: 6 },
  { id: 'p_lautaro', name: 'Lautaro Martínez', age: 29, birthDate: '1997-08-22', nationality: 'Argentina', heightCm: 174, preferredFoot: 'Direito', primaryPosition: 'ATA', secondaryPositions: [], overall: 89, potential: 90, clubId: 'int_ita', marketValue: 105000000, weeklySalary: 310000, contractEndYear: 2029, shirtNumber: 10 },
  { id: 'p_barella', name: 'Nicolò Barella', age: 29, birthDate: '1997-02-07', nationality: 'Itália', heightCm: 175, preferredFoot: 'Direito', primaryPosition: 'MC', secondaryPositions: ['VOL'], overall: 87, potential: 88, clubId: 'int_ita', marketValue: 82000000, weeklySalary: 240000, contractEndYear: 2029, shirtNumber: 23 },
  { id: 'p_leao', name: 'Rafael Leão', age: 27, birthDate: '1999-06-10', nationality: 'Portugal', heightCm: 188, preferredFoot: 'Direito', primaryPosition: 'PE', secondaryPositions: ['ATA'], overall: 86, potential: 88, clubId: 'mil', marketValue: 80000000, weeklySalary: 230000, contractEndYear: 2028, shirtNumber: 10 },
  { id: 'p_maignan', name: 'Mike Maignan', age: 31, birthDate: '1995-07-03', nationality: 'França', heightCm: 191, preferredFoot: 'Direito', primaryPosition: 'GOL', secondaryPositions: [], overall: 86, potential: 86, clubId: 'mil', marketValue: 35000000, weeklySalary: 200000, contractEndYear: 2028, shirtNumber: 16 },
  { id: 'p_yildiz', name: 'Kenan Yıldız', age: 21, birthDate: '2005-05-04', nationality: 'Turquia', heightCm: 185, preferredFoot: 'Ambidestro', primaryPosition: 'PE', secondaryPositions: ['MEI', 'ATA'], overall: 83, potential: 90, clubId: 'juv_ita', marketValue: 62000000, weeklySalary: 140000, contractEndYear: 2029, shirtNumber: 10 },
  { id: 'p_bremer', name: 'Gleison Bremer', age: 29, birthDate: '1997-03-18', nationality: 'Brasil', heightCm: 188, preferredFoot: 'Direito', primaryPosition: 'ZAG', secondaryPositions: [], overall: 86, potential: 86, clubId: 'juv_ita', marketValue: 55000000, weeklySalary: 210000, contractEndYear: 2029, shirtNumber: 3 },
  { id: 'p_pedrog', name: 'Pedro Gonçalves', age: 28, birthDate: '1998-06-28', nationality: 'Portugal', heightCm: 173, preferredFoot: 'Direito', primaryPosition: 'MEI', secondaryPositions: ['PE'], overall: 83, potential: 84, clubId: 'scp', marketValue: 38000000, weeklySalary: 110000, contractEndYear: 2028, shirtNumber: 8 },

  // Argentina (River Plate & Boca Juniors)
  { id: 'p_montiel', name: 'Gonzalo Montiel', age: 29, birthDate: '1997-01-01', nationality: 'Argentina', heightCm: 175, preferredFoot: 'Direito', primaryPosition: 'LD', secondaryPositions: [], overall: 79, potential: 79, clubId: 'riv', marketValue: 7500000, weeklySalary: 95000, contractEndYear: 2028, shirtNumber: 4 },
  { id: 'p_mquarta', name: 'Lucas Martínez Quarta', age: 30, birthDate: '1996-05-10', nationality: 'Argentina', heightCm: 183, preferredFoot: 'Direito', primaryPosition: 'ZAG', secondaryPositions: [], overall: 79, potential: 79, clubId: 'riv', marketValue: 9500000, weeklySalary: 90000, contractEndYear: 2028, shirtNumber: 28 },
  { id: 'p_acuna', name: 'Marcos Acuña', age: 34, birthDate: '1991-10-28', nationality: 'Argentina', heightCm: 172, preferredFoot: 'Esquerdo', primaryPosition: 'LE', secondaryPositions: ['MC'], overall: 79, potential: 79, clubId: 'riv', marketValue: 4500000, weeklySalary: 100000, contractEndYear: 2027, shirtNumber: 21 },
  { id: 'p_paredes', name: 'Leandro Paredes', age: 32, birthDate: '1994-06-29', nationality: 'Argentina', heightCm: 182, preferredFoot: 'Direito', primaryPosition: 'VOL', secondaryPositions: ['MC'], overall: 80, potential: 80, clubId: 'boc', marketValue: 7500000, weeklySalary: 130000, contractEndYear: 2028, shirtNumber: 5 },
  { id: 'p_merentiel', name: 'Miguel Merentiel', age: 30, birthDate: '1996-02-24', nationality: 'Uruguai', heightCm: 176, preferredFoot: 'Direito', primaryPosition: 'ATA', secondaryPositions: [], overall: 78, potential: 78, clubId: 'boc', marketValue: 7000000, weeklySalary: 95000, contractEndYear: 2028, shirtNumber: 16 },
  { id: 'p_cavani', name: 'Edinson Cavani', age: 39, birthDate: '1987-02-14', nationality: 'Uruguai', heightCm: 184, preferredFoot: 'Direito', primaryPosition: 'ATA', secondaryPositions: [], overall: 77, potential: 77, clubId: 'boc', marketValue: 1800000, weeklySalary: 110000, contractEndYear: 2027, shirtNumber: 10 },
];

const GEN_FIRST_NAMES: Record<string, string[]> = {
  bra: ['Lucas', 'Gabriel', 'Matheus', 'Rafael', 'Bruno', 'Thiago', 'Felipe', 'Pedro', 'João', 'Caio', 'Murilo', 'Henrique', 'Igor', 'Danilo', 'Rodrigo', 'Eduardo', 'Vinícius', 'Arthur'],
  eng: ['Jack', 'Harry', 'Oliver', 'George', 'Noah', 'Callum', 'Liam', 'Mason', 'Ethan', 'Charlie', 'Declan', 'Ben'],
  esp: ['Pablo', 'Carlos', 'Javier', 'Alejandro', 'Sergio', 'Hugo', 'Álvaro', 'Iker', 'Marcos', 'Raúl', 'David', 'Diego'],
  ita: ['Marco', 'Luca', 'Matteo', 'Andrea', 'Lorenzo', 'Federico', 'Davide', 'Simone', 'Alessandro', 'Niccolò', 'Giacomo'],
  ger: ['Lukas', 'Jonas', 'Tim', 'Felix', 'Julian', 'Niklas', 'Maximilian', 'Tobias', 'Florian', 'Leon', 'Jan'],
  fra: ['Lucas', 'Théo', 'Antoine', 'Hugo', 'Maxime', 'Clément', 'Julien', 'Baptiste', 'Romain', 'Adrien', 'Thomas'],
  por: ['Diogo', 'Gonçalo', 'Tiago', 'João', 'Rafael', 'André', 'Bernardo', 'Duarte', 'Miguel', 'Rúben', 'Pedro'],
  arg: ['Mateo', 'Santiago', 'Tomás', 'Facundo', 'Lautaro', 'Agustín', 'Nicolás', 'Franco', 'Julián', 'Enzo', 'Ignacio'],
  uru: ['Federico', 'Facundo', 'Sebastián', 'Matías', 'Rodrigo', 'Emiliano', 'Guillermo', 'Maximiliano', 'Ignacio', 'Lucas', 'Nahuel'],
  col: ['Juan', 'Daniel', 'Sebastián', 'Andrés', 'Camilo', 'Cristian', 'Brayan', 'Jhon', 'Carlos', 'Yerson', 'Kevin'],
  chi: ['Benjamín', 'Vicente', 'Matías', 'Felipe', 'Cristóbal', 'Ignacio', 'Esteban', 'Bastián', 'Lucas', 'Tomás', 'Nicolás'],
  ecu: ['Moisés', 'Piero', 'Kendry', 'Jordy', 'José', 'Carlos', 'Byron', 'Ayrton', 'Xavier', 'Bryan', 'Ángel'],
  par: ['Julio', 'Derlis', 'Ángel', 'Mathías', 'Gustavo', 'Blas', 'Ramón', 'Iván', 'Hugo', 'Jorge', 'Óscar'],
  per: ['Piero', 'Renato', 'Luis', 'Jairo', 'Bryan', 'Joao', 'Marcos', 'Sergio', 'Carlos', 'Martín', 'Yoshimar'],
  bol: ['Ramiro', 'Roberto', 'Gabriel', 'José', 'Miguel', 'Erwin', 'Carmelo', 'Lucas', 'Boris', 'Moisés', 'Víctor'],
  ven: ['Yeferson', 'Telasco', 'Jon', 'Jefferson', 'Christian', 'Eduard', 'Nahuel', 'José', 'Darwin', 'Rafael', 'Kervin'],
  eur: ['Daan', 'Sem', 'Lukas', 'Koen', 'Arda', 'Kerem', 'Callum', 'Filip', 'Mislav', 'Nikos', 'Jakob', 'Sander'],
  usa: ['Tyler', 'Christian', 'Weston', 'Brenden', 'Gio', 'Miles', 'Walker', 'Matt', 'Paxten', 'Cade', 'Diego', 'Brandon'],
  ksa: ['Salem', 'Firas', 'Hassan', 'Mohammed', 'Sultan', 'Ali', 'Saud', 'Nasser', 'Abdullah', 'Fahad', 'Musab', 'Nawaf'],
  wor: ['Ahmed', 'Tarek', 'Karim', 'Carlos', 'Luis', 'Diego', 'Hiroki', 'Takumi', 'Min-Jae', 'Ji-Sung', 'Omar', 'Youssef'],
};

const GEN_LAST_NAMES: Record<string, string[]> = {
  bra: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Lima', 'Araújo', 'Fernandes', 'Carvalho', 'Gomes', 'Martins', 'Ribeiro', 'Barbosa', 'Cardoso'],
  eng: ['Smith', 'Jones', 'Taylor', 'Brown', 'Wilson', 'Davies', 'Evans', 'Thomas', 'Walker', 'Wright', 'Roberts', 'Hall'],
  esp: ['García', 'Martínez', 'López', 'Sánchez', 'Pérez', 'Gómez', 'Martín', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno'],
  ita: ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Conti', 'Gallo'],
  ger: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Koch'],
  fra: ['Martin', 'Bernard', 'Thomas', 'Petit', 'Robert', 'Richard', 'Durand', 'Dubois', 'Moreau', 'Laurent', 'Simon'],
  por: ['Silva', 'Santos', 'Ferreira', 'Pereira', 'Oliveira', 'Costa', 'Rodrigues', 'Martins', 'Jesus', 'Sousa', 'Fernandes'],
  arg: ['González', 'Rodríguez', 'Gómez', 'Fernández', 'López', 'Díaz', 'Martínez', 'Pérez', 'Romero', 'Sánchez', 'Sosa'],
  uru: ['Rodríguez', 'Olivera', 'Pereira', 'Bentancur', 'Sosa', 'Álvarez', 'Cabrera', 'Núñez', 'Méndez', 'Silveira', 'Suárez'],
  col: ['Rojas', 'Gutiérrez', 'Muñoz', 'Moreno', 'Vargas', 'Castaño', 'Ramírez', 'Mosquera', 'Quintero', 'Arias', 'Valencia'],
  chi: ['Soto', 'Contreras', 'Morales', 'Reyes', 'Fuentes', 'Pavez', 'Salazar', 'Valdés', 'Sepúlveda', 'Alarcón', 'Tapia'],
  ecu: ['Caicedo', 'Mina', 'Valencia', 'Preciado', 'Quiñónez', 'Arroyo', 'Corozo', 'Porozo', 'Hurtado', 'Zambrano', 'Méndez'],
  par: ['Benítez', 'Giménez', 'Cáceres', 'Gómez', 'Cardozo', 'Villalba', 'Rojas', 'Bareiro', 'Peralta', 'Alonso', 'Amarilla'],
  per: ['Quispe', 'Flores', 'Carrillo', 'Tapia', 'Gonzales', 'Polo', 'López', 'Aquino', 'Cueva', 'Reyna', 'Araujo'],
  bol: ['Vaca', 'Villamil', 'Cuéllar', 'Fernández', 'Sagredo', 'Haquín', 'Justiniano', 'Chávez', 'Saucedo', 'Miranda', 'Algarañaz'],
  ven: ['Soteldo', 'Rincón', 'Martínez', 'Rondón', 'Osorio', 'Ferraresi', 'Savarino', 'Navarro', 'Cásseres', 'Machís', 'Bello'],
  eur: ['De Jong', 'Bakker', 'Van Dijk', 'Yılmaz', 'Kaya', 'McGregor', 'Kovačić', 'Novák', 'Papadopoulos', 'Gruber', 'Janssens', 'Nielsen'],
  usa: ['Adams', 'Pulisic', 'McKennie', 'Robinson', 'Turner', 'Zimmerman', 'Vázquez', 'Cowell', 'Pepi', 'Luna', 'Morris', 'Zendejas'],
  ksa: ['Al-Dawsari', 'Al-Buraikan', 'Al-Tambakti', 'Kanno', 'Al-Ghannam', 'Al-Qahtani', 'Al-Shehri', 'Al-Malki', 'Al-Muwallad', 'Al-Harbi', 'Al-Amri'],
  wor: ['El-Shenawy', 'Hernández', 'Martínez', 'Tanaka', 'Sato', 'Kim', 'Lee', 'Mansour', 'Benali', 'Sánchez', 'Al-Haydos', 'Maaloul'],
};

const COUNTRY_NAME_MAP: Record<string, string> = {
  bra: 'Brasil',
  eng: 'Inglaterra',
  esp: 'Espanha',
  ita: 'Itália',
  ger: 'Alemanha',
  fra: 'França',
  por: 'Portugal',
  arg: 'Argentina',
  uru: 'Uruguai',
  col: 'Colômbia',
  chi: 'Chile',
  ecu: 'Equador',
  par: 'Paraguai',
  per: 'Peru',
  bol: 'Bolívia',
  ven: 'Venezuela',
  eur: 'Holanda',
  usa: 'Estados Unidos',
  ksa: 'Arábia Saudita',
  wor: 'Internacional',
};

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function buildAttributes(pos: PositionCode, ovr: number, rng: () => number): PlayerAttributes {
  const jitter = () => Math.max(35, Math.min(99, ovr + Math.floor((rng() - 0.5) * 14)));
  const isGK = pos === 'GOL';
  const isDef = pos === 'ZAG' || pos === 'LD' || pos === 'LE';
  const isAtt = pos === 'ATA' || pos === 'PD' || pos === 'PE';

  return {
    technical: {
      passing: isGK ? Math.max(40, ovr - 18) : jitter(),
      finishing: isGK ? 22 : isAtt ? Math.min(99, ovr + 4) : isDef ? Math.max(35, ovr - 22) : jitter(),
      dribbling: isGK ? 25 : isDef ? Math.max(40, ovr - 12) : jitter(),
      marking: isGK ? 20 : isDef ? Math.min(99, ovr + 5) : isAtt ? Math.max(30, ovr - 26) : jitter(),
      crossing: isGK ? 24 : pos === 'LD' || pos === 'LE' || pos === 'PD' || pos === 'PE' ? Math.min(99, ovr + 3) : jitter(),
      goalkeeping: isGK ? Math.min(99, ovr + 3) : 15 + Math.floor(rng() * 10),
    },
    physical: {
      pace: isGK ? Math.max(40, ovr - 18) : jitter(),
      stamina: jitter(),
      strength: jitter(),
      agility: jitter(),
    },
    mental: {
      vision: jitter(),
      positioning: jitter(),
      composure: jitter(),
      workRate: jitter(),
    },
  };
}

function createFullPlayerFromSeed(seed: RawPlayerSeed, idx: number): Player {
  const rng = seededRandom(idx * 97 + seed.overall * 13);
  return {
    ...seed,
    morale: 76 + Math.floor(rng() * 18),
    fitness: 92 + Math.floor(rng() * 8),
    injuryDaysLeft: 0,
    suspendedMatches: 0,
    attributes: buildAttributes(seed.primaryPosition, seed.overall, rng),
    personality: {
      leadership: 50 + Math.floor(rng() * 45),
      professionalism: 55 + Math.floor(rng() * 42),
      discipline: 55 + Math.floor(rng() * 40),
      ambition: 60 + Math.floor(rng() * 38),
      loyalty: 45 + Math.floor(rng() * 50),
      temperament: 50 + Math.floor(rng() * 45),
    },
    isGenerated: false,
    squadRole: 'Titular',
  };
}

const REQUIRED_SQUAD_TEMPLATE: PositionCode[] = [
  'GOL', 'GOL', 'GOL',
  'ZAG', 'ZAG', 'ZAG', 'ZAG',
  'LD', 'LD', 'LE', 'LE',
  'VOL', 'VOL', 'VOL',
  'MC', 'MC', 'MC',
  'MEI', 'MEI',
  'PD', 'PD', 'PE', 'PE',
  'ATA', 'ATA',
];

const EXTRA_FILLER_POSITIONS: PositionCode[] = [
  'ZAG', 'MC', 'ATA', 'VOL', 'PD', 'PE', 'LD', 'LE', 'MEI', 'GOL',
];

export const MIN_CLUB_SQUAD_SIZE = 25;

export function generateSquadPlayersForClub(
  clubId: string,
  countryId: string,
  targetOverall: number,
  existingPlayers: Player[] = [],
  seedOffset = 100
): Player[] {
  const rng = seededRandom(
    clubId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) * 31 + seedOffset
  );
  const firstPool = GEN_FIRST_NAMES[countryId] || GEN_FIRST_NAMES.bra;
  const lastPool = GEN_LAST_NAMES[countryId] || GEN_LAST_NAMES.bra;
  const nationality = COUNTRY_NAME_MAP[countryId] || 'Brasil';

  const currentCounts: Partial<Record<PositionCode, number>> = {};
  existingPlayers.forEach((p) => {
    currentCounts[p.primaryPosition] = (currentCounts[p.primaryPosition] || 0) + 1;
  });

  if (existingPlayers.length >= MIN_CLUB_SQUAD_SIZE && (currentCounts.GOL || 0) >= 2) {
    return [];
  }

  const neededPositions: PositionCode[] = [];
  const tempCounts = { ...currentCounts };

  for (const pos of REQUIRED_SQUAD_TEMPLATE) {
    if ((tempCounts[pos] || 0) > 0) {
      tempCounts[pos] = (tempCounts[pos] || 1) - 1;
    } else {
      neededPositions.push(pos);
    }
  }

  let extraIdx = 0;
  while (existingPlayers.length + neededPositions.length < MIN_CLUB_SQUAD_SIZE) {
    neededPositions.push(EXTRA_FILLER_POSITIONS[extraIdx % EXTRA_FILLER_POSITIONS.length]);
    extraIdx++;
  }

  const usedNames = new Set(existingPlayers.map((p) => p.name));

  return neededPositions.map((pos, i) => {
    let name = '';
    do {
      const f = firstPool[Math.floor(rng() * firstPool.length)];
      const l = lastPool[Math.floor(rng() * lastPool.length)];
      name = `${f} ${l}`;
    } while (usedNames.has(name));
    usedNames.add(name);

    const isYouth = i % 4 === 3;
    const age = isYouth ? 18 + Math.floor(rng() * 3) : 21 + Math.floor(rng() * 11);
    const ovrDelta = isYouth ? -6 + Math.floor(rng() * 5) : -3 + Math.floor(rng() * 5);
    const overall = Math.max(52, Math.min(88, targetOverall + ovrDelta));
    const potential = isYouth
      ? Math.min(90, overall + 6 + Math.floor(rng() * 9))
      : Math.min(89, overall + Math.floor(rng() * 3));
    const birthYear = 2027 - age;
    const month = String(1 + Math.floor(rng() * 12)).padStart(2, '0');
    const day = String(1 + Math.floor(rng() * 28)).padStart(2, '0');

    const marketValue = Math.round((Math.pow(overall / 50, 4.3) * 300000) / 50000) * 50000;
    const weeklySalary = Math.max(3000, Math.round((marketValue * 0.008) / 500) * 500);

    return {
      id: `gen_${clubId}_${pos}_${i}_${Math.floor(rng() * 99999)}`,
      name,
      age,
      birthDate: `${birthYear}-${month}-${day}`,
      nationality,
      heightCm: pos === 'GOL' || pos === 'ZAG' ? 182 + Math.floor(rng() * 12) : 169 + Math.floor(rng() * 15),
      preferredFoot: rng() < 0.74 ? 'Direito' : rng() < 0.94 ? 'Esquerdo' : 'Ambidestro',
      primaryPosition: pos,
      secondaryPositions: pos === 'MC' ? ['VOL', 'MEI'] : pos === 'PD' ? ['PE'] : [],
      overall,
      potential,
      clubId,
      marketValue,
      weeklySalary,
      contractEndYear: 2028 + Math.floor(rng() * 4),
      morale: 72 + Math.floor(rng() * 20),
      fitness: 90 + Math.floor(rng() * 10),
      injuryDaysLeft: 0,
      suspendedMatches: 0,
      attributes: buildAttributes(pos, overall, rng),
      personality: {
        leadership: 40 + Math.floor(rng() * 50),
        professionalism: 50 + Math.floor(rng() * 45),
        discipline: 50 + Math.floor(rng() * 45),
        ambition: 50 + Math.floor(rng() * 45),
        loyalty: 45 + Math.floor(rng() * 50),
        temperament: 45 + Math.floor(rng() * 50),
      },
      isGenerated: true,
      squadRole: i < 11 ? 'Titular' : isYouth ? 'Base' : 'Reserva',
    };
  });
}

export function getDefaultStadiumSectors(capacity: number) {
  const safeCap = Math.max(2000, Math.round(capacity));
  const geral = Math.round(safeCap * 0.15);
  const cadeira = Math.round(safeCap * 0.09);
  const camarote = Math.max(20, Math.round(safeCap * 0.01));
  const arquibancada = Math.max(0, safeCap - geral - cadeira - camarote);
  return { geral, arquibancada, cadeira, camarote };
}

export function getSuggestedTicketPrices(club: {
  countryId: string;
  reputation: number;
}): NonNullable<Club['ticketPrices']> {
  if (club.reputation >= 86) {
    return { geral: 35, arquibancada: 75, cadeira: 120, camarote: 240, useSuggested: true };
  }
  if (club.reputation >= 78) {
    return { geral: 20, arquibancada: 48, cadeira: 85, camarote: 160, useSuggested: true };
  }
  if (club.reputation >= 70) {
    return { geral: 12, arquibancada: 28, cadeira: 50, camarote: 100, useSuggested: true };
  }
  return { geral: 5, arquibancada: 14, cadeira: 24, camarote: 48, useSuggested: true };
}

export function computeAverageTicketPrice(
  sectors: NonNullable<Club['stadiumSectors']>,
  prices: NonNullable<Club['ticketPrices']>
): number {
  const totalSeats = sectors.geral + sectors.arquibancada + sectors.cadeira + sectors.camarote;
  if (totalSeats <= 0) return prices.arquibancada;
  const weighted =
    sectors.geral * prices.geral +
    sectors.arquibancada * prices.arquibancada +
    sectors.cadeira * prices.cadeira +
    sectors.camarote * prices.camarote;
  return Math.max(3, Math.round(weighted / totalSeats));
}

const PREFERRED_NUMBERS_BY_POS: Record<PositionCode, number[]> = {
  GOL: [1, 12, 23, 30, 31, 40, 22, 13],
  LD: [2, 22, 13, 12, 21, 32, 42],
  LE: [6, 16, 3, 26, 36, 13, 21],
  ZAG: [3, 4, 14, 15, 24, 25, 33, 34, 44, 5],
  VOL: [5, 8, 15, 16, 18, 25, 28, 35],
  MC: [8, 5, 10, 18, 20, 21, 27, 28, 30],
  MEI: [10, 7, 11, 20, 19, 27, 37],
  PD: [7, 11, 17, 19, 27, 29, 37],
  PE: [11, 7, 17, 19, 21, 29, 39],
  ATA: [9, 10, 11, 19, 17, 29, 39, 99, 77],
};

export function getNextAvailableShirtNumber(
  clubPlayers: Player[],
  pos: PositionCode = 'MC'
): number {
  const used = new Set(
    clubPlayers
      .map((p) => p.shirtNumber)
      .filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 99)
  );
  for (const cand of PREFERRED_NUMBERS_BY_POS[pos] || []) {
    if (!used.has(cand)) return cand;
  }
  for (let n = 1; n <= 99; n++) {
    if (!used.has(n)) return n;
  }
  return 99;
}

export function assignShirtNumbersForClub(clubPlayers: Player[]): Player[] {
  const used = new Set<number>();
  const posPriority: Record<PositionCode, number> = {
    GOL: 0, LD: 1, ZAG: 2, LE: 3, VOL: 4, MC: 5, MEI: 6, PD: 7, PE: 8, ATA: 9,
  };
  const ordered = [...clubPlayers].sort(
    (a, b) =>
      Number(Boolean(a.isGenerated)) - Number(Boolean(b.isGenerated)) ||
      posPriority[a.primaryPosition] - posPriority[b.primaryPosition] ||
      b.overall - a.overall
  );
  const assignedMap = new Map<string, number>();

  // First pass: keep valid existing unique numbers (real players take priority over generated ones)
  ordered.forEach((p) => {
    if (
      typeof p.shirtNumber === 'number' &&
      p.shirtNumber >= 1 &&
      p.shirtNumber <= 99 &&
      !used.has(p.shirtNumber)
    ) {
      used.add(p.shirtNumber);
      assignedMap.set(p.id, p.shirtNumber);
    }
  });

  // Second pass: assign clean numbers to players missing one
  ordered.forEach((p) => {
    if (assignedMap.has(p.id)) return;
    let picked: number | undefined;
    for (const cand of PREFERRED_NUMBERS_BY_POS[p.primaryPosition] || []) {
      if (!used.has(cand)) {
        picked = cand;
        break;
      }
    }
    if (picked === undefined) {
      for (let n = 1; n <= 99; n++) {
        if (!used.has(n)) {
          picked = n;
          break;
        }
      }
    }
    const finalNum = picked ?? 99;
    used.add(finalNum);
    assignedMap.set(p.id, finalNum);
  });

  return clubPlayers.map((p) => ({
    ...p,
    shirtNumber: assignedMap.get(p.id) ?? p.shirtNumber ?? 99,
  }));
}

export function ensureAllPlayersHaveShirtNumbers(players: Player[]): Player[] {
  const byClub = new Map<string, Player[]>();
  const freeAgents: Player[] = [];
  players.forEach((p) => {
    if (!p.clubId) {
      freeAgents.push(p);
    } else {
      const list = byClub.get(p.clubId) || [];
      list.push(p);
      byClub.set(p.clubId, list);
    }
  });
  const updatedById = new Map<string, number>();
  byClub.forEach((squad) => {
    assignShirtNumbersForClub(squad).forEach((p) => {
      if (p.shirtNumber) updatedById.set(p.id, p.shirtNumber);
    });
  });
  return players.map((p) => ({
    ...p,
    shirtNumber: p.clubId ? updatedById.get(p.id) ?? p.shirtNumber ?? 99 : p.shirtNumber,
  }));
}

let cachedRawUniverse: { clubs: Club[]; players: Player[] } | null = null;
let cachedCustomDbSnapshot: string | null = null;
let cachedFinalUniverse: { clubs: Club[]; players: Player[] } | null = null;

function buildImmutableBaseUniverse(): { clubs: Club[]; players: Player[] } {
  if (cachedRawUniverse) return cachedRawUniverse;

  const CONMEBOL_IDS = new Set(['arg', 'uru', 'col', 'chi', 'ecu', 'par', 'per', 'bol', 'ven']);
  const clubs: Club[] = RAW_CLUBS.map((raw) => {
    const stadiumSectors = getDefaultStadiumSectors(raw.stadiumCapacity);
    const ticketPrices = getSuggestedTicketPrices(raw);
    const avgTicket = computeAverageTicketPrice(stadiumSectors, ticketPrices);
    const brlBudget =
      raw.countryId === 'bra'
        ? raw.budget
        : CONMEBOL_IDS.has(raw.countryId)
        ? Math.round((raw.budget * 1.8) / 100_000) * 100_000
        : Math.round((raw.budget * 3.5) / 100_000) * 100_000;
    return {
      id: raw.id,
      name: raw.name,
      shortName: raw.shortName,
      countryId: raw.countryId,
      divisionId: raw.divisionId,
      groupName: raw.groupName,
      stateCode: raw.stateCode,
      city: raw.city,
      stadiumName: raw.stadiumName,
      stadiumCapacity: raw.stadiumCapacity,
      fanbaseSize: raw.fanbaseSize,
      fanCount: raw.fanCount,
      budget: brlBudget,
      wageBudgetWeekly: Math.max(25000, Math.round(brlBudget * 0.015)),
      reputation: raw.reputation,
      crest: {
        shape: raw.crestShape || 'shield',
        pattern: raw.crestPattern || 'solid',
        primaryColor: raw.colors[0],
        secondaryColor: raw.colors[1],
        accentColor: raw.colors[2],
      },
      kits: {
        home: {
          pattern: raw.kitPattern || 'solid',
          primaryColor: raw.colors[0],
          secondaryColor: raw.colors[1],
          accentColor: raw.colors[2],
        },
        away: {
          pattern: raw.awayKitPattern || 'solid',
          primaryColor: raw.awayKitColors ? raw.awayKitColors[0] : raw.colors[1],
          secondaryColor: raw.awayKitColors ? raw.awayKitColors[1] : raw.colors[0],
          accentColor: raw.awayKitColors ? raw.awayKitColors[2] : raw.colors[2],
        },
        third: {
          pattern: raw.thirdKitPattern || 'sash',
          primaryColor: raw.thirdKitColors ? raw.thirdKitColors[0] : '#111827',
          secondaryColor: raw.thirdKitColors ? raw.thirdKitColors[1] : raw.colors[0],
          accentColor: raw.thirdKitColors ? raw.thirdKitColors[2] : raw.colors[2],
        },
      },
      isCustom: false,
      rivals: raw.rivals || [],
      realTitles: EXTRA_REAL_TITLES_BY_CLUB[raw.id] || raw.realTitles || [],
      simulatedTitles: [],
      boardExpectation: raw.boardExpectation,
      boardConfidence: 75,
      ticketPrice: avgTicket,
      stadiumSectors,
      ticketPrices,
    };
  });

  const brazilRealSeeds: RawPlayerSeed[] = VERIFIED_BRAZIL_2026_PLAYERS.map((bp, idx) => {
    const age = (bp.age || 26) + 1;
    const birthYear = 2027 - age;
    const marketValue = Math.round((Math.pow(bp.ovr / 50, 4.6) * 420000) / 100000) * 100000;
    const weeklySalary = Math.max(12000, Math.round((marketValue * 0.0085) / 1000) * 1000);
    return {
      id: `br26_${bp.clubId}_${idx}`,
      name: bp.name,
      age,
      birthDate: `${birthYear}-05-15`,
      nationality: bp.nat || 'Brasil',
      heightCm: bp.pos === 'GOL' || bp.pos === 'ZAG' ? 186 : 176,
      preferredFoot: 'Direito',
      primaryPosition: bp.pos,
      secondaryPositions: bp.pos === 'MC' ? ['VOL', 'MEI'] : bp.pos === 'MEI' ? ['MC', 'PD'] : [],
      overall: bp.ovr,
      potential: Math.min(92, age <= 24 ? bp.ovr + 5 : bp.ovr + 1),
      clubId: bp.clubId,
      marketValue,
      weeklySalary,
      contractEndYear: 2029,
      shirtNumber: bp.num,
    };
  });

  const calibratedIntlStars = REAL_INTERNATIONAL_STARS.map((seed) => {
    const birthYr = seed.birthDate ? Number(seed.birthDate.slice(0, 4)) : NaN;
    const age2027 = Number.isFinite(birthYr) && birthYr > 1950 ? Math.max(16, 2027 - birthYr) : seed.age + 1;
    return {
      ...seed,
      age: age2027,
      contractEndYear: Math.max(2028, seed.contractEndYear >= 2027 ? seed.contractEndYear : 2028),
    };
  });

  const combinedRealSeeds = [...calibratedIntlStars, ...brazilRealSeeds];
  const seenClubNameKeys = new Set<string>();
  const dedupedRealSeeds = combinedRealSeeds.filter((s) => {
    const key = `${s.clubId || 'free'}::${s.name.trim().toLowerCase()}`;
    if (seenClubNameKeys.has(key)) return false;
    seenClubNameKeys.add(key);
    return true;
  });
  const seededRealPlayers = dedupedRealSeeds.map((p, idx) => createFullPlayerFromSeed(p, idx + 1));

  const playersByClub = new Map<string, Player[]>();
  seededRealPlayers.forEach((p) => {
    if (!p.clubId) return;
    const list = playersByClub.get(p.clubId) || [];
    list.push(p);
    playersByClub.set(p.clubId, list);
  });

  const allPlayers: Player[] = [...seededRealPlayers];

  clubs.forEach((club) => {
    const clubRealPlayers = playersByClub.get(club.id) || [];
    const targetOvr = Math.max(58, Math.min(86, club.reputation - 5));
    const filler = generateSquadPlayersForClub(club.id, club.countryId, targetOvr, clubRealPlayers);
    allPlayers.push(...filler);
  });

  // Free agents pool (generated fictional players available at 0 transfer fee)
  const freePool = generateSquadPlayersForClub('free_agent_pool', 'bra', 70, []).slice(0, 24).map((p, idx) => ({
    ...p,
    id: `free_gen_${idx + 1}`,
    clubId: null,
    squadRole: 'Livre' as const,
    marketValue: 0,
    overall: Math.max(60, Math.min(78, p.overall)),
  }));
  allPlayers.push(...freePool);

  const syncedBasePlayers = syncPlayerEconomyAndStars(allPlayers).map((p) =>
    p.starTier
      ? p
      : {
          ...p,
          starTier: resolveInitialStarTier(p),
          evolutionXp: p.evolutionXp ?? 0,
        }
  );
  cachedRawUniverse = {
    clubs,
    players: ensureAllPlayersHaveShirtNumbers(syncedBasePlayers),
  };
  return cachedRawUniverse;
}

export function createInitialUniverse(): { clubs: Club[]; players: Player[] } {
  let dbSnapshot = '';
  try {
    if (typeof localStorage !== 'undefined') {
      dbSnapshot = localStorage.getItem('fmb_custom_db_v1') || '';
    }
  } catch {
    dbSnapshot = '';
  }

  if (cachedFinalUniverse && cachedCustomDbSnapshot === dbSnapshot) {
    return {
      clubs: [...cachedFinalUniverse.clubs],
      players: [...cachedFinalUniverse.players],
    };
  }

  const base = buildImmutableBaseUniverse();
  if (!dbSnapshot) {
    cachedCustomDbSnapshot = '';
    cachedFinalUniverse = base;
    return {
      clubs: [...base.clubs],
      players: [...base.players],
    };
  }

  const customApplied = applyCustomDatabase(base.clubs, base.players);
  const finalPlayers = customApplied.players.map((p) =>
    p.starTier
      ? p
      : {
          ...p,
          starTier: resolveInitialStarTier(p),
          evolutionXp: p.evolutionXp ?? 0,
        }
  );
  const needsCustomShirtPass = finalPlayers.some((p) => p.clubId && !p.shirtNumber);
  const result = {
    clubs: customApplied.clubs,
    players: needsCustomShirtPass ? ensureAllPlayersHaveShirtNumbers(finalPlayers) : finalPlayers,
  };
  cachedCustomDbSnapshot = dbSnapshot;
  cachedFinalUniverse = result;
  return {
    clubs: [...result.clubs],
    players: [...result.players],
  };
}

const DEFAULT_433_COORDS: { role: PositionCode; x: number; y: number }[] = [
  { role: 'GOL', x: 50, y: 90 },
  { role: 'LD', x: 84, y: 72 },
  { role: 'ZAG', x: 63, y: 75 },
  { role: 'ZAG', x: 37, y: 75 },
  { role: 'LE', x: 16, y: 72 },
  { role: 'VOL', x: 50, y: 56 },
  { role: 'MC', x: 68, y: 44 },
  { role: 'MEI', x: 34, y: 40 },
  { role: 'PD', x: 80, y: 24 },
  { role: 'ATA', x: 50, y: 16 },
  { role: 'PE', x: 20, y: 24 },
];

export function buildDefaultTacticsForClub(clubId: string | null, players: Player[]): TacticsConfig {
  if (!clubId) {
    return {
      name: '4-3-3 Padrão',
      mentality: 'Equilibrado',
      playFocus: 'Misto',
      pressing: 'Média',
      marking: 'Zona',
      defensiveLine: 'Equilibrada',
      tempo: 'Controlado',
      captainId: null,
      freeKickTakerId: null,
      penaltyTakerId: null,
      cornerTakerId: null,
      starters: [],
      benchIds: [],
    };
  }

  const allSquad = players
    .filter((p) => p.clubId === clubId)
    .sort((a, b) => b.overall - a.overall);
  const availableSquad = allSquad.filter(
    (p) => p.injuryDaysLeft <= 0 && p.suspendedMatches <= 0 && (p.fatigueRestMatches ?? 0) <= 0
  );
  const squad = [
    ...availableSquad,
    ...allSquad.filter((p) => !availableSquad.some((av) => av.id === p.id)),
  ];

  const chosenIds = new Set<string>();
  const starters: TacticalSlot[] = [];

  for (const slot of DEFAULT_433_COORDS) {
    let candidate = squad.find((p) => !chosenIds.has(p.id) && p.primaryPosition === slot.role);
    if (!candidate) {
      candidate = squad.find((p) => !chosenIds.has(p.id) && p.secondaryPositions.includes(slot.role));
    }
    if (!candidate && slot.role !== 'GOL') {
      candidate = squad.find((p) => !chosenIds.has(p.id) && p.primaryPosition !== 'GOL');
    }
    if (!candidate) {
      candidate = squad.find((p) => !chosenIds.has(p.id));
    }
    if (candidate) {
      chosenIds.add(candidate.id);
      starters.push({
        playerId: candidate.id,
        x: slot.x,
        y: slot.y,
        assignedRole: slot.role,
      });
    }
  }

  const benchIds = squad.filter((p) => !chosenIds.has(p.id)).slice(0, 7).map((p) => p.id);
  const starterPlayers = starters
    .map((s) => squad.find((p) => p.id === s.playerId))
    .filter((p): p is Player => Boolean(p));

  const captain = [...starterPlayers].sort((a, b) => b.personality.leadership - a.personality.leadership)[0] || starterPlayers[0];
  const striker = [...starterPlayers].sort((a, b) => b.attributes.technical.finishing - a.attributes.technical.finishing)[0] || starterPlayers[0];
  const playmaker = [...starterPlayers].sort((a, b) => b.attributes.technical.passing - a.attributes.technical.passing)[0] || starterPlayers[0];

  return {
    name: '4-3-3 Ofensivo Base',
    mentality: 'Equilibrado',
    playFocus: 'Misto',
    pressing: 'Média',
    marking: 'Zona',
    defensiveLine: 'Equilibrada',
    tempo: 'Controlado',
    captainId: captain?.id || null,
    freeKickTakerId: playmaker?.id || null,
    penaltyTakerId: striker?.id || null,
    cornerTakerId: playmaker?.id || null,
    starters,
    benchIds,
  };
}
