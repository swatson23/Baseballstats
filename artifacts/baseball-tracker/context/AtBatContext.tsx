import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type AtBatResult = "Hit" | "Out" | "Walk";
export type AtBatContext = "Practice" | "Game";
export type HitType = "Single" | "Double" | "Triple" | "Home Run";

export interface AtBat {
  id: string;
  date: string;
  season: string;
  game_id?: string;
  context: AtBatContext;
  result: AtBatResult;
  hit_type?: HitType;
}

export interface GameEntry {
  id: string;
  date: string;
  season: string;
  game_id: string;
  stolen_bases: number;
}

export interface HitBreakdown {
  singles: number;
  doubles: number;
  triples: number;
  homeRuns: number;
}

export interface ContextSlice {
  hits: number;
  walks: number;
  outs: number;
  atBats: number;
  onBase: number;
  avg: number;
  obp: number;
  slugging: number;
  hitBreakdown: HitBreakdown;
}

export interface SeasonStats {
  season: string;
  // overall
  hits: number;
  walks: number;
  outs: number;
  atBats: number;
  onBase: number;
  avg: number;
  obp: number;
  slugging: number;
  hitBreakdown: HitBreakdown;
  // context slices
  practice: ContextSlice;
  game: ContextSlice;
  // comparison
  improvement: number;
  stolenBases: number;
}

interface AtBatContextValue {
  atBats: AtBat[];
  games: GameEntry[];
  currentSeason: string;
  setCurrentSeason: (s: string) => void;
  currentContext: AtBatContext;
  setCurrentContext: (c: AtBatContext) => void;
  currentGameId: string;
  seasons: string[];
  addAtBat: (result: AtBatResult, hit_type?: HitType) => Promise<void>;
  updateAtBat: (id: string, updates: Partial<AtBat>) => Promise<void>;
  deleteAtBat: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
  getStats: (filterSeason?: string) => SeasonStats;
  allSeasonStats: SeasonStats[];
  addStolenBase: () => Promise<void>;
  currentGameStolenBases: number;
  loading: boolean;
}

const ATBATS_KEY = "@baseball_at_bats_v2";
const GAMES_KEY = "@baseball_games_v1";
const SEASON_KEY = "@baseball_current_season";
const CONTEXT_KEY = "@baseball_current_context";
const GAME_ID_KEY = "@baseball_current_game_id";

const defaultSeason = "2026 Spring";

function newGameId(): string {
  return "game-" + Date.now().toString() + Math.random().toString(36).substr(2, 6);
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function hitTypeToBase(ht?: HitType): number {
  if (ht === "Single") return 1;
  if (ht === "Double") return 2;
  if (ht === "Triple") return 3;
  if (ht === "Home Run") return 4;
  return 1;
}

function sliceStats(entries: AtBat[]): ContextSlice {
  const hits = entries.filter((e) => e.result === "Hit").length;
  const walks = entries.filter((e) => e.result === "Walk").length;
  const outs = entries.filter((e) => e.result === "Out").length;
  const atBats = hits + outs;
  const onBase = hits + walks;
  const avg = atBats > 0 ? hits / atBats : 0;
  const obp = atBats + walks > 0 ? onBase / (atBats + walks) : 0;

  const hitEntries = entries.filter((e) => e.result === "Hit");
  const totalBases = hitEntries.reduce((s, e) => s + hitTypeToBase(e.hit_type), 0);
  const slugging = atBats > 0 ? totalBases / atBats : 0;

  const hitBreakdown: HitBreakdown = {
    singles: hitEntries.filter((e) => e.hit_type === "Single").length,
    doubles: hitEntries.filter((e) => e.hit_type === "Double").length,
    triples: hitEntries.filter((e) => e.hit_type === "Triple").length,
    homeRuns: hitEntries.filter((e) => e.hit_type === "Home Run").length,
  };

  return { hits, walks, outs, atBats, onBase, avg, obp, slugging, hitBreakdown };
}

function computeStats(atBats: AtBat[], games: GameEntry[], season?: string): SeasonStats {
  const filtered = season ? atBats.filter((e) => e.season === season) : atBats;
  const filteredGames = season ? games.filter((g) => g.season === season) : games;

  const overall = sliceStats(filtered);
  const practice = sliceStats(filtered.filter((e) => e.context === "Practice"));
  const game = sliceStats(filtered.filter((e) => e.context === "Game"));
  const improvement = game.avg - practice.avg;
  const stolenBases = filteredGames.reduce((s, g) => s + g.stolen_bases, 0);

  return {
    season: season ?? "All Time",
    ...overall,
    practice,
    game,
    improvement,
    stolenBases,
  };
}

const AtBatCtx = createContext<AtBatContextValue | null>(null);

export function AtBatProvider({ children }: { children: React.ReactNode }) {
  const [atBats, setAtBats] = useState<AtBat[]>([]);
  const [games, setGames] = useState<GameEntry[]>([]);
  const [currentSeason, setCurrentSeasonState] = useState(defaultSeason);
  const [currentContext, setCurrentContextState] = useState<AtBatContext>("Game");
  const [currentGameId, setCurrentGameId] = useState<string>(() => newGameId());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [storedAbs, storedGames, storedSeason, storedCtx, storedGameId] =
          await Promise.all([
            AsyncStorage.getItem(ATBATS_KEY),
            AsyncStorage.getItem(GAMES_KEY),
            AsyncStorage.getItem(SEASON_KEY),
            AsyncStorage.getItem(CONTEXT_KEY),
            AsyncStorage.getItem(GAME_ID_KEY),
          ]);
        if (storedAbs) setAtBats(JSON.parse(storedAbs));
        if (storedGames) setGames(JSON.parse(storedGames));
        if (storedSeason) setCurrentSeasonState(storedSeason);
        if (storedCtx) setCurrentContextState(storedCtx as AtBatContext);
        if (storedGameId) setCurrentGameId(storedGameId);
      } catch (_) {}
      setLoading(false);
    }
    load();
  }, []);

  const persistAtBats = useCallback(async (entries: AtBat[]) => {
    await AsyncStorage.setItem(ATBATS_KEY, JSON.stringify(entries));
  }, []);

  const persistGames = useCallback(async (entries: GameEntry[]) => {
    await AsyncStorage.setItem(GAMES_KEY, JSON.stringify(entries));
  }, []);

  const setCurrentSeason = useCallback(async (s: string) => {
    setCurrentSeasonState(s);
    await AsyncStorage.setItem(SEASON_KEY, s);
  }, []);

  const setCurrentContext = useCallback(async (c: AtBatContext) => {
    setCurrentContextState(c);
    await AsyncStorage.setItem(CONTEXT_KEY, c);
    if (c === "Game") {
      const gid = newGameId();
      setCurrentGameId(gid);
      await AsyncStorage.setItem(GAME_ID_KEY, gid);
    }
  }, []);

  const addAtBat = useCallback(
    async (result: AtBatResult, hit_type?: HitType) => {
      const entry: AtBat = {
        id: generateId(),
        date: new Date().toISOString(),
        season: currentSeason,
        game_id: currentContext === "Game" ? currentGameId : undefined,
        context: currentContext,
        result,
        hit_type: result === "Hit" ? hit_type : undefined,
      };
      const updated = [entry, ...atBats];
      setAtBats(updated);
      await persistAtBats(updated);
    },
    [atBats, currentSeason, currentContext, currentGameId, persistAtBats]
  );

  const updateAtBat = useCallback(
    async (id: string, updates: Partial<AtBat>) => {
      const sanitized = { ...updates };
      if (sanitized.result && sanitized.result !== "Hit") {
        sanitized.hit_type = undefined;
      }
      const updated = atBats.map((e) =>
        e.id === id ? { ...e, ...sanitized } : e
      );
      setAtBats(updated);
      await persistAtBats(updated);
    },
    [atBats, persistAtBats]
  );

  const deleteAtBat = useCallback(
    async (id: string) => {
      const updated = atBats.filter((e) => e.id !== id);
      setAtBats(updated);
      await persistAtBats(updated);
    },
    [atBats, persistAtBats]
  );

  const addStolenBase = useCallback(async () => {
    if (currentContext !== "Game") return;
    const existing = games.find((g) => g.game_id === currentGameId);
    let updated: GameEntry[];
    if (existing) {
      updated = games.map((g) =>
        g.game_id === currentGameId
          ? { ...g, stolen_bases: g.stolen_bases + 1 }
          : g
      );
    } else {
      const newEntry: GameEntry = {
        id: generateId(),
        date: new Date().toISOString(),
        season: currentSeason,
        game_id: currentGameId,
        stolen_bases: 1,
      };
      updated = [newEntry, ...games];
    }
    setGames(updated);
    await persistGames(updated);
  }, [games, currentContext, currentGameId, currentSeason, persistGames]);

  const resetAll = useCallback(async () => {
    setAtBats([]);
    setGames([]);
    await Promise.all([
      AsyncStorage.removeItem(ATBATS_KEY),
      AsyncStorage.removeItem(GAMES_KEY),
    ]);
  }, []);

  const getStats = useCallback(
    (filterSeason?: string) => computeStats(atBats, games, filterSeason),
    [atBats, games]
  );

  const uniqueSeasons: string[] = Array.from(
    new Set([...atBats.map((e) => e.season), ...games.map((g) => g.season)])
  ).sort((a, b) => b.localeCompare(a));

  if (!uniqueSeasons.includes(currentSeason)) {
    uniqueSeasons.unshift(currentSeason);
  }

  const allSeasonStats: SeasonStats[] = Array.from(
    new Set([...atBats.map((e) => e.season), ...games.map((g) => g.season)])
  )
    .sort((a, b) => b.localeCompare(a))
    .map((s) => computeStats(atBats, games, s));

  const currentGameEntry = games.find((g) => g.game_id === currentGameId);
  const currentGameStolenBases = currentGameEntry?.stolen_bases ?? 0;

  return (
    <AtBatCtx.Provider
      value={{
        atBats,
        games,
        currentSeason,
        setCurrentSeason,
        currentContext,
        setCurrentContext,
        currentGameId,
        seasons: uniqueSeasons,
        addAtBat,
        updateAtBat,
        deleteAtBat,
        resetAll,
        getStats,
        allSeasonStats,
        addStolenBase,
        currentGameStolenBases,
        loading,
      }}
    >
      {children}
    </AtBatCtx.Provider>
  );
}

export function useAtBats() {
  const ctx = useContext(AtBatCtx);
  if (!ctx) throw new Error("useAtBats must be used within AtBatProvider");
  return ctx;
}
