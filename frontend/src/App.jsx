import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import AuthOnboardingModal from './components/AuthOnboardingModal';
import Home from './pages/Home';
import Wardrobe from './pages/Wardrobe';
import OutfitGenerator from './pages/OutfitGenerator';
import CultureMode from './pages/CultureMode';
import Planner from './pages/Planner';
import SavedLooks from './pages/SavedLooks';
import CaseStudy from './pages/CaseStudy';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DEMO_WARDROBE } from './data/demoWardrobe';
import { checkHealth, apiFetchUserState, apiSaveUserState } from './api/client';
import {
  deriveUserPreferences,
  computeWardrobeInsights,
  generateSmartLocalOutfits,
  buildSmartNotifications,
} from './utils/wardrobeIntelligence';
import {
  getCachedWeather,
  detectBrowserWeather,
  fetchWeatherByCity,
} from './utils/weatherAutomation';

const INITIAL_FEEDBACK = { liked: [], disliked: [], wornHistory: [] };

export default function App() {
  const [wardrobe, setWardrobe] = useLocalStorage('vesh_wardrobe_v1', []);
  const [savedLooks, setSavedLooks] = useLocalStorage('vesh_saved_looks_v1', []);
  const [feedback, setFeedback] = useLocalStorage('vesh_feedback_v1', INITIAL_FEEDBACK);
  const [calendar, setCalendar] = useLocalStorage('vesh_calendar_v1', []);
  const [travelPlan, setTravelPlan] = useLocalStorage('vesh_travel_v1', null);
  const [dismissedNotifs, setDismissedNotifs] = useLocalStorage('vesh_dismissed_notifs_v1', []);
  const [accounts, setAccounts] = useLocalStorage('vesh_accounts_v1', []);
  const [currentUser, setCurrentUser] = useLocalStorage('vesh_current_user_v1', null);
  const [hasSeenWelcome, setHasSeenWelcome] = useLocalStorage('vesh_seen_welcome_v1', false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup');

  const [apiHealth, setApiHealth] = useState(null);
  const [weatherState, setWeatherState] = useState(() => getCachedWeather());
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const dbHydratedTokenRef = useRef(null);

  // Show Sign Up / Personal Style Setup automatically on first visit if not signed in
  useEffect(() => {
    if (!currentUser && !hasSeenWelcome) {
      setAuthModalMode('signup');
      setAuthModalOpen(true);
      setHasSeenWelcome(true);
    }
  }, [currentUser, hasSeenWelcome, setHasSeenWelcome]);

  // Hydrate authenticated user's wardrobe & state from PostgreSQL/SQLite backend
  useEffect(() => {
    const token = currentUser?.token;
    if (!token || dbHydratedTokenRef.current === token) return;
    let active = true;

    apiFetchUserState(token)
      .then((remote) => {
        if (!active) return;
        dbHydratedTokenRef.current = token;
        const remoteHasData =
          (remote.wardrobe && remote.wardrobe.length > 0) ||
          (remote.saved_looks && remote.saved_looks.length > 0);
        if (remoteHasData) {
          setWardrobe(remote.wardrobe || []);
          setSavedLooks(remote.saved_looks || []);
          setFeedback(remote.feedback || INITIAL_FEEDBACK);
          setCalendar(remote.calendar || []);
          setTravelPlan(remote.travel_plan || null);
        } else if (wardrobe.length > 0 || savedLooks.length > 0) {
          // Migrate existing local browser wardrobe into the backend DB on first signup/login
          apiSaveUserState(token, {
            wardrobe,
            saved_looks: savedLooks,
            feedback,
            calendar,
            travel_plan: travelPlan,
          }).catch(() => {});
        }
      })
      .catch(() => {
        // Keep localStorage state if backend is temporarily unreachable
      });

    return () => {
      active = false;
    };
  }, [currentUser?.token]);

  // Debounced auto-sync to PostgreSQL/SQLite whenever signed-in user updates data
  useEffect(() => {
    const token = currentUser?.token;
    if (!token || dbHydratedTokenRef.current !== token) return;
    const timer = setTimeout(() => {
      apiSaveUserState(token, {
        wardrobe,
        saved_looks: savedLooks,
        feedback,
        calendar,
        travel_plan: travelPlan,
      }).catch(() => {});
    }, 900);
    return () => clearTimeout(timer);
  }, [currentUser?.token, wardrobe, savedLooks, feedback, calendar, travelPlan]);

  useEffect(() => {
    let active = true;
    checkHealth()
      .then((data) => {
        if (active) setApiHealth(data);
      })
      .catch(() => {
        if (active) setApiHealth({ status: 'offline', ai_configured: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const isDemoMode = wardrobe.some((item) => item.isDemo);

  const preferences = useMemo(() => {
    const derived = deriveUserPreferences(wardrobe, feedback, savedLooks);
    return {
      ...derived,
      fashion_category: currentUser?.fashionCategory || 'All',
    };
  }, [wardrobe, feedback, savedLooks, currentUser?.fashionCategory]);

  const insights = useMemo(
    () => computeWardrobeInsights(wardrobe, feedback, savedLooks),
    [wardrobe, feedback, savedLooks]
  );

  const wearCountMap = useMemo(() => {
    const map = new Map();
    for (const entry of feedback?.wornHistory || []) {
      for (const id of entry.item_ids || []) {
        map.set(id, (map.get(id) || 0) + 1);
      }
    }
    return map;
  }, [feedback?.wornHistory]);

  const todayPick = useMemo(() => {
    if (wardrobe.length < 2) return null;
    const picks = generateSmartLocalOutfits(wardrobe, {
      context: 'Casual',
      occasion: 'Today',
      weather: weatherState?.veshWeather || 'Mild Evening',
      mood: 'Effortless & Minimal',
      preferences,
      count: 1,
    });
    return picks[0] || null;
  }, [wardrobe, weatherState?.veshWeather, preferences]);

  const notifications = useMemo(
    () =>
      buildSmartNotifications({
        wardrobe,
        calendar,
        insights,
        weatherState,
        todayPick,
        dismissedIds: dismissedNotifs,
      }),
    [wardrobe, calendar, insights, weatherState, todayPick, dismissedNotifs]
  );

  const handleSyncBrowserWeather = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const data = await detectBrowserWeather();
      setWeatherState(data);
    } catch (err) {
      setWeatherError(err.message);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const handleSyncCityWeather = useCallback(async (city) => {
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const data = await fetchWeatherByCity(city);
      setWeatherState(data);
    } catch (err) {
      setWeatherError(err.message);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const handleEnableDemo = useCallback(() => {
    setWardrobe((prev) => {
      const existingIds = new Set(prev.map((i) => i.id));
      const toAdd = DEMO_WARDROBE.filter((d) => !existingIds.has(d.id));
      return [...toAdd, ...prev];
    });
  }, [setWardrobe]);

  const handleToggleDemo = useCallback(() => {
    if (isDemoMode) {
      setWardrobe((prev) => prev.filter((item) => !item.isDemo));
    } else {
      handleEnableDemo();
    }
  }, [isDemoMode, setWardrobe, handleEnableDemo]);

  const handleAddItem = useCallback(
    (item) => {
      setWardrobe((prev) => [item, ...prev]);
    },
    [setWardrobe]
  );

  const handleUpdateItem = useCallback(
    (id, patch) => {
      setWardrobe((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
    },
    [setWardrobe]
  );

  const handleDeleteItem = useCallback(
    (id) => {
      setWardrobe((prev) => prev.filter((item) => item.id !== id));
    },
    [setWardrobe]
  );

  const handleClearWardrobe = useCallback(() => {
    setWardrobe([]);
    setCalendar([]);
  }, [setWardrobe, setCalendar]);

  const handleSaveLook = useCallback(
    (look) => {
      setSavedLooks((prev) => [look, ...prev]);
    },
    [setSavedLooks]
  );

  const handleRemoveLook = useCallback(
    (savedId) => {
      setSavedLooks((prev) => prev.filter((l) => l.savedId !== savedId));
    },
    [setSavedLooks]
  );

  const handleClearSaved = useCallback(() => {
    setSavedLooks([]);
  }, [setSavedLooks]);

  const handleLikeLook = useCallback(
    (outfit) => {
      setFeedback((prev) => {
        const key = [...(outfit.item_ids || [])].sort().join('|');
        const exists = (prev.liked || []).some(
          (l) => [...(l.item_ids || [])].sort().join('|') === key
        );
        if (exists) return prev;
        return {
          ...prev,
          liked: [
            { title: outfit.title, item_ids: outfit.item_ids, at: new Date().toISOString() },
            ...(prev.liked || []),
          ].slice(0, 40),
        };
      });
    },
    [setFeedback]
  );

  const handleDislikeLook = useCallback(
    (outfit) => {
      setFeedback((prev) => ({
        ...prev,
        disliked: [
          { title: outfit.title, item_ids: outfit.item_ids, at: new Date().toISOString() },
          ...(prev.disliked || []),
        ].slice(0, 40),
      }));
    },
    [setFeedback]
  );

  const handleMarkWorn = useCallback(
    (outfit, occasion = 'Everyday') => {
      setFeedback((prev) => ({
        ...prev,
        wornHistory: [
          {
            id: `worn-${Date.now()}`,
            outfitTitle: outfit.title,
            item_ids: outfit.item_ids || [],
            occasion,
            wornAt: new Date().toISOString(),
          },
          ...(prev.wornHistory || []),
        ].slice(0, 100),
      }));
    },
    [setFeedback]
  );

  const handleDismissNotification = useCallback(
    (id) => {
      setDismissedNotifs((prev) => (prev.includes(id) ? prev : [...prev, id]));
    },
    [setDismissedNotifs]
  );

  const handleOpenAuth = useCallback(() => {
    setAuthModalMode(currentUser ? 'style-edit' : 'signup');
    setAuthModalOpen(true);
  }, [currentUser]);

  const handleRegisterAccount = useCallback(
    (newUser) => {
      setAccounts((prev) => {
        const filtered = prev.filter((a) => a.email !== newUser.email);
        return [newUser, ...filtered];
      });
      setCurrentUser(newUser);
    },
    [setAccounts, setCurrentUser]
  );

  const handleLoginAccount = useCallback(
    (user) => {
      setCurrentUser(user);
    },
    [setCurrentUser]
  );

  const handleUpdateFashionCategory = useCallback(
    (fashionCategory) => {
      if (!currentUser) return;
      const updated = { ...currentUser, fashionCategory };
      setCurrentUser(updated);
      setAccounts((prev) =>
        prev.map((a) => (a.email === updated.email ? updated : a))
      );
    },
    [currentUser, setCurrentUser, setAccounts]
  );

  const handleSignOut = useCallback(() => {
    setCurrentUser(null);
  }, [setCurrentUser]);

  return (
    <BrowserRouter>
      <AuthOnboardingModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        currentUser={currentUser}
        accounts={accounts}
        onClose={() => setAuthModalOpen(false)}
        onRegisterAccount={handleRegisterAccount}
        onLoginAccount={handleLoginAccount}
        onUpdateFashionCategory={handleUpdateFashionCategory}
        onSignOut={handleSignOut}
      />
      <Layout
        wardrobeCount={wardrobe.length}
        savedCount={savedLooks.length}
        isDemoMode={isDemoMode}
        onToggleDemo={handleToggleDemo}
        apiHealth={apiHealth}
        notifications={notifications}
        onDismissNotification={handleDismissNotification}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
      >
        <Routes>
          <Route
            path="/"
            element={
              <Home
                wardrobe={wardrobe}
                wardrobeCount={wardrobe.length}
                savedCount={savedLooks.length}
                todayPick={todayPick}
                weatherState={weatherState}
                insights={insights}
                isDemoMode={isDemoMode}
                onEnableDemo={handleEnableDemo}
                onMarkWorn={handleMarkWorn}
                onSaveLook={handleSaveLook}
              />
            }
          />
          <Route
            path="/wardrobe"
            element={
              <Wardrobe
                wardrobe={wardrobe}
                wearCountMap={wearCountMap}
                preferences={preferences}
                onAddItem={handleAddItem}
                onUpdateItem={handleUpdateItem}
                onDeleteItem={handleDeleteItem}
                onClearWardrobe={handleClearWardrobe}
                onSaveLook={handleSaveLook}
                isDemoMode={isDemoMode}
                onEnableDemo={handleEnableDemo}
              />
            }
          />
          <Route
            path="/outfits"
            element={
              <OutfitGenerator
                wardrobe={wardrobe}
                savedLooks={savedLooks}
                feedback={feedback}
                preferences={preferences}
                weatherState={weatherState}
                onSyncBrowserWeather={handleSyncBrowserWeather}
                onSyncCityWeather={handleSyncCityWeather}
                weatherLoading={weatherLoading}
                weatherError={weatherError}
                onSaveLook={handleSaveLook}
                onLikeLook={handleLikeLook}
                onDislikeLook={handleDislikeLook}
                onMarkWorn={handleMarkWorn}
                onEnableDemo={handleEnableDemo}
              />
            }
          />
          <Route
            path="/culture"
            element={
              <CultureMode
                wardrobe={wardrobe}
                savedLooks={savedLooks}
                feedback={feedback}
                preferences={preferences}
                onSaveLook={handleSaveLook}
                onLikeLook={handleLikeLook}
                onDislikeLook={handleDislikeLook}
                onMarkWorn={handleMarkWorn}
                onEnableDemo={handleEnableDemo}
              />
            }
          />
          <Route
            path="/planner"
            element={
              <Planner
                wardrobe={wardrobe}
                calendar={calendar}
                setCalendar={setCalendar}
                insights={insights}
                preferences={preferences}
                weatherState={weatherState}
                travelPlan={travelPlan}
                setTravelPlan={setTravelPlan}
                onMarkWorn={handleMarkWorn}
                onSaveLook={handleSaveLook}
                onEnableDemo={handleEnableDemo}
              />
            }
          />
          <Route
            path="/saved"
            element={
              <SavedLooks
                wardrobe={wardrobe}
                savedLooks={savedLooks}
                onRemoveLook={handleRemoveLook}
                onClearSaved={handleClearSaved}
              />
            }
          />
          <Route path="/case-study" element={<CaseStudy />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
