import React, { useEffect, useId, useRef, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthView } from './components/AuthView';
import { Header, AppTab } from './components/Header';
import { WelcomeLoader } from './components/WelcomeLoader';
import { DecidoLoader } from './components/DecidoLoader';
import { DecideFlow } from './components/DecideFlow';
import { RecommendationCard } from './components/RecommendationCard';
import { AcceptedTicketView } from './components/AcceptedTicketView';
import { HistoryView } from './components/HistoryView';
import { FoodCategory, FoodPreference, RecommendationResult } from './types/food';
import { availableCampusItems } from './data/campusDirectory';
import { getRecommendation } from './services/recommendationEngine';
import { getHistory, saveDecision, removeDecision, clearAllHistory, subscribeToUserDecisions } from './services/historyService';
import { getPreferences, savePreferences } from './services/preferencesService';
import { useMobileViewport } from './hooks/useMobileViewport';
const StatsView = React.lazy(() => import('./components/StatsView').then(module => ({default:module.StatsView})));
const SettingsView = React.lazy(() => import('./components/SettingsView').then(module => ({default:module.SettingsView})));
const MapProvider = React.lazy(() => import('./components/MapProvider'));

function DecisionAlert({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);

  return (
    <dialog ref={dialog} className="confirm-dialog decision-alert" role="alertdialog"
      aria-labelledby={id + '-title'} aria-describedby={id + '-message'}
      onCancel={event => { event.preventDefault(); onDismiss(); }}>
      <h2 id={id + '-title'}>Check Your Choices</h2>
      <p id={id + '-message'}>{message}</p>
      <button type="button" className="primary" onClick={onDismiss} autoFocus>OK</button>
    </dialog>
  );
}

function SessionApp() {
  const { user } = useAuth();
  const [tab, setTab] = useState<AppTab>('decide');
  const [view, setView] = useState<'form' | 'result' | 'saved'>('form');
  const [preferences, setPreferences] = useState(getPreferences);
  const [history, setHistory] = useState(getHistory);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [request, setRequest] = useState({ category: 'food' as FoodCategory, budget: 10, preference: 'anything' as FoodPreference });
  const [excluded, setExcluded] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [syncMessage, setSyncMessage] = useState('');
  const [storageMessage, setStorageMessage] = useState('');
  const [ready, setReady] = useState(Boolean(user?.isGuest));
  const [syncFailed, setSyncFailed] = useState(false);
  const [syncAttempt, setSyncAttempt] = useState(0);
  const saveLock = useRef(false);
  const title = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!user || user.isGuest) return;
    setSyncFailed(false); setReady(false);
    return subscribeToUserDecisions(user.uid, records => { setHistory(records);setReady(true);setSyncFailed(false);setSyncMessage(''); });
  }, [user?.uid, syncAttempt]);
  useEffect(() => {
    const sync = () => {setSyncMessage('Your history could not sync. Check your connection and retry.');setSyncFailed(true);};
    const storage = () => setStorageMessage('Browser storage is unavailable. Changes will only last until you close this page.');
    window.addEventListener('decido-sync-error', sync);
    window.addEventListener('decido-storage-warning', storage);
    return () => {window.removeEventListener('decido-sync-error', sync);window.removeEventListener('decido-storage-warning', storage);};
  }, []);
  useEffect(() => { title.current?.focus({preventScroll:true}); window.scrollTo(0,0); }, [tab]);
  function decide(category: FoodCategory, budget: number, preference: FoodPreference) {
    const next = {category,budget,preference};
    const pick = getRecommendation({...next,campusId:preferences.campusId}, availableCampusItems());
    setRequest(next);setMessage('');saveLock.current=false;
    if (!pick) {setMessage('No listed options match your choices during published menu hours. Try another category, budget or time.');return;}
    setResult(pick);setExcluded([pick.item.id]);setView('result');
  }
  function another() {
    const pick=getRecommendation({...request,campusId:preferences.campusId,excludeItemIds:excluded}, availableCampusItems());
    if (!pick) {setMessage('You’ve seen all the options that fit. Change your choices to look again.');return;}
    setResult(pick);setExcluded(ids=>[...ids,pick.item.id]);
  }
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to Content</a>
    <Header activeTab={tab} setActiveTab={setTab} campusName="UTAR Sungai Long" />
    <main id="main-content" ref={title} tabIndex={-1} className="app-main">
      {storageMessage && <p role="status" className="notice">{storageMessage}</p>}
      {syncMessage && <div role="status" className="notice">{syncMessage} <button className="text-button" onClick={() => setSyncAttempt(n=>n+1)}>Retry Sync</button></div>}
      {message && <DecisionAlert message={message} onDismiss={() => setMessage('')} />}
      {!ready && !user?.isGuest ? <section className="surface">{syncFailed ? <><h1>Could Not Load Your History</h1><p className="muted">Check your connection, then choose Retry Sync above.</p></> : <DecidoLoader label="Loading your history…" />}</section> : <>
      {tab==='decide' && (view==='form' ? <DecideFlow initialSelection={result ? request : undefined} onDecide={decide} defaultBudgets={{food:preferences.defaultBudgetFood,drink:preferences.defaultBudgetDrink,dessert:preferences.defaultBudgetDessert}} /> : result && (view==='saved' ?
        <AcceptedTicketView item={result.item} budget={request.budget} onDecideAnother={()=>{setView('form');setMessage('');}} onViewHistory={()=>setTab('history')} /> :
        <RecommendationCard result={result} budget={request.budget} onTryAnother={another} onBackToEdit={()=>{setView('form');setMessage('');}} isAccepted={false} onAccept={(item, reason)=>{
          if (saveLock.current) return;
          if (!availableCampusItems().some(candidate => candidate.id === item.id)) {
            setView('form');
            setMessage('This shop is outside its published menu hours. Find another suggestion.');
            return;
          }
          saveLock.current = true;
          saveDecision(item,reason);setHistory(getHistory());setView('saved');setMessage('');
        }} />))}
      {tab==='history' && <HistoryView history={history} onRemoveItem={id=>setHistory(removeDecision(id))} onClearAll={async()=>{await clearAllHistory();setHistory(getHistory());}} onResetSeed={()=>{}} />}
      <React.Suspense fallback={<DecidoLoader />}>
      {tab==='stats' && <StatsView history={history} onGoToDecide={()=>setTab('decide')} onResetSeed={()=>{}} />}
      {tab==='settings' && <SettingsView preferences={preferences} onUpdatePreferences={updates=>{
        setPreferences(savePreferences(updates));setResult(null);setView('form');setExcluded([]);
      }} onResetSeedHistory={()=>{}} />}
      </React.Suspense>
      </>}
    </main>
    <footer className="app-footer">Made for the “what should we eat?” moments.</footer>
  </div>;
}
function AuthenticatedApp() {
  const {user,loading}=useAuth();
  const [introFinished, setIntroFinished] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    if (introFinished) return;
    const timeout = window.setTimeout(() => setIntroFinished(true), 650);
    return () => window.clearTimeout(timeout);
  }, [introFinished]);
  if (loading || (!user && !introFinished)) return <main className="welcome-loading-page"><WelcomeLoader /></main>;
  return user ? <SessionApp key={user.uid} /> : <AuthView />;
}
export default function App() {
  useMobileViewport();
  const content=<AuthProvider><AuthenticatedApp /></AuthProvider>;
  const mapsKey=import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  return mapsKey ? <React.Suspense fallback={<main className="welcome-loading-page"><WelcomeLoader /></main>}><MapProvider apiKey={mapsKey}>{content}</MapProvider></React.Suspense> : content;
}
