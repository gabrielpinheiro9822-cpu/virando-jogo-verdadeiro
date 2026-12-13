import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  Compass,
  PlusCircle,
  Search,
  Shield,
  Trophy,
  Upload,
  Users,
  AlertTriangle,
} from 'lucide-react';
import {
  Club,
  CoachProfile,
  CrestDesign,
  CrestPattern,
  CrestShape,
  KitDesign,
  KitPattern,
  Player,
} from '../types/game';
import {
  COUNTRIES,
  DIVISIONS,
  getDivisionsByCountry,
  getLowestDivisionForCountry,
  getPlayableCountries,
} from '../data/countriesAndLeagues';
import {
  assignShirtNumbersForClub,
  computeAverageTicketPrice,
  generateSquadPlayersForClub,
  getDefaultStadiumSectors,
  getSuggestedTicketPrices,
} from '../data/clubsAndPlayers';
import { compressImageFile, formatCurrency } from '../utils/formatters';
import { ClubBadge } from './ClubBadge';
import { KitPreview } from './KitPreview';

export type ClubSelectionResult =
  | { type: 'existing'; clubId: string }
  | { type: 'unemployed' }
  | {
      type: 'custom';
      newClub: Club;
      newPlayers: Player[];
      displacedClubId: string | null;
      divisionName: string;
    };

export interface DraftCoachBadge {
  coachName: string;
  clubLabel: string;
  clubId?: string | null;
}

interface ClubSelectorProps {
  coach: CoachProfile;
  clubs: Club[];
  players: Player[];
  existingDraftCoaches?: DraftCoachBadge[];
  onBack: () => void;
  onAddAnotherCoach?: (result: ClubSelectionResult) => void;
  onStartCareer: (result: ClubSelectionResult) => void;
}

type SelectorMode = 'existing' | 'unemployed' | 'custom';
type KitTab = 'home' | 'away' | 'third';

const CREST_SHAPES: { id: CrestShape; label: string }[] = [
  { id: 'shield', label: 'Escudo Clássico' },
  { id: 'classic', label: 'Suíço' },
  { id: 'circle', label: 'Circular' },
  { id: 'diamond', label: 'Losango' },
  { id: 'banner', label: 'Flâmula' },
];

const CREST_PATTERNS: { id: CrestPattern; label: string }[] = [
  { id: 'solid', label: 'Liso' },
  { id: 'vertical', label: 'Listras Verticais' },
  { id: 'horizontal', label: 'Faixas Horizontais' },
  { id: 'halves', label: 'Meio a Meio' },
  { id: 'diagonal', label: 'Faixa Diagonal' },
  { id: 'cross', label: 'Cruz' },
  { id: 'tricolor_vertical', label: 'Tricolor Vertical' },
  { id: 'tricolor_horizontal', label: 'Tricolor Horizontal' },
];

const KIT_PATTERNS: { id: KitPattern; label: string }[] = [
  { id: 'solid', label: 'Lisa' },
  { id: 'vertical', label: 'Listrada Vertical' },
  { id: 'hoops', label: 'Faixas Horizontais' },
  { id: 'sash', label: 'Faixa Diagonal' },
  { id: 'halves', label: 'Meio a Meio' },
  { id: 'sleeves', label: 'Mangas Contrastantes' },
  { id: 'tricolor_vertical', label: 'Tricolor Vertical' },
  { id: 'tricolor_horizontal', label: 'Tricolor Horizontal' },
  { id: 'chevron', label: 'Faixa em V (Chevron)' },
];

export const ClubSelector: React.FC<ClubSelectorProps> = ({
  coach,
  clubs,
  players,
  existingDraftCoaches = [],
  onBack,
  onAddAnotherCoach,
  onStartCareer,
}) => {
  const takenClubIds = useMemo(
    () =>
      new Set(
        existingDraftCoaches
          .map((d) => d.clubId)
          .filter((id): id is string => Boolean(id))
      ),
    [existingDraftCoaches]
  );
  const canAddMoreCoaches = Boolean(onAddAnotherCoach) && existingDraftCoaches.length < 9;
  const currentCoachNumber = existingDraftCoaches.length + 1;
  const playableCountries = useMemo(() => getPlayableCountries(), []);
  const [mode, setMode] = useState<SelectorMode>('existing');

  // Existing club browser state
  const [selectedCountryId, setSelectedCountryId] = useState<string>('bra');
  const countryDivisions = useMemo(
    () => getDivisionsByCountry(selectedCountryId),
    [selectedCountryId]
  );
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('bra_a');
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClubId, setSelectedClubId] = useState<string>('fla');

  // Custom club creator state
  const [customName, setCustomName] = useState('Atlético Paulista FC');
  const [customShort, setCustomShort] = useState('APF');
  const [customCountryId, setCustomCountryId] = useState('bra');
  const [customCity, setCustomCity] = useState('Ribeirão Preto');
  const [customStadium, setCustomStadium] = useState('Arena Nova Esperança');
  const [customCapacity, setCustomCapacity] = useState(18000);
  const [customFanSize, setCustomFanSize] = useState(45);
  const [customBudget, setCustomBudget] = useState(9000000);
  const [customFormError, setCustomFormError] = useState<string | null>(null);

  const [crest, setCrest] = useState<CrestDesign>({
    shape: 'shield',
    pattern: 'vertical',
    primaryColor: '#059669',
    secondaryColor: '#FACC15',
    accentColor: '#FFFFFF',
  });

  const [activeKitTab, setActiveKitTab] = useState<KitTab>('home');
  const [kits, setKits] = useState<{ home: KitDesign; away: KitDesign; third: KitDesign }>({
    home: { pattern: 'vertical', primaryColor: '#059669', secondaryColor: '#FACC15', accentColor: '#FFFFFF' },
    away: { pattern: 'sash', primaryColor: '#FFFFFF', secondaryColor: '#059669', accentColor: '#111827' },
    third: { pattern: 'solid', primaryColor: '#111827', secondaryColor: '#10B981', accentColor: '#FACC15' },
  });

  const crestFileRef = useRef<HTMLInputElement>(null);
  const kitFileRef = useRef<HTMLInputElement>(null);

  const lowestDivision = useMemo(
    () => getLowestDivisionForCountry(customCountryId),
    [customCountryId]
  );

  const lowestDivisionClubs = useMemo(
    () => (lowestDivision ? clubs.filter((c) => c.divisionId === lowestDivision.id) : []),
    [clubs, lowestDivision]
  );

  const [displacedClubId, setDisplacedClubId] = useState<string>('');
  const effectiveDisplacedId = useMemo(() => {
    if (lowestDivisionClubs.some((c) => c.id === displacedClubId)) return displacedClubId;
    return lowestDivisionClubs[lowestDivisionClubs.length - 1]?.id || '';
  }, [lowestDivisionClubs, displacedClubId]);

  const handleCountryChange = (cid: string) => {
    setSelectedCountryId(cid);
    const divs = getDivisionsByCountry(cid);
    const firstDiv = divs[0]?.id || '';
    setSelectedDivisionId(firstDiv);
    setSelectedGroupFilter('ALL');
    const firstClub = clubs.find((c) => c.divisionId === firstDiv);
    if (firstClub) setSelectedClubId(firstClub.id);
  };

  const selectedDivisionClubCount = useMemo(
    () => clubs.filter((c) => c.divisionId === selectedDivisionId).length,
    [clubs, selectedDivisionId]
  );

  const availableGroups = useMemo(() => {
    const groups = new Set<string>();
    clubs
      .filter((c) => c.divisionId === selectedDivisionId && c.groupName)
      .forEach((c) => {
        if (c.groupName) groups.add(c.groupName);
      });
    return Array.from(groups);
  }, [clubs, selectedDivisionId]);

  const filteredClubs = useMemo(() => {
    return clubs
      .filter((c) => c.divisionId === selectedDivisionId)
      .filter((c) => selectedGroupFilter === 'ALL' || c.groupName === selectedGroupFilter)
      .filter((c) => {
        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          (c.groupName && c.groupName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.reputation - a.reputation);
  }, [clubs, selectedDivisionId, selectedGroupFilter, searchTerm]);

  const selectedClub = useMemo(
    () => clubs.find((c) => c.id === selectedClubId) || filteredClubs[0] || null,
    [clubs, selectedClubId, filteredClubs]
  );

  const selectedClubPlayers = useMemo(() => {
    if (!selectedClub) return [];
    return players
      .filter((p) => p.clubId === selectedClub.id)
      .sort((a, b) => b.overall - a.overall);
  }, [players, selectedClub]);

  const selectedClubAvgOvr = useMemo(() => {
    if (selectedClubPlayers.length === 0) return 0;
    const sum = selectedClubPlayers.reduce((acc, p) => acc + p.overall, 0);
    return Math.round(sum / selectedClubPlayers.length);
  }, [selectedClubPlayers]);

  const activeCountryObj = COUNTRIES.find((c) => c.id === selectedCountryId);
  const customCountryObj = COUNTRIES.find((c) => c.id === customCountryId);

  const handleUploadCrest = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressImageFile(file, 200);
      setCrest((prev) => ({ ...prev, customImageUrl: url }));
    } finally {
      e.target.value = '';
    }
  };

  const handleUploadKit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressImageFile(file, 220);
      setKits((prev) => ({
        ...prev,
        [activeKitTab]: { ...prev[activeKitTab], customImageUrl: url },
      }));
    } finally {
      e.target.value = '';
    }
  };

  const buildCustomClubPayload = (): ClubSelectionResult | null => {
    if (customName.trim().length < 3) {
      setCustomFormError('Informe um nome com pelo menos 3 caracteres para o clube.');
      return null;
    }
    if (!lowestDivision) {
      setCustomFormError('Divisão inicial não encontrada para o país selecionado.');
      return null;
    }
    setCustomFormError(null);

    const newClubId = `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`;
    const baseRep = Math.max(58, Math.min(74, 78 - lowestDivision.tier * 4));
    const fanCount = Math.round(Math.pow(customFanSize, 2.55) * 45);

    const replacedClub = clubs.find((c) => c.id === effectiveDisplacedId);
    const stadiumSectors = getDefaultStadiumSectors(customCapacity);
    const ticketPrices = getSuggestedTicketPrices({ countryId: customCountryId, reputation: baseRep });
    const newClub: Club = {
      id: newClubId,
      name: customName.trim(),
      shortName: (customShort.trim() || customName.slice(0, 3)).toUpperCase().slice(0, 3),
      countryId: customCountryId,
      divisionId: lowestDivision.id,
      groupName: replacedClub?.groupName,
      city: customCity.trim() || 'São Paulo',
      stadiumName: customStadium.trim() || 'Estádio Municipal',
      stadiumCapacity: customCapacity,
      fanbaseSize: customFanSize,
      fanCount,
      budget: customBudget,
      wageBudgetWeekly: Math.round(customBudget * 0.015),
      reputation: baseRep,
      crest,
      kits,
      isCustom: true,
      rivals: [],
      realTitles: [],
      simulatedTitles: [],
      boardExpectation: `Consolidar o novo projeto na ${lowestDivision.name} e buscar o acesso`,
      boardConfidence: 82,
      ticketPrice: computeAverageTicketPrice(stadiumSectors, ticketPrices),
      stadiumSectors,
      ticketPrices,
    };

    const targetSquadOvr = Math.max(60, Math.min(73, baseRep - 2));
    const newPlayers = assignShirtNumbersForClub(
      generateSquadPlayersForClub(
        newClubId,
        customCountryId,
        targetSquadOvr,
        [],
        Math.floor(Math.random() * 9000)
      )
    );

    return {
      type: 'custom',
      newClub,
      newPlayers,
      displacedClubId: effectiveDisplacedId || null,
      divisionName: lowestDivision.name,
    };
  };

  const handleCreateCustomClub = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildCustomClubPayload();
    if (payload) onStartCareer(payload);
  };

  const currentKit = kits[activeKitTab];

  return (
    <div className="min-h-screen bg-[#0B1117] text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#121A22] px-6 py-4 lg:px-12 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao Treinador
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Início da Carreira · Escolha de Clube
            </h1>
            <p className="text-xs text-slate-400">
              Treinador: <span className="text-slate-200 font-medium">{coach.name}</span> · {coach.reputationTier} · Estilo {coach.style}
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 rounded-lg bg-[#0B1117] p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setMode('existing')}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'existing' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            Clube Existente
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'custom' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Criar Clube
          </button>
          <button
            type="button"
            onClick={() => setMode('unemployed')}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'unemployed' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Começar Desempregado
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 lg:px-12 space-y-6">
        {existingDraftCoaches.length > 0 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-200">
              <Users className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                <strong>Modo Multi-Técnicos ({currentCoachNumber}/10):</strong>{' '}
                {existingDraftCoaches.map((c) => `${c.coachName} (${c.clubLabel})`).join(' · ')}
              </span>
            </div>
            <span className="text-[11px] font-mono text-amber-300">
              Adicionando técnico #{currentCoachNumber}
            </span>
          </div>
        )}
        {/* MODE 1: EXISTING CLUB */}
        {mode === 'existing' && (
          <div className="space-y-6">
            {/* Country Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
              {playableCountries.map((country) => (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => handleCountryChange(country.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCountryId === country.id
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-800 bg-[#121A22] text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {country.name} <span className="font-mono opacity-75">({country.code})</span>
                </button>
              ))}
            </div>

            {/* Division Filter + Search */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {countryDivisions.map((div) => (
                  <button
                    key={div.id}
                    type="button"
                    onClick={() => {
                      setSelectedDivisionId(div.id);
                      setSelectedGroupFilter('ALL');
                      const first = clubs.find((c) => c.divisionId === div.id);
                      if (first) setSelectedClubId(first.id);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedDivisionId === div.id
                        ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40'
                        : 'border border-slate-800 bg-[#121A22] text-slate-400 hover:text-white'
                    }`}
                  >
                    {div.name}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar clube, cidade ou grupo..."
                  className="w-full rounded-lg border border-slate-800 bg-[#121A22] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {availableGroups.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#121A22] p-3">
                <span className="mr-1 text-xs font-semibold text-slate-400">Grupos 2027:</span>
                <button
                  type="button"
                  onClick={() => setSelectedGroupFilter('ALL')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedGroupFilter === 'ALL'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#0B1117] text-slate-400 hover:text-white'
                  }`}
                >
                  Todos ({selectedDivisionClubCount})
                </button>
                {availableGroups.map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setSelectedGroupFilter(grp)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedGroupFilter === grp
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0B1117] text-slate-400 hover:text-white'
                    }`}
                  >
                    {grp.replace('Grupo ', '')}
                  </button>
                ))}
              </div>
            )}

            {/* Two-column Club List + Selected Club Dossier */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2 content-start max-h-[580px] overflow-y-auto pr-1">
                {filteredClubs.length === 0 ? (
                  <div className="sm:col-span-2 rounded-xl border border-slate-800 bg-[#121A22] p-8 text-center text-sm text-slate-400">
                    Nenhum clube encontrado nesta divisão com o filtro atual.
                  </div>
                ) : (
                  filteredClubs.map((club) => {
                    const active = selectedClub?.id === club.id;
                    const alreadyTaken = takenClubIds.has(club.id);
                    return (
                      <button
                        key={club.id}
                        type="button"
                        onClick={() => setSelectedClubId(club.id)}
                        className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : alreadyTaken
                            ? 'border-amber-500/40 bg-amber-950/15'
                            : 'border-slate-800 bg-[#121A22] hover:border-slate-700'
                        }`}
                      >
                        <ClubBadge crest={club.crest} shortName={club.shortName} clubId={club.id} size={46} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-bold text-white">{club.name}</p>
                            <span className="font-mono text-xs text-emerald-400 tabular-nums shrink-0">
                              {alreadyTaken ? 'Ocupado' : `Rep ${club.reputation}`}
                            </span>
                          </div>
                          <p className="truncate text-xs text-slate-400 mt-0.5">
                            {club.city}{club.groupName ? ` · ${club.groupName}` : ''}
                          </p>
                          <p className="font-mono text-xs text-slate-300 tabular-nums mt-1">
                            Caixa: {formatCurrency(club.budget, activeCountryObj?.currencySymbol)}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right Selected Club Preview */}
              <div className="lg:col-span-5">
                {selectedClub ? (
                  <div className="rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-5 sticky top-6">
                    <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
                      <ClubBadge crest={selectedClub.crest} shortName={selectedClub.shortName} clubId={selectedClub.id} size={64} />
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-2xl font-bold text-white truncate">
                          {selectedClub.name}
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {selectedClub.city} · {activeCountryObj?.name} ·{' '}
                          {DIVISIONS.find((d) => d.id === selectedClub.divisionId)?.name}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-3">
                        <p className="text-slate-400">Estádio</p>
                        <p className="mt-1 font-semibold text-white truncate">{selectedClub.stadiumName}</p>
                        <p className="font-mono text-slate-400 tabular-nums mt-0.5">
                          {selectedClub.stadiumCapacity.toLocaleString('pt-BR')} lugares
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-3">
                        <p className="text-slate-400">Orçamento Inicial</p>
                        <p className="mt-1 font-mono text-sm font-bold text-emerald-400 tabular-nums">
                          {formatCurrency(selectedClub.budget, activeCountryObj?.currencySymbol)}
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          Torcida: {(selectedClub.fanCount / 1_000_000).toFixed(1)}M
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-3">
                        <p className="text-slate-400">Elenco Atual</p>
                        <p className="mt-1 font-mono text-sm font-bold text-white tabular-nums">
                          {selectedClubPlayers.length} atletas · Média {selectedClubAvgOvr}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-3">
                        <p className="text-slate-400">Meta da Diretoria</p>
                        <p className="mt-1 font-medium text-slate-200 leading-snug">
                          {selectedClub.boardExpectation}
                        </p>
                      </div>
                    </div>

                    {/* Uniformes 2027 */}
                    <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B1117] p-3">
                      <p className="text-xs font-semibold text-slate-300">Uniformes Temporada 2027</p>
                      <div className="flex items-center justify-around pt-1">
                        <KitPreview kit={selectedClub.kits.home} label="Titular" size={48} />
                        <KitPreview kit={selectedClub.kits.away} label="Reserva" size={48} />
                        <KitPreview kit={selectedClub.kits.third} label="3º Manto" size={48} />
                      </div>
                    </div>

                    {/* Top 4 Players Preview */}
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-300">
                        Destaques do Elenco
                      </p>
                      <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#0B1117]">
                        {selectedClubPlayers.slice(0, 4).map((p) => (
                          <div key={p.id} className="flex items-center justify-between px-3 py-2 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-semibold text-emerald-400 w-8 shrink-0">
                                {p.primaryPosition}
                              </span>
                              <span className="truncate font-medium text-white">{p.name}</span>
                              {!p.isGenerated && (
                                <span className="text-[11px] text-amber-400/90 shrink-0">Real</span>
                              )}
                            </div>
                            <span className="font-mono font-bold text-white tabular-nums">
                              OVR {p.overall}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Real Titles */}
                    {selectedClub.realTitles.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 text-amber-400" />
                          Principais Títulos Históricos Reais
                        </p>
                        <div className="text-xs text-slate-400 space-y-1">
                          {selectedClub.realTitles.map((t) => (
                            <div key={t.competition} className="flex justify-between">
                              <span>{t.competition}</span>
                              <span className="font-mono text-slate-200 tabular-nums">{t.count}x</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {takenClubIds.has(selectedClub.id) && (
                        <p className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
                          Este clube já foi selecionado por outro técnico humano neste save. Escolha outro clube.
                        </p>
                      )}
                      <button
                        type="button"
                        disabled={takenClubIds.has(selectedClub.id)}
                        onClick={() => onStartCareer({ type: 'existing', clubId: selectedClub.id })}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                        Assumir {selectedClub.name} e Iniciar Carreira
                      </button>
                      {canAddMoreCoaches && (
                        <button
                          type="button"
                          disabled={takenClubIds.has(selectedClub.id)}
                          onClick={() =>
                            onAddAnotherCoach?.({ type: 'existing', clubId: selectedClub.id })
                          }
                          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-950/30 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-950/60 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <Users className="h-4 w-4" />
                          + Adicionar Outro Técnico ({currentCoachNumber}/10 no save)
                        </button>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: UNEMPLOYED */}
        {mode === 'unemployed' && (
          <div className="mx-auto max-w-2xl rounded-xl border border-slate-800 bg-[#121A22] p-8 space-y-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                <Compass className="h-7 w-7 text-emerald-400" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold text-white">
                  Iniciar Carreira Desempregado
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  Comece sem vínculo com nenhum clube. Sua comissão técnica de {coach.nationality} já está pronta para trabalhar com você assim que surgir uma proposta compatível com sua reputação ({coach.reputationTier}).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-4">
                <p className="text-slate-400">Propostas Iniciais</p>
                <p className="mt-1 font-semibold text-white">Geradas por Reputação</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-4">
                <p className="text-slate-400">Comissão Técnica</p>
                <p className="mt-1 font-semibold text-emerald-400">8 profissionais vinculados</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-4">
                <p className="text-slate-400">Liberdade Total</p>
                <p className="mt-1 font-semibold text-white">Aceite ou aguarde vagas</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onStartCareer({ type: 'unemployed' })}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
              >
                <Check className="h-4 w-4" />
                Começar Carreira Sem Clube
              </button>
              {canAddMoreCoaches && (
                <button
                  type="button"
                  onClick={() => onAddAnotherCoach?.({ type: 'unemployed' })}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-950/30 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-950/60 transition-colors cursor-pointer"
                >
                  <Users className="h-4 w-4" />
                  + Adicionar Outro Técnico ({currentCoachNumber}/10 no save)
                </button>
              )}
            </div>
          </div>
        )}

        {/* MODE 3: CUSTOM CLUB CREATOR */}
        {mode === 'custom' && (
          <form onSubmit={handleCreateCustomClub} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Form */}
            <div className="lg:col-span-7 space-y-6">
              <section className="rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-5">
                <h2 className="font-display text-xl font-bold text-white border-b border-slate-800 pb-3">
                  Identidade do Novo Clube
                </h2>

                {customFormError && (
                  <div className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
                    {customFormError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Nome do Clube
                    </label>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Sigla (3 letras)
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={customShort}
                      onChange={(e) => setCustomShort(e.target.value.toUpperCase())}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm font-mono uppercase text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      País
                    </label>
                    <select
                      value={customCountryId}
                      onChange={(e) => setCustomCountryId(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    >
                      {playableCountries.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Nome do Estádio
                    </label>
                    <input
                      type="text"
                      value={customStadium}
                      onChange={(e) => setCustomStadium(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Sliders: Stadium Capacity, Fanbase, Budget */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
                  <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-3.5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Capacidade</span>
                      <span className="font-mono font-bold text-white tabular-nums">
                        {customCapacity.toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5000}
                      max={65000}
                      step={1000}
                      value={customCapacity}
                      onChange={(e) => setCustomCapacity(Number(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-3.5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Torcida</span>
                      <span className="font-mono font-bold text-white tabular-nums">
                        {customFanSize}/100
                      </span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={85}
                      step={5}
                      value={customFanSize}
                      onChange={(e) => setCustomFanSize(Number(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0B1117] p-3.5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Orçamento</span>
                      <span className="font-mono font-bold text-emerald-400 tabular-nums">
                        {formatCurrency(customBudget, customCountryObj?.currencySymbol)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3000000}
                      max={35000000}
                      step={1000000}
                      value={customBudget}
                      onChange={(e) => setCustomBudget(Number(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              </section>

              {/* Mandatory Division Rule */}
              <section className="rounded-xl border border-amber-500/30 bg-[#121A22] p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-bold text-white">
                      Regra Obrigatória de Divisão
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      Todo clube criado começa na última divisão disponível do país escolhido. Em{' '}
                      <span className="font-semibold text-white">{customCountryObj?.name}</span>, sua equipe ingressará na{' '}
                      <span className="font-semibold text-emerald-400">{lowestDivision?.name}</span>, ocupando a vaga de um clube existente que será acomodado no sistema regional de acesso.
                    </p>
                  </div>
                </div>

                {lowestDivisionClubs.length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Equipe substituída na {lowestDivision?.name} (mantendo {lowestDivisionClubs.length} participantes nesta divisão)
                    </label>
                    <select
                      value={effectiveDisplacedId}
                      onChange={(e) => setDisplacedClubId(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    >
                      {lowestDivisionClubs.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.city}){c.groupName ? ` — ${c.groupName}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </section>
            </div>

            {/* Right: Crest & Uniform Editors */}
            <div className="lg:col-span-5 space-y-6">
              {/* Crest Editor */}
              <section className="rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h2 className="font-display text-xl font-bold text-white">Editor de Escudo</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => crestFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload
                    </button>
                    {crest.customImageUrl && (
                      <button
                        type="button"
                        onClick={() => setCrest((prev) => ({ ...prev, customImageUrl: undefined }))}
                        className="text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        Usar Editor
                      </button>
                    )}
                    <input
                      ref={crestFileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadCrest}
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <div className="rounded-xl border border-slate-800 bg-[#0B1117] p-4 flex items-center justify-center">
                    <ClubBadge crest={crest} shortName={customShort || 'CLB'} size={84} />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Formato</label>
                      <select
                        value={crest.shape}
                        onChange={(e) =>
                          setCrest((prev) => ({
                            ...prev,
                            shape: e.target.value as CrestShape,
                            customImageUrl: undefined,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-2.5 py-1.5 text-xs text-white"
                      >
                        {CREST_SHAPES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Desenho</label>
                      <select
                        value={crest.pattern}
                        onChange={(e) =>
                          setCrest((prev) => ({
                            ...prev,
                            pattern: e.target.value as CrestPattern,
                            customImageUrl: undefined,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-2.5 py-1.5 text-xs text-white"
                      >
                        {CREST_PATTERNS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1117] px-2.5 py-2">
                    <span className="text-slate-400">Cor 1</span>
                    <input
                      type="color"
                      value={crest.primaryColor}
                      onChange={(e) => setCrest((p) => ({ ...p, primaryColor: e.target.value }))}
                      className="h-6 w-8 cursor-pointer bg-transparent border-0"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1117] px-2.5 py-2">
                    <span className="text-slate-400">Cor 2</span>
                    <input
                      type="color"
                      value={crest.secondaryColor}
                      onChange={(e) => setCrest((p) => ({ ...p, secondaryColor: e.target.value }))}
                      className="h-6 w-8 cursor-pointer bg-transparent border-0"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1117] px-2.5 py-2">
                    <span className="text-slate-400">Borda</span>
                    <input
                      type="color"
                      value={crest.accentColor}
                      onChange={(e) => setCrest((p) => ({ ...p, accentColor: e.target.value }))}
                      className="h-6 w-8 cursor-pointer bg-transparent border-0"
                    />
                  </label>
                </div>
              </section>

              {/* Uniform Editor */}
              <section className="rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h2 className="font-display text-xl font-bold text-white">Editor de Uniformes</h2>
                  <button
                    type="button"
                    onClick={() => kitFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Uniforme
                  </button>
                  <input
                    ref={kitFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadKit}
                    className="hidden"
                  />
                </div>

                {/* All 3 Kits Live Preview */}
                <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-800 bg-[#0B1117] py-4 px-2">
                  <KitPreview kit={kits.home} label="1 · Titular" />
                  <KitPreview kit={kits.away} label="2 · Reserva" />
                  <KitPreview kit={kits.third} label="3 · Terceiro" />
                </div>

                {/* Kit Selector Tabs */}
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#0B1117] p-1 border border-slate-800">
                  {(
                    [
                      ['home', 'Titular'],
                      ['away', 'Reserva'],
                      ['third', 'Terceiro'],
                    ] as [KitTab, string][]
                  ).map(([tab, label]) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveKitTab(tab)}
                      className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        activeKitTab === tab
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={currentKit.pattern}
                      onChange={(e) =>
                        setKits((prev) => ({
                          ...prev,
                          [activeKitTab]: {
                            ...prev[activeKitTab],
                            pattern: e.target.value as KitPattern,
                            customImageUrl: undefined,
                          },
                        }))
                      }
                      className="flex-1 rounded-lg border border-slate-700 bg-[#0B1117] px-3 py-2 text-xs text-white"
                    >
                      {KIT_PATTERNS.map((p) => (
                        <option key={p.id} value={p.id}>
                          Modelo: {p.label}
                        </option>
                      ))}
                    </select>
                    {currentKit.customImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setKits((prev) => ({
                            ...prev,
                            [activeKitTab]: { ...prev[activeKitTab], customImageUrl: undefined },
                          }))
                        }
                        className="text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        Limpar imagem
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1117] px-2.5 py-2">
                      <span className="text-slate-400">Base</span>
                      <input
                        type="color"
                        value={currentKit.primaryColor}
                        onChange={(e) =>
                          setKits((prev) => ({
                            ...prev,
                            [activeKitTab]: { ...prev[activeKitTab], primaryColor: e.target.value },
                          }))
                        }
                        className="h-6 w-8 cursor-pointer bg-transparent border-0"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1117] px-2.5 py-2">
                      <span className="text-slate-400">Detalhe</span>
                      <input
                        type="color"
                        value={currentKit.secondaryColor}
                        onChange={(e) =>
                          setKits((prev) => ({
                            ...prev,
                            [activeKitTab]: { ...prev[activeKitTab], secondaryColor: e.target.value },
                          }))
                        }
                        className="h-6 w-8 cursor-pointer bg-transparent border-0"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1117] px-2.5 py-2">
                      <span className="text-slate-400">Gola</span>
                      <input
                        type="color"
                        value={currentKit.accentColor}
                        onChange={(e) =>
                          setKits((prev) => ({
                            ...prev,
                            [activeKitTab]: { ...prev[activeKitTab], accentColor: e.target.value },
                          }))
                        }
                        className="h-6 w-8 cursor-pointer bg-transparent border-0"
                      />
                    </label>
                  </div>
                </div>
              </section>

              <div className="space-y-2.5">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                >
                  <Building2 className="h-4 w-4" />
                  Fundar {customName || 'Clube'} na {lowestDivision?.shortName} e Iniciar Carreira
                </button>
                {canAddMoreCoaches && (
                  <button
                    type="button"
                    onClick={() => {
                      const payload = buildCustomClubPayload();
                      if (payload) onAddAnotherCoach?.(payload);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-950/30 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-950/60 transition-colors cursor-pointer"
                  >
                    <Users className="h-4 w-4" />
                    + Fundar Clube e Adicionar Outro Técnico ({currentCoachNumber}/10)
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
