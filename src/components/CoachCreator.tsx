import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RefreshCw, Upload, User, Check } from 'lucide-react';
import {
  CoachProfile,
  CoachReputationTier,
  CoachingStyle,
  StaffMember,
} from '../types/game';
import { NATIONALITIES } from '../data/countriesAndLeagues';
import { calculateAgeFromBirth, compressImageFile } from '../utils/formatters';
import { generateCoachStaff } from '../utils/staffGenerator';

interface CoachCreatorProps {
  coachNumber?: number;
  initialSaveName?: string;
  onCancel: () => void;
  onComplete: (coach: CoachProfile, staff: StaffMember[], saveName: string) => void;
}

const COACHING_STYLES: { style: CoachingStyle; summary: string }[] = [
  { style: 'Ofensivo', summary: 'Prioriza posse no campo adversário, laterais avançados e criação constante.' },
  { style: 'Equilibrado', summary: 'Alterna compactação defensiva com transições rápidas conforme o placar.' },
  { style: 'Defensivo', summary: 'Linhas baixas organizadas, marcação rígida e exploração de erros rivais.' },
  { style: 'Posse de Bola', summary: 'Construção paciente desde a defesa com passes curtos e superioridade no meio.' },
  { style: 'Contra-Ataque', summary: 'Atrai a pressão e aciona atacantes velozes em verticalidade imediata.' },
  { style: 'Pressão Alta', summary: 'Marcação adiantada na saída de bola adversária e recuperação no terço final.' },
];

const REPUTATION_TIERS: { tier: CoachReputationTier; score: number; staffOffset: number; desc: string }[] = [
  { tier: 'Novato / Promessa', score: 35, staffOffset: -2, desc: 'Início de carreira sem renome prévio. Exige conquistas nas divisões de base ou acesso.' },
  { tier: 'Treinador Regional', score: 52, staffOffset: 0, desc: 'Experiência estadual e em divisões intermediárias, boa aceitação em clubes médios.' },
  { tier: 'Treinador Licenciado PRO', score: 68, staffOffset: 1, desc: 'Formação tática de elite reconhecida por diretorias da Série A e Europa.' },
  { tier: 'Ex-Jogador Mundial', score: 82, staffOffset: 2, desc: 'Prestígio imediato com vestiário, torcida e clubes de grande orçamento.' },
];

const PRESET_PORTRAIT = '/src/assets/images/coach_preset_portrait_1797031003658.jpg';

export const CoachCreator: React.FC<CoachCreatorProps> = ({
  coachNumber = 1,
  initialSaveName,
  onCancel,
  onComplete,
}) => {
  const isAdditionalCoach = coachNumber > 1;
  const [name, setName] = useState(isAdditionalCoach ? `Técnico ${coachNumber}` : 'Gabriel Pinheiro');
  const [saveName, setSaveName] = useState(initialSaveName || 'Carreira Brasil 2027');
  const [nationality, setNationality] = useState('Brasil');
  const [birthDate, setBirthDate] = useState('1988-05-14');
  const [city, setCity] = useState('São Paulo');
  const [style, setStyle] = useState<CoachingStyle>('Equilibrado');
  const [repTier, setRepTier] = useState<CoachReputationTier>('Treinador Licenciado PRO');
  const [photoUrl, setPhotoUrl] = useState<string>(PRESET_PORTRAIT);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const selectedRep = REPUTATION_TIERS.find((r) => r.tier === repTier) || REPUTATION_TIERS[2];
  const [staff, setStaff] = useState<StaffMember[]>(() =>
    generateCoachStaff('Brasil', selectedRep.staffOffset)
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const calculatedAge = calculateAgeFromBirth(birthDate, '2027-07-01');

  const handleNationalityChange = (newNat: string) => {
    setNationality(newNat);
  };

  const handleRepChange = (tier: CoachReputationTier) => {
    setRepTier(tier);
    const meta = REPUTATION_TIERS.find((r) => r.tier === tier);
    if (meta) {
      setStaff(generateCoachStaff(nationality, meta.staffOffset));
    }
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 280);
      setPhotoUrl(compressed);
    } catch {
      setPhotoError('Não foi possível carregar a foto selecionada.');
    } finally {
      e.target.value = '';
    }
  };

  const handleStaffNameEdit = (id: string, newName: string) => {
    setStaff((prev) => prev.map((m) => (m.id === id ? { ...m, name: newName } : m)));
  };

  const handleStaffNationalityEdit = (id: string, newNationality: string) => {
    setStaff((prev) =>
      prev.map((m) => (m.id === id ? { ...m, nationality: newNationality } : m))
    );
  };

  const handleRerollStaff = () => {
    setStaff(generateCoachStaff(nationality, selectedRep.staffOffset));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Informe o nome completo do treinador (mínimo 2 caracteres).');
      return;
    }
    setNameError(null);

    const coach: CoachProfile = {
      id: `coach_${Date.now()}`,
      name: trimmed,
      nationality,
      birthDate,
      city: city.trim() || 'São Paulo',
      photoUrl,
      style,
      reputationTier: repTier,
      reputationScore: selectedRep.score,
      careerStats: {
        matches: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        titles: 0,
        signings: 0,
        sales: 0,
        youthPromoted: 0,
      },
      jobHistory: [],
      trophies: [],
    };

    onComplete(coach, staff, saveName.trim() || `Carreira de ${trimmed}`);
  };

  return (
    <div className="min-h-screen bg-[#0B1117] text-slate-100">
      {/* Top Step Header */}
      <header className="border-b border-slate-800 bg-[#121A22] px-6 py-4 lg:px-12 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao Menu
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-white truncate">
              {isAdditionalCoach
                ? `Criação do Técnico ${coachNumber} de 10`
                : 'Criação do Treinador'}
            </h1>
            <p className="text-xs text-slate-400">
              {isAdditionalCoach
                ? `Save "${saveName}" · Adicione até 10 treinadores humanos no mesmo save`
                : 'Etapa 1 de 2 · Perfil profissional e comissão técnica própria'}
            </p>
          </div>
        </div>

        <button
          type="submit"
          form="coach-creator-form"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Escolher Clube
          <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      <form
        id="coach-creator-form"
        onSubmit={handleSubmit}
        className="mx-auto max-w-6xl px-6 py-8 lg:px-12 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Personal Info & Photo */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-6">
            <h2 className="font-display text-xl font-bold text-white border-b border-slate-800 pb-3">
              Dados Pessoais e Identidade
            </h2>

            {/* Photo Picker */}
            <div className="flex flex-wrap items-center gap-6">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 flex items-center justify-center">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={name || 'Treinador'}
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoUrl('')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-10 w-10 text-slate-500" />
                )}
              </div>

              <div className="space-y-2.5 flex-1 min-w-[200px]">
                <p className="text-sm font-medium text-slate-200">
                  Foto do Treinador
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Enviar da Galeria
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoUrl(PRESET_PORTRAIT)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    Usar Retrato Padrão
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="rounded-lg border border-slate-800 px-3 py-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Sem Foto
                  </button>
                </div>
                {photoError && <p className="text-xs text-red-400">{photoError}</p>}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPhoto}
                  className="hidden"
                />
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="coach-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Nome do Treinador
                </label>
                <input
                  id="coach-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Telê Santana"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
                {nameError && <p className="mt-1 text-xs text-red-400">{nameError}</p>}
              </div>

              <div>
                <label htmlFor="coach-nat" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Nacionalidade
                </label>
                <select
                  id="coach-nat"
                  value={nationality}
                  onChange={(e) => handleNationalityChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  {NATIONALITIES.map((nat) => (
                    <option key={nat} value={nat}>
                      {nat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="coach-city" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Cidade
                </label>
                <input
                  id="coach-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex: Belo Horizonte"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="coach-birth" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Data de Nascimento <span className="text-slate-400 font-mono tabular-nums">({calculatedAge} anos)</span>
                </label>
                <input
                  id="coach-birth"
                  type="date"
                  value={birthDate}
                  min="1945-01-01"
                  max="2006-01-01"
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {!isAdditionalCoach && (
                <div>
                  <label htmlFor="save-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Nome do Save (Espaço de Carreira)
                  </label>
                  <input
                    id="save-name"
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Ex: Carreira Brasil 2027"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1117] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Coaching Style & Reputation */}
          <section className="rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-6">
            <h2 className="font-display text-xl font-bold text-white border-b border-slate-800 pb-3">
              Estilo Tático e Reputação Inicial
            </h2>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-300">Estilo de Treinador</p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {COACHING_STYLES.map((item) => {
                  const active = style === item.style;
                  return (
                    <button
                      key={item.style}
                      type="button"
                      onClick={() => setStyle(item.style)}
                      className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-slate-800 bg-[#0B1117] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">{item.style}</span>
                        {active && <Check className="h-4 w-4 text-emerald-400" />}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-300">Nível de Reputação</p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {REPUTATION_TIERS.map((item) => {
                  const active = repTier === item.tier;
                  return (
                    <button
                      key={item.tier}
                      type="button"
                      onClick={() => handleRepChange(item.tier)}
                      className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-slate-800 bg-[#0B1117] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{item.tier}</span>
                        <span className="font-mono text-xs text-amber-400 tabular-nums">
                          Rep {item.score}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Coach Technical Staff (Linked to Coach) */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Sua Comissão Técnica
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Vinculada a você — acompanha sua carreira em qualquer clube que comandar.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRerollStaff}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sortear Nomes
              </button>
            </div>

            <div className="space-y-2.5">
              {staff.map((member) => (
                <div
                  key={member.id}
                  className="rounded-lg border border-slate-800 bg-[#0B1117] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-400">{member.role}</span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      Nível {member.rating}/20 · {member.age} anos
                    </span>
                  </div>
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => handleStaffNameEdit(member.id, e.target.value)}
                    aria-label={`Nome do ${member.role}`}
                    className="w-full rounded-md border border-slate-800 bg-[#121A22] px-2.5 py-1.5 text-sm font-medium text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      <label
                        htmlFor={`staff_nat_${member.id}`}
                        className="text-[11px] text-slate-400"
                      >
                        Nacionalidade:
                      </label>
                      <select
                        id={`staff_nat_${member.id}`}
                        value={member.nationality}
                        onChange={(e) => handleStaffNationalityEdit(member.id, e.target.value)}
                        aria-label={`Nacionalidade do ${member.role}`}
                        className="rounded-md border border-slate-700 bg-[#121A22] px-2 py-0.5 text-xs text-white focus:border-emerald-500 focus:outline-none cursor-pointer"
                      >
                        {!NATIONALITIES.includes(member.nationality) && (
                          <option value={member.nationality}>{member.nationality}</option>
                        )}
                        {NATIONALITIES.map((nat) => (
                          <option key={nat} value={nat}>
                            {nat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="text-xs text-slate-400">
                      Especialidade: <strong className="text-slate-200">{member.specialty}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="rounded-xl border border-slate-800 bg-[#121A22] p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-white">Pronto para escolher seu destino?</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Você poderá assumir um clube existente, iniciar desempregado ou criar seu próprio clube.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Avançar
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
