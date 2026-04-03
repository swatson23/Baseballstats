import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type AtBatResult = "Hit" | "Out" | "Walk";

export interface AtBat {
  id: string;
  date: string;
  season: string;
  game?: string;
  result: AtBatResult;
}

export interface SeasonStats {
  season: string;
  hits: number;
  atBats: number;
  onBase: number;
  avg: number;
  obp: number;
}

interface AtBatContextValue {
  atBats: AtBat[];
  currentSeason: string;
  setCurrentSeason: (s: string) => void;
  seasons: string[];
  addAtBat: (result: AtBatResult) => Promise<void>;
  deleteAtBat: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
  getStats: (filterSeason?: string) => SeasonStats;
  allSeasonStats: SeasonStats[];
  loading: boolean;
}

const STORAGE_KEY = "@baseball_at_bats";
const SEASON_KEY = "@baseball_current_season";

const defaultSeason = "2026 Spring";

function computeStats(entries: AtBat[], season?: string): SeasonStats {
  const filtered = season
    ? entries.filter((e) => e.season === season)
    : entries;
  const hits = filtered.filter((e) => e.result === "Hit").length;
  const atBats = filtered.filter(
    (e) => e.result === "Hit" || e.result === "Out"
  ).length;
  const onBase = filtered.filter(
    (e) => e.result === "Hit" || e.result === "Walk"
  ).length;
  const totalPlateAppearances = filtered.length;
  const avg = atBats > 0 ? hits / atBats : 0;
  const obp = totalPlateAppearances > 0 ? onBase / totalPlateAppearances : 0;
  return {
    season: season ?? "All Time",
    hits,
    atBats,
    onBase,
    avg,
    obp,
  };
}

const AtBatContext = createContext<AtBatContextValue | null>(null);

export function AtBatProvider({ children }: { children: React.ReactNode }) {
  const [atBats, setAtBats] = useState<AtBat[]>([]);
  const [currentSeason, setCurrentSeasonState] = useState(defaultSeason);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [stored, storedSeason] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(SEASON_KEY),
        ]);
        if (stored) setAtBats(JSON.parse(stored));
        if (storedSeason) setCurrentSeasonState(storedSeason);
      } catch (_) {}
      setLoading(false);
    }
    load();
  }, []);

  const persist = useCallback(async (entries: AtBat[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, []);

  const setCurrentSeason = useCallback(async (s: string) => {
    setCurrentSeasonState(s);
    await AsyncStorage.setItem(SEASON_KEY, s);
  }, []);

  const addAtBat = useCallback(
    async (result: AtBatResult) => {
      const entry: AtBat = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        season: currentSeason,
        result,
      };
      const updated = [entry, ...atBats];
      setAtBats(updated);
      await persist(updated);
    },
    [atBats, currentSeason, persist]
  );

  const deleteAtBat = useCallback(
    async (id: string) => {
      const updated = atBats.filter((e) => e.id !== id);
      setAtBats(updated);
      await persist(updated);
    },
    [atBats, persist]
  );

  const resetAll = useCallback(async () => {
    setAtBats([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const getStats = useCallback(
    (filterSeason?: string) => computeStats(atBats, filterSeason),
    [atBats]
  );

  const seasons: string[] = Array.from(
    new Set(atBats.map((e) => e.season))
  ).sort((a, b) => b.localeCompare(a));

  if (!seasons.includes(currentSeason)) {
    seasons.unshift(currentSeason);
  }

  const allSeasonStats: SeasonStats[] = Array.from(
    new Set(atBats.map((e) => e.season))
  )
    .sort((a, b) => b.localeCompare(a))
    .map((s) => computeStats(atBats, s));

  return (
    <AtBatContext.Provider
      value={{
        atBats,
        currentSeason,
        setCurrentSeason,
        seasons,
        addAtBat,
        deleteAtBat,
        resetAll,
        getStats,
        allSeasonStats,
        loading,
      }}
    >
      {children}
    </AtBatContext.Provider>
  );
}

export function useAtBats() {
  const ctx = useContext(AtBatContext);
  if (!ctx) throw new Error("useAtBats must be used within AtBatProvider");
  return ctx;
}
