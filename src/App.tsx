import { useRef, useState } from 'react';
import type { Participant } from './types/tournament';
import { useTournament } from './hooks/useTournament';
import { ParticipantForm } from './components/ParticipantInput/ParticipantForm';
import { BulkAdd } from './components/ParticipantInput/BulkAdd';
import { ParticipantList } from './components/ParticipantInput/ParticipantList';
import { BracketContainer } from './components/Bracket/BracketContainer';
import { AdminControls } from './components/Admin/AdminControls';
import { Trophy, Users, Layout } from 'lucide-react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { ZoomControls } from './components/Bracket/ZoomControls';
import { Dashboard } from './components/Dashboard/Dashboard';

function App() {
  const {
    state,
    tournaments,
    currentId,
    createTournament,
    deleteTournament,
    loadTournament,
    addParticipant,
    removeParticipant,
    setParticipants,
    startTournament,
    resetTournament,
    updateSettings,
    updateName,
    advanceTeam,
    updateMatchNotes,
    toggleLock,
    importTournament,
    applyBracketFix,
    closeTournament,
  } = useTournament();

  const [zoom, setZoom] = useState(100);
  const bracketRef = useRef<HTMLDivElement>(null);

  const handleExportPNG = async () => {
    if (bracketRef.current === null) return;
    try {
      const dataUrl = await toPng(bracketRef.current, { cacheBust: true, backgroundColor: '#0f1923' });
      const link = document.createElement('a');
      link.download = `${state.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  const handleExportPDF = async () => {
    if (bracketRef.current === null) return;
    try {
      const dataUrl = await toPng(bracketRef.current, { cacheBust: true, backgroundColor: '#0f1923' });
      const pdf = new jsPDF('l', 'px', [bracketRef.current.scrollWidth, bracketRef.current.scrollHeight]);
      pdf.addImage(dataUrl, 'PNG', 0, 0, bracketRef.current.scrollWidth, bracketRef.current.scrollHeight);
      pdf.save(`${state.name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } catch (err) {
      console.error('PDF Export failed', err);
    }
  };

  const handleExportJSON = () => {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.name.toLowerCase().replace(/\s+/g, '-')}-backup.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (re) => {
        try {
          const content = re.target?.result as string;
          const parsed = JSON.parse(content);
          if (parsed && typeof parsed === 'object') {
            importTournament(parsed);
          }
        } catch (err) {
          console.error('Import failed', err);
          alert('Invalid backup file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleAddBulk = (names: string[]) => {
    const existingNames = new Set(state.participants.map((p: Participant) => p.name.toLowerCase()));
    const newParticipants = names
      .filter(name => !existingNames.has(name.toLowerCase()))
      .map(name => ({
        id: crypto.randomUUID(),
        name: name.trim()
      }));
    
    setParticipants([...state.participants, ...newParticipants]);
  };

  return (
    <div className="min-h-screen bg-valorant-dark text-valorant-light flex flex-col font-outfit selection:bg-valorant-red/30 selection:text-white">
      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-valorant-red/[0.05] to-transparent" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1624138784614-87fd1b6528f2?q=80&w=2000')] bg-cover bg-center opacity-5 grayscale mix-blend-overlay" />
      </div>

      {/* Main Navigation Bar */}
      <header className={`sticky top-0 z-50 bg-valorant-dark/80 backdrop-blur-xl border-b border-white/5 py-4 transition-all duration-300 ${currentId ? 'px-6' : 'px-8 lg:px-12'}`}>
        <div className={`mx-auto flex items-center justify-between transition-all duration-300 ${currentId ? 'max-w-[1800px]' : 'max-w-6xl'}`}>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 group cursor-pointer" onClick={closeTournament}>
              <div className="flex flex-col items-start justify-center">
                <span className="text-3xl font-[900] font-omni-rounded tracking-wide text-valorant-red leading-none">OMNI</span>
                <span className="text-[0.65rem] font-bold tracking-[0.4em] text-white leading-none ml-1 mt-1">BRACKET PRO</span>
              </div>
            </div>
            
            {currentId && (
              <div className="flex items-center gap-4 pl-6 border-l border-white/10">
                <input
                  type="text"
                  value={state.name}
                  onChange={(e) => updateName(e.target.value)}
                  className="bg-transparent text-xl font-black uppercase tracking-tight text-white/80 focus:text-white focus:outline-none transition-colors w-[300px]"
                  placeholder="Enter Tournament Name"
                  disabled={state.isLocked}
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            {currentId && <ZoomControls zoom={zoom} onZoomChange={setZoom} />}
            {currentId && (
              <button
                onClick={closeTournament}
                className="px-4 py-2 border border-white/10 text-white/40 hover:text-white hover:border-white/40 transition-all font-black uppercase text-[10px] tracking-widest"
              >
                Back to Library
              </button>
            )}
          </div>
        </div>
      </header>

      {/* View Logic */}
      {!currentId ? (
        <Dashboard 
          tournaments={tournaments}
          onCreateNew={createTournament}
          onSelect={loadTournament}
          onDelete={deleteTournament}
        />
      ) : (
        <main className="flex-1 flex flex-col p-6 lg:p-8 space-y-8 animate-in fade-in duration-700">
          <div className="max-w-[1800px] mx-auto w-full space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
              {/* Left Panel: Setup */}
              <aside className="lg:col-span-1 space-y-6">
                <section className="space-y-6">
                  <div className="flex items-center gap-3">
                    <Users className="text-valorant-red" size={24} />
                    <h2 className="text-xl font-black uppercase tracking-tight">Participants</h2>
                  </div>
                  
                  <div className="v-panel p-6 border-white/5 space-y-6">
                    <div className="space-y-4">
                      <ParticipantForm onAdd={addParticipant} disabled={state.isLocked} />
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5" /></div>
                        <div className="relative flex justify-center text-[10px] uppercase font-black"><span className="bg-valorant-surface px-2 text-white/20">OR BULK ADD</span></div>
                      </div>
                      <BulkAdd onAddBulk={handleAddBulk} disabled={state.isLocked} />
                    </div>

                    <div className="pt-6 border-t border-white/5">
                      <ParticipantList 
                        participants={state.participants} 
                        onRemove={removeParticipant} 
                        disabled={state.isLocked}
                      />
                    </div>
                  </div>
                </section>

                <section className="v-panel p-6 border-white/5 space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Layout className="text-valorant-gold" size={20} />
                    <h2 className="text-lg font-black uppercase tracking-tight">Format Settings</h2>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Matching Method</label>
                      <select 
                        value={state.settings.type}
                        onChange={(e) => updateSettings({ type: e.target.value as 'seed' | 'random' })}
                        className="w-full bg-valorant-dark border border-white/10 p-3 text-xs font-black uppercase tracking-widest focus:border-valorant-red outline-none transition-all"
                        disabled={state.isLocked}
                      >
                        <option value="seed">Knockout (Seed)</option>
                        <option value="random">Knockout (Random)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Tournament Format</label>
                      <select 
                        value={state.settings.format}
                        onChange={(e) => updateSettings({ format: e.target.value as 'single' | 'double' })}
                        className="w-full bg-valorant-dark border border-white/10 p-3 text-xs font-black uppercase tracking-widest focus:border-valorant-red outline-none transition-all"
                        disabled={state.isLocked}
                      >
                        <option value="single">Single Elimination</option>
                        <option value="double">Double Elimination</option>
                      </select>
                    </div>

                    {state.status === 'setup' && (
                      <button
                        onClick={startTournament}
                        disabled={state.participants.length < 2}
                        className="w-full relative group bg-valorant-red disabled:bg-white/5 disabled:text-white/20 text-white font-black uppercase py-4 tracking-widest transition-all overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-0 transition-transform" />
                        <span className="relative">Generate Bracket</span>
                      </button>
                    )}
                  </div>
                </section>
              </aside>

              {/* Right Panel: Bracket */}
              <div className="lg:col-span-3 space-y-6">
                {state.status === 'setup' ? (
                  <div className="v-panel p-32 flex flex-col items-center justify-center text-center space-y-8 border-dashed border-white/10">
                    <div className="w-24 h-24 bg-white/5 border border-white/10 flex items-center justify-center rotate-45">
                      <Layout className="-rotate-45 text-white/20" size={40} />
                    </div>
                    <div className="space-y-3">
                      <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white/40">Tactical Setup</h2>
                      <p className="text-white/20 uppercase text-[10px] font-bold tracking-[0.4em] max-w-xs leading-relaxed">
                        Deploy your participants and configure format to generate the tactical field.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <AdminControls 
                      isLocked={state.isLocked} 
                      onToggleLock={toggleLock}
                      onReset={resetTournament}
                      onExportPNG={handleExportPNG}
                      onExportPDF={handleExportPDF}
                      onExportJSON={handleExportJSON}
                      onImportJSON={handleImportJSON}
                      onApplyFix={applyBracketFix}
                      participantCount={state.participants.length}
                      status={state.status}
                    />

                    <div 
                      ref={bracketRef}
                      className="v-panel bg-valorant-surface/40 overflow-hidden h-fit flex flex-col relative"
                    >
                      <div className="p-4 border-b border-white/5 flex items-center justify-between sticky top-0 bg-valorant-surface/90 backdrop-blur-md z-30">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-valorant-red animate-pulse" />
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">LIVE TACTICAL FIELD</span>
                        </div>
                        {state.status === 'completed' && (
                          <div className="flex items-center gap-3 text-valorant-gold">
                            <Trophy size={16} />
                            <span className="text-xs font-black uppercase tracking-widest">Operation Complete</span>
                          </div>
                        )}
                        <div className="w-20" /> {/* Spacer */}
                      </div>

                      <BracketContainer 
                        rounds={state.rounds} 
                        onAdvanceTeam={advanceTeam}
                        onUpdateMatchNotes={updateMatchNotes}
                        zoom={zoom}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Global CSS for scrollbars */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 70, 85, 0.2);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 70, 85, 0.4);
        }
      `}</style>
    </div>
  );
}

export default App;
