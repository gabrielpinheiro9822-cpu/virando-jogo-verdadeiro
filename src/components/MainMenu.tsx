import React, { useRef, useState } from 'react';
import {
  Play,
  Plus,
  FolderOpen,
  Upload,
  Download,
  Trash2,
  Shield,
  Calendar,
  Trophy,
  ChevronRight,
  AlertCircle,
  Database,
} from 'lucide-react';
import { CareerSave, Club, Player, SaveSlotMetadata } from '../types/game';
import { formatDateBR } from '../utils/formatters';
import { exportCareerBackup, loadCareerSaveAsync, parseImportedCareer } from '../utils/storage';
import { DatabaseEditorModal } from './DatabaseEditorModal';

interface MainMenuProps {
  saveSlots: SaveSlotMetadata[];
  activeSlotId: string | null;
  databaseClubs: Club[];
  databasePlayers: Player[];
  onDatabaseChanged: () => void;
  onContinueCareer: (slotId: string) => void;
  onStartNewCareer: () => void;
  onLoadSave: (slotId: string) => void;
  onDeleteSave: (slotId: string) => void;
  onImportSave: (save: CareerSave) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  saveSlots,
  activeSlotId,
  databaseClubs,
  databasePlayers,
  onDatabaseChanged,
  onContinueCareer,
  onStartNewCareer,
  onLoadSave,
  onDeleteSave,
  onImportSave,
}) => {
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showDatabaseEditor, setShowDatabaseEditor] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const latestSave =
    saveSlots.find((s) => s.slotId === activeSlotId) || saveSlots[0] || null;

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedCareer(text);
      if (!parsed) {
        setImportError('Arquivo de backup inválido ou incompatível.');
        return;
      }
      onImportSave(parsed);
    } catch {
      setImportError('Não foi possível ler o arquivo selecionado.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportSlot = async (slotId: string) => {
    const save = await loadCareerSaveAsync(slotId);
    if (save) {
      exportCareerBackup(save);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0B1117] text-slate-100 flex flex-col justify-between overflow-hidden">
      {/* Background Stadium Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {!heroImgFailed ? (
          <img
            src="/src/assets/images/stadium_hero_backdrop_1797031003799.jpg"
            alt="Estádio iluminado à noite"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-full w-full object-cover object-center opacity-45"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-emerald-950/40 via-[#0B1117] to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1117] via-[#0B1117]/88 to-[#0B1117]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1117] via-transparent to-[#0B1117]/75" />
      </div>

      {/* Top Navigation Bar (3-Zone Contract) */}
      <header className="relative z-10 flex items-center justify-between gap-8 border-b border-slate-800/80 px-6 py-4 lg:px-12">
        <span className="font-display text-2xl font-bold tracking-wide text-white whitespace-nowrap shrink-0">
          FOOTBALL MANAGER BRASIL
        </span>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={onStartNewCareer}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nova Carreira
          </button>
          <button
            type="button"
            onClick={() => setShowLoadModal(true)}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Carregar Save
          </button>
          <button
            type="button"
            onClick={() => setShowDatabaseEditor(true)}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Editor de Times/Jogadores
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Importar Backup
          </button>
        </nav>

        <div className="shrink-0">
          {latestSave ? (
            <button
              type="button"
              onClick={() => onContinueCareer(latestSave.slotId)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Continuar Carreira
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartNewCareer}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Começar Agora
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-6xl px-6 py-12 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left Hero & Actions */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-wide text-emerald-400">
                Temporada 2027 · Calendário Casa/Fora · Até 10 Técnicos por Save
              </p>
              <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl text-balance">
                Assuma o comando do futebol brasileiro e mundial.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-300">
                Crie seu treinador com comissão técnica própria, escolha um clube tradicional nas principais ligas ou funde um novo clube do zero com escudo, uniformes e trajetória completa.
              </p>
            </div>

            {importError && (
              <div className="flex items-center gap-2.5 rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span>{importError}</span>
              </div>
            )}

            {/* Primary Career Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {latestSave && (
                <button
                  type="button"
                  onClick={() => onContinueCareer(latestSave.slotId)}
                  className="inline-flex items-center gap-3 rounded-lg bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Continuar: {latestSave.coachName}
                </button>
              )}

              <button
                type="button"
                onClick={onStartNewCareer}
                className={`inline-flex items-center gap-2.5 rounded-lg px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  latestSave
                    ? 'border border-slate-700 bg-slate-900/90 text-slate-100 hover:bg-slate-800'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                }`}
              >
                <Plus className="h-4 w-4" />
                Nova Carreira
              </button>

              <button
                type="button"
                onClick={() => setShowLoadModal(true)}
                className="inline-flex items-center gap-2.5 rounded-lg border border-slate-700 bg-slate-900/80 px-5 py-3.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderOpen className="h-4 w-4 text-slate-400" />
                Carregar Carreira ({saveSlots.length})
              </button>

              <button
                type="button"
                onClick={() => setShowDatabaseEditor(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-3.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-950/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="h-4 w-4" />
                Editor de Times e Jogadores
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="h-4 w-4 text-slate-400" />
                Importar Backup
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {latestSave && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                <span>Último save ativo:</span>
                <span className="font-medium text-slate-200">{latestSave.clubName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{latestSave.season}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{formatDateBR(latestSave.currentDate)}</span>
              </div>
            )}
          </div>

          {/* Right Panel: Save Slots Quick Preview / Universe Scope */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-[#121A22]/95 p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="font-display text-xl font-bold text-white">
                  Carreiras Salvas
                </h2>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {saveSlots.length} {saveSlots.length === 1 ? 'espaço' : 'espaços'}
                </span>
              </div>

              {saveSlots.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <Shield className="mx-auto h-9 w-9 text-slate-600" />
                  <p className="text-sm font-medium text-slate-300">
                    Nenhuma carreira salva ainda
                  </p>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Crie seu perfil de treinador para escolher um clube real, começar desempregado ou fundar seu próprio clube.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {saveSlots.slice(0, 4).map((slot) => (
                    <div
                      key={slot.slotId}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B1117]/80 px-3.5 py-2.5 hover:border-slate-700 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onLoadSave(slot.slotId)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <p className="truncate text-sm font-semibold text-white">
                          {slot.saveName}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span className="truncate">{slot.clubName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums shrink-0">{formatDateBR(slot.currentDate)}</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadSave(slot.slotId)}
                        aria-label={`Abrir ${slot.saveName}`}
                        className="rounded-md p-2 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-slate-800 pt-4 space-y-2">
              <p className="text-xs font-semibold text-slate-300">
                Estrutura Disponível Nesta Etapa
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>8 países jogáveis</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>Criador de clube & kits</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>Temporada 2027</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <FolderOpen className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>Auto-save & Backup JSON</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-slate-800/70 px-6 py-4 lg:px-12 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <span>Football Manager Brasil · Temporada Inicial 2027</span>
        <span>Atletas gerados para completar elencos são identificados no jogo.</span>
      </footer>

      {/* Load / Manage Saves Modal */}
      {showLoadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-2xl rounded-xl border border-slate-800 bg-[#121A22] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="font-display text-2xl font-bold text-white">
                Gerenciar Carreiras Salvas
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowLoadModal(false);
                  setConfirmDeleteId(null);
                }}
                className="rounded-lg px-3 py-1.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                Fechar
              </button>
            </div>

            {saveSlots.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Nenhuma carreira encontrada no armazenamento local.
              </p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {saveSlots.map((slot) => (
                  <div
                    key={slot.slotId}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#0B1117] p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-white truncate">
                        {slot.saveName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>Treinador: {slot.coachName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{slot.clubName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{slot.season}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatDateBR(slot.currentDate)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleExportSlot(slot.slotId)}
                        title="Exportar backup JSON"
                        className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                      </button>

                      {confirmDeleteId === slot.slotId ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSave(slot.slotId);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
                        >
                          Confirmar Exclusão
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(slot.slotId)}
                          title="Excluir save"
                          className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:border-red-500/50 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setShowLoadModal(false);
                          onLoadSave(slot.slotId);
                        }}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                      >
                        Carregar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showDatabaseEditor && (
        <DatabaseEditorModal
          clubs={databaseClubs}
          players={databasePlayers}
          onDatabaseChanged={onDatabaseChanged}
          onClose={() => setShowDatabaseEditor(false)}
        />
      )}
    </div>
  );
};
