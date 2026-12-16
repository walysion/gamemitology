import { useState } from 'react';
import { CIVILIZATIONS } from './config/civilizations';
import { useGameEngine } from './hooks/useGameEngine';
import { supabase } from './lib/supabase';
import { TopResourceBar } from './components/layout/TopResourceBar';
import { LandingAuthGate } from './components/auth/LandingAuthGate';
import { CivilizationSelector } from './components/onboarding/CivilizationSelector';
import { ResourceFieldsGrid } from './components/village/ResourceFieldsGrid';
import { VillageCenterGrid } from './components/village/VillageCenterGrid';
import { ConstructionQueue } from './components/village/ConstructionQueue';
import { BuildingModal } from './components/village/BuildingModal';
import { NightWatchModal } from './components/village/NightWatchModal';
import { WorldMapView } from './components/map/WorldMapView';
import { BarracksView } from './components/military/BarracksView';
import { BattleReportsModal } from './components/military/BattleReportsModal';
import type { VillageBuilding } from './types/game';
import { Sprout, Castle, ShieldCheck, Swords, ScrollText } from 'lucide-react';

export function App() {
  const {
    userEmail,
    remoteVillages,
    refreshWorld,
    village,
    now,
    liveResources,
    rates,
    maxStorage,
    foundVillage,
    startUpgrade,
    trainUnits,
    launchExpedition,
    markReportsRead,
    updateNightShield,
    resetDemo,
  } = useGameEngine();

  const [guestMode, setGuestMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'fields' | 'center' | 'barracks' | 'map'>('fields');
  const [selectedBuilding, setSelectedBuilding] = useState<VillageBuilding | null>(null);
  const [showNightModal, setShowNightModal] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setGuestMode(false);
    resetDemo();
  };

  // PASO 1 OBLIGATORIO: Portada de Registro / Login con Google o Correo
  if (!userEmail && !guestMode) {
    return <LandingAuthGate onGuestDemo={() => setGuestMode(true)} />;
  }

  // PASO 2 OBLIGATORIO: Elegir Civilización Ancestral
  if (!village) {
    return (
      <CivilizationSelector
        onConfirm={foundVillage}
        userEmail={userEmail}
        onOpenAuth={handleLogout}
      />
    );
  }

  // PASO 3: Aldea y Mundo Activos
  const civConfig = CIVILIZATIONS[village.civilization];
  const queuedSlotIds = village.constructionQueue.map((t) => t.slotId);
  const citadelLevel = village.buildings.find((b) => b.type === 'citadel')?.level ?? 1;
  const barracksLevel = village.buildings.find((b) => b.type === 'barracks')?.level ?? 0;

  const totalGarrisonCount = Object.values(village.garrison ?? {}).reduce(
    (acc: number, n) => acc + (n ?? 0),
    0
  );
  const unreadReportsCount = (village.battleReports ?? []).filter((r) => r.unread).length;

  const startH = village.nightShieldHours.startHour;
  const endH = (startH + village.nightShieldHours.duration) % 24;
  const shieldLabel = `${startH.toString().padStart(2, '0')}:00 - ${endH
    .toString()
    .padStart(2, '0')}:00`;

  const handleOpenReports = () => {
    setShowReportsModal(true);
    markReportsRead();
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#131b31_0%,#090d16_65%)] text-slate-100">
      <TopResourceBar
        villageName={village.name}
        coordinates={village.coordinates}
        civilization={civConfig}
        resources={liveResources}
        rates={rates}
        maxStorage={maxStorage}
        userEmail={userEmail}
        onLogout={handleLogout}
        onReset={resetDemo}
      />

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap rounded-xl border border-slate-800 bg-slate-900/90 p-1 backdrop-blur-md">
            <button
              onClick={() => setActiveTab('fields')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                activeTab === 'fields'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sprout className="h-4 w-4" />
              Campos
            </button>
            <button
              onClick={() => setActiveTab('center')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                activeTab === 'center'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Castle className="h-4 w-4" />
              Ciudadela
            </button>
            <button
              onClick={() => setActiveTab('barracks')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                activeTab === 'barracks'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Swords className="h-4 w-4" />
              Cuartel y Ejército
              <span className="rounded-full bg-slate-800 px-2 py-0.2 text-xs text-slate-200">
                {totalGarrisonCount}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                activeTab === 'map'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Mapa Mundial
              {village.expeditions.length > 0 && (
                <span className="rounded-full bg-amber-400 px-1.5 py-0.2 text-[10px] font-bold text-slate-950">
                  {village.expeditions.length}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleOpenReports}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-950/25 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:border-amber-400"
            >
              <ScrollText className="h-4 w-4" />
              Crónicas ({village.battleReports.length})
              {unreadReportsCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                  +{unreadReportsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setShowNightModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/25 px-3.5 py-2 text-xs text-emerald-300 transition hover:border-emerald-400"
            >
              <ShieldCheck className="h-4 w-4" />
              Guardia: {shieldLabel}
            </button>
          </div>
        </div>

        <ConstructionQueue queue={village.constructionQueue} now={now} />

        {activeTab === 'fields' && (
          <ResourceFieldsGrid
            buildings={village.buildings}
            queuedSlotIds={queuedSlotIds}
            onSelectBuilding={setSelectedBuilding}
          />
        )}

        {activeTab === 'center' && (
          <VillageCenterGrid
            buildings={village.buildings}
            civilization={civConfig}
            queuedSlotIds={queuedSlotIds}
            onSelectBuilding={setSelectedBuilding}
          />
        )}

        {activeTab === 'barracks' && (
          <BarracksView
            civilization={civConfig}
            barracksLevel={barracksLevel}
            resources={liveResources}
            garrison={village.garrison}
            trainingQueue={village.trainingQueue}
            now={now}
            onTrainUnits={trainUnits}
          />
        )}

        {activeTab === 'map' && (
          <WorldMapView
            village={village}
            remoteVillages={remoteVillages}
            now={now}
            onRefreshWorld={refreshWorld}
            onLaunchExpedition={launchExpedition}
          />
        )}
      </main>

      {selectedBuilding && (
        <BuildingModal
          building={selectedBuilding}
          resources={liveResources}
          citadelLevel={citadelLevel}
          civilization={village.civilization}
          onClose={() => setSelectedBuilding(null)}
          onUpgrade={startUpgrade}
        />
      )}

      {showNightModal && (
        <NightWatchModal
          currentStartHour={village.nightShieldHours.startHour}
          duration={village.nightShieldHours.duration}
          onClose={() => setShowNightModal(false)}
          onSave={updateNightShield}
        />
      )}

      {showReportsModal && (
        <BattleReportsModal
          reports={village.battleReports}
          onClose={() => setShowReportsModal(false)}
        />
      )}
    </div>
  );
}

export default App;


