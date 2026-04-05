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

export type HitSubType = "Single" | "Double" | "Triple" | "Home Run";
export type WalkSubType = "Walk" | "Intentional Walk" | "Hit By Pitch";
export type OutSubType =
  | "Strikeout"
  | "Ground Out"
  | "Fly Out"
  | "Line Out"
  | "Pop Out"
  | "Double Play"
  | "Fielder's Choice";
export type SubType = HitSubType | WalkSubType | OutSubType;

export const HIT_SUB_TYPES: HitSubType[] = ["Single", "Double", "Triple", "Home Run"];
export const WALK_SUB_TYPES: WalkSubType[] = ["Walk", "Intentional Walk", "Hit By Pitch"];
export const OUT_SUB_TYPES: OutSubType[] = [
  "Strikeout",
  "Ground Out",
  "Fly Out",
  "Line Out",
  "Pop Out",
  "Double Play",
  "Fielder's Choice",
];

export function getSubTypesForResult(result: AtBatResult): SubType[] {
  if (result === "Hit") return HIT_SUB_TYPES;
  if (result === "Walk") return WALK_SUB_TYPES;
  return OUT_SUB_TYPES;
}

export interface AtBat {
  id: string;
  date: string;
  season: string;
  game_id?: string;
  context: AtBatContext;
  result: AtBatResult;
  sub_type: SubType;
  /** @deprecated kept for migration only */
  hit_type?: string;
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

export interface WalkBreakdown {
  walks: number;
  intentionalWalks: number;
  hitByPitch: number;
}

export interface OutBreakdown {
  strikeouts: number;
  groundOuts: number;
  flyOuts: number;
  lineOuts: number;
  popOuts: number;
  doublePlays: number;
  fieldersChoices: number;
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
  walkBreakdown: WalkBreakdown;
  outBreakdown: OutBreakdown;
}

export interface SeasonStats {
  season: string;
  hits: number;
  walks: number;
  outs: number;
  atBats: number;
  onBase: number;
  avg: number;
  obp: number;
  slugging: number;
  hitBreakdown: HitBreakdown;
  walkBreakdown: WalkBreakdown;
  outBreakdown: OutBreakdown;
  practice: ContextSlice;
  game: ContextSlice;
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
  addAtBat: (result: AtBatResult, sub_type: SubType) => Promise<void>;
  updateAtBat: (id: string, updates: Partial<AtBat>) => Promise<void>;
  deleteAtBat: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
  getStats: (filterSeason?: string) => SeasonStats;
  allSeasonStats: SeasonStats[];
  addStolenBase: () => Promise<void>;
  currentGameStolenBases: number;
  loading: boolean;
}

const ATBATS_KEY = "@baseball_at_bats_v3";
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

function hitSubTypeToBase(st: SubType): number {
  if (st === "Single") return 1;
  if (st === "Double") return 2;
  if (st === "Triple") return 3;
  if (st === "Home Run") return 4;
  return 1;
}

function migrateAtBat(raw: any): AtBat {
  const entry = { ...raw } as any;
  if (!entry.sub_type && entry.hit_type) {
    entry.sub_type = entry.hit_type;
  }
  if (!entry.sub_type) {
    if (entry.result === "Hit") entry.sub_type = "Single";
    else if (entry.result === "Walk") entry.sub_type = "Walk";
    else entry.sub_type = "Strikeout";
  }
  return entry as AtBat;
}

function sliceStats(entries: AtBat[]): ContextSlice {
  const hitEntries = entries.filter((e) => e.result === "Hit");
  const walkEntries = entries.filter((e) => e.result === "Walk");
  const outEntries = entries.filter((e) => e.result === "Out");

  const hits = hitEntries.length;
  const walks = walkEntries.length;
  const outs = outEntries.length;
  const atBats = hits + outs;
  const onBase = hits + walks;
  const avg = atBats > 0 ? hits / atBats : 0;
  const obp = atBats + walks > 0 ? onBase / (atBats + walks) : 0;

  const totalBases = hitEntries.reduce((s, e) => s + hitSubTypeToBase(e.sub_type), 0);
  const slugging = atBats > 0 ? totalBases / atBats : 0;

  const hitBreakdown: HitBreakdown = {
    singles: hitEntries.filter((e) => e.sub_type === "Single").length,
    doubles: hitEntries.filter((e) => e.sub_type === "Double").length,
    triples: hitEntries.filter((e) => e.sub_type === "Triple").length,
    homeRuns: hitEntries.filter((e) => e.sub_type === "Home Run").length,
  };

  const walkBreakdown: WalkBreakdown = {
    walks: walkEntries.filter((e) => e.sub_type === "Walk").length,
    intentionalWalks: walkEntries.filter((e) => e.sub_type === "Intentional Walk").length,
    hitByPitch: walkEntries.filter((e) => e.sub_type === "Hit By Pitch").length,
  };

  const outBreakdown: OutBreakdown = {
    strikeouts: outEntries.filter((e) => e.sub_type === "Strikeout").length,
    groundOuts: outEntries.filter((e) => e.sub_type === "Ground Out").length,
    flyOuts: outEntries.filter((e) => e.sub_type === "Fly Out").length,
    lineOuts: outEntries.filter((e) => e.sub_type === "Line Out").length,
    popOuts: outEntries.filter((e) => e.sub_type === "Pop Out").length,
    doublePlays: outEntries.filter((e) => e.sub_type === "Double Play").length,
    fieldersChoices: outEntries.filter((e) => e.sub_type === "Fielder's Choice").length,
  };

  return { hits, walks, outs, atBats, onBase, avg, obp, slugging, hitBreakdown, walkBreakdown, outBreakdown };
}

function computeStats(atBats: AtBat[], games: GameEntry[], season?: string): SeasonStats {
  const filtered = season ? atBats.filter((e) => e.season === season) : atBats;
  const filteredGames = season ? games.filter((g) => g.season === season) : games;

  const overall = sliceStats(filtered);
  const practice = sliceStats(filtered.filter((e) => e.context === "Practice"));
  const game = sliceStats(filtered.filter((e) => e.context === "Game"));
  const improvement = game.avg - practice.avg;
  const stolenBases = filteredGames.reduce((s, g) => s + g.stolen_bases, 0);

  return { season: season ?? "All Time", ...overall, practice, game, improvement, stolenBases };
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
        // Try v3 key first, fall back to v2 for migration
        let rawAbs = await AsyncStorage.getItem(ATBATS_KEY);
        if (!rawAbs) {
          const legacy = await AsyncStorage.getItem("@baseball_at_bats_v2");
          if (legacy) rawAbs = legacy;
        }
        const [storedGames, storedSeason, storedCtx, storedGameId] = await Promise.all([
          AsyncStorage.getItem(GAMES_KEY),
          AsyncStorage.getItem(SEASON_KEY),
          AsyncStorage.getItem(CONTEXT_KEY),
          AsyncStorage.getItem(GAME_ID_KEY),
        ]);
        if (rawAbs) {
          const parsed: any[] = JSON.parse(rawAbs);
          const migrated = parsed.map(migrateAtBat);
          setAtBats(migrated);
          await AsyncStorage.setItem(ATBATS_KEY, JSON.stringify(migrated));
        }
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
    async (result: AtBatResult, sub_type: SubType) => {
      const entry: AtBat = {
        id: generateId(),
        date: new Date().toISOString(),
        season: currentSeason,
        game_id: currentContext === "Game" ? currentGameId : undefined,
        context: currentContext,
        result,
        sub_type,
      };
      const updated = [entry, ...atBats];
      setAtBats(updated);
      await persistAtBats(updated);
    },
    [atBats, currentSeason, currentContext, currentGameId, persistAtBats]
  );

  const updateAtBat = useCallback(
    async (id: string, updates: Partial<AtBat>) => {
      const updated = atBats.map((e) => (e.id === id ? { ...e, ...updates } : e));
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
        g.game_id === currentGameId ? { ...g, stolen_bases: g.stolen_bases + 1 } : g
      );
    } else {
      updated = [
        {
          id: generateId(),
          date: new Date().toISOString(),
          season: currentSeason,
          game_id: currentGameId,
          stolen_bases: 1,
        },
        ...games,
      ];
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
      AsyncStorage.removeItem("@baseball_at_bats_v2"),
    ]);
  }, []);

  const getStats = useCallback(
    (filterSeason?: string) => computeStats(atBats, games, filterSeason),
    [atBats, games]
  );

  const uniqueSeasons: string[] = Array.from(
    new Set([...atBats.map((e) => e.season), ...games.map((g) => g.season)])
  ).sort((a, b) => b.localeCompare(a));
  if (!uniqueSeasons.includes(currentSeason)) uniqueSeasons.unshift(currentSeason);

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
