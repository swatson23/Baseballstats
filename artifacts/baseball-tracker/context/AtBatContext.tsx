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
  game_ref?: string;
  /** @deprecated kept for migration only */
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
  opponent_team: string;
  stolen_bases: number;
  /** @deprecated kept for migration only */
  game_id?: string;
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

export interface GameStats {
  hits: number;
  walks: number;
  outs: number;
  atBats: number;
  onBase: number;
  avg: number;
  obp: number;
  slugging: number;
  stolenBases: number;
  hitBreakdown: HitBreakdown;
  walkBreakdown: WalkBreakdown;
  outBreakdown: OutBreakdown;
}

interface AtBatContextValue {
  atBats: AtBat[];
  games: GameEntry[];
  currentSeason: string;
  setCurrentSeason: (s: string) => void;
  currentContext: AtBatContext;
  setCurrentContext: (c: AtBatContext) => void;
  currentGame: GameEntry | null;
  setCurrentGameRef: (gameId: string | null) => void;
  seasons: string[];
  addAtBat: (result: AtBatResult, sub_type: SubType) => Promise<void>;
  updateAtBat: (id: string, updates: Partial<AtBat>) => Promise<void>;
  deleteAtBat: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
  getStats: (filterSeason?: string) => SeasonStats;
  allSeasonStats: SeasonStats[];
  addStolenBaseToGame: (gameId: string) => Promise<void>;
  createGame: (date: string, opponentTeam: string, season: string) => Promise<GameEntry>;
  updateGame: (id: string, updates: Partial<GameEntry>) => Promise<void>;
  deleteGame: (id: string) => Promise<void>;
  getGameStats: (gameId: string) => GameStats;
  loading: boolean;
}

const ATBATS_KEY = "@baseball_at_bats_v4";
const GAMES_KEY = "@baseball_games_v2";
const SEASON_KEY = "@baseball_current_season";
const CONTEXT_KEY = "@baseball_current_context";
const GAME_REF_KEY = "@baseball_current_game_ref";

const defaultSeason = "2026 Spring";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function toDateOnly(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  } catch {
    return dateStr;
  }
}

function todayDateStr(): string {
  return toDateOnly(new Date().toISOString());
}

function hitSubTypeToBase(st: SubType): number {
  if (st === "Single") return 1;
  if (st === "Double") return 2;
  if (st === "Triple") return 3;
  if (st === "Home Run") return 4;
  return 1;
}

function migrateAtBat(raw: any, gameIdToNewId: Map<string, string>): AtBat {
  const entry = { ...raw } as any;
  if (!entry.sub_type && entry.hit_type) {
    entry.sub_type = entry.hit_type;
  }
  if (!entry.sub_type) {
    if (entry.result === "Hit") entry.sub_type = "Single";
    else if (entry.result === "Walk") entry.sub_type = "Walk";
    else entry.sub_type = "Strikeout";
  }
  if (!entry.game_ref && entry.game_id) {
    const resolvedId = gameIdToNewId.get(entry.game_id);
    entry.game_ref = resolvedId ?? entry.game_id;
  }
  if (entry.date && !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    entry.date = toDateOnly(entry.date);
  }
  return entry as AtBat;
}

function migrateGame(raw: any): GameEntry {
  const entry = { ...raw } as any;
  if (!entry.opponent_team) {
    entry.opponent_team = "";
  }
  if (entry.date && !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    entry.date = toDateOnly(entry.date);
  }
  if (!entry.id && entry.game_id) {
    entry.id = entry.game_id;
  }
  return entry as GameEntry;
}

function buildGameIdMap(rawGames: any[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const raw of rawGames) {
    const newId = raw.id ?? raw.game_id;
    const oldGameId = raw.game_id;
    if (oldGameId && newId) {
      map.set(oldGameId, newId);
    }
    if (newId) {
      map.set(newId, newId);
    }
  }
  return map;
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

function computeGameStats(atBats: AtBat[], game: GameEntry): GameStats {
  const entries = atBats.filter((e) => e.game_ref === game.id);
  const slice = sliceStats(entries);
  return {
    ...slice,
    stolenBases: game.stolen_bases,
  };
}

const AtBatCtx = createContext<AtBatContextValue | null>(null);

export function AtBatProvider({ children }: { children: React.ReactNode }) {
  const [atBats, setAtBats] = useState<AtBat[]>([]);
  const [games, setGames] = useState<GameEntry[]>([]);
  const [currentSeason, setCurrentSeasonState] = useState(defaultSeason);
  const [currentContext, setCurrentContextState] = useState<AtBatContext>("Game");
  const [currentGameRef, setCurrentGameRefState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        let rawAbs = await AsyncStorage.getItem(ATBATS_KEY);
        if (!rawAbs) {
          const v3 = await AsyncStorage.getItem("@baseball_at_bats_v3");
          if (v3) rawAbs = v3;
        }
        if (!rawAbs) {
          const v2 = await AsyncStorage.getItem("@baseball_at_bats_v2");
          if (v2) rawAbs = v2;
        }

        let rawGames = await AsyncStorage.getItem(GAMES_KEY);
        if (!rawGames) {
          const v1 = await AsyncStorage.getItem("@baseball_games_v1");
          if (v1) rawGames = v1;
        }

        const [storedSeason, storedCtx, storedGameRef, legacyGameId] = await Promise.all([
          AsyncStorage.getItem(SEASON_KEY),
          AsyncStorage.getItem(CONTEXT_KEY),
          AsyncStorage.getItem(GAME_REF_KEY),
          AsyncStorage.getItem("@baseball_current_game_id"),
        ]);

        let gameIdMap = new Map<string, string>();
        let migratedGames: GameEntry[] = [];
        if (rawGames) {
          const parsedGames: any[] = JSON.parse(rawGames);
          gameIdMap = buildGameIdMap(parsedGames);
          migratedGames = parsedGames.map(migrateGame);
        }

        let migratedAtBats: AtBat[] = [];
        if (rawAbs) {
          const parsed: any[] = JSON.parse(rawAbs);
          migratedAtBats = parsed.map((raw) => migrateAtBat(raw, gameIdMap));
        }

        const existingGameIds = new Set(migratedGames.map((g) => g.id));
        const placeholders: GameEntry[] = [];
        for (const ab of migratedAtBats) {
          if (
            ab.context === "Game" &&
            ab.game_ref &&
            !existingGameIds.has(ab.game_ref) &&
            !placeholders.some((p) => p.id === ab.game_ref)
          ) {
            placeholders.push({
              id: ab.game_ref,
              date: ab.date,
              season: ab.season,
              opponent_team: "",
              stolen_bases: 0,
            });
            existingGameIds.add(ab.game_ref);
          }
        }
        const finalGames = [...migratedGames, ...placeholders];

        if (finalGames.length > 0 || rawGames) {
          setGames(finalGames);
          await AsyncStorage.setItem(GAMES_KEY, JSON.stringify(finalGames));
        }
        if (migratedAtBats.length > 0 || rawAbs) {
          setAtBats(migratedAtBats);
          await AsyncStorage.setItem(ATBATS_KEY, JSON.stringify(migratedAtBats));
        }
        if (storedSeason) setCurrentSeasonState(storedSeason);
        if (storedCtx) setCurrentContextState(storedCtx as AtBatContext);
        if (storedGameRef) {
          setCurrentGameRefState(storedGameRef);
        } else if (legacyGameId) {
          const resolvedRef = gameIdMap.get(legacyGameId) ?? null;
          if (resolvedRef) {
            setCurrentGameRefState(resolvedRef);
            await AsyncStorage.setItem(GAME_REF_KEY, resolvedRef);
          }
          await AsyncStorage.removeItem("@baseball_current_game_id");
        }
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

  const setCurrentSeason = useCallback(
    async (s: string) => {
      setCurrentSeasonState(s);
      await AsyncStorage.setItem(SEASON_KEY, s);
      const currentSelectedGame = currentGameRef
        ? games.find((g) => g.id === currentGameRef)
        : null;
      if (currentSelectedGame && currentSelectedGame.season !== s) {
        setCurrentGameRefState(null);
        await AsyncStorage.removeItem(GAME_REF_KEY);
      }
    },
    [currentGameRef, games]
  );

  const setCurrentContext = useCallback(async (c: AtBatContext) => {
    setCurrentContextState(c);
    await AsyncStorage.setItem(CONTEXT_KEY, c);
    if (c === "Practice") {
      setCurrentGameRefState(null);
      await AsyncStorage.removeItem(GAME_REF_KEY);
    }
  }, []);

  const setCurrentGameRef = useCallback(async (gameId: string | null) => {
    setCurrentGameRefState(gameId);
    if (gameId) {
      await AsyncStorage.setItem(GAME_REF_KEY, gameId);
    } else {
      await AsyncStorage.removeItem(GAME_REF_KEY);
    }
  }, []);

  const createGame = useCallback(
    async (date: string, opponentTeam: string, season: string): Promise<GameEntry> => {
      const game: GameEntry = {
        id: generateId(),
        date: toDateOnly(date),
        season,
        opponent_team: opponentTeam,
        stolen_bases: 0,
      };
      const updated = [game, ...games];
      setGames(updated);
      await persistGames(updated);
      return game;
    },
    [games, persistGames]
  );

  const updateGame = useCallback(
    async (id: string, updates: Partial<GameEntry>) => {
      const updated = games.map((g) => (g.id === id ? { ...g, ...updates } : g));
      setGames(updated);
      await persistGames(updated);
    },
    [games, persistGames]
  );

  const deleteGame = useCallback(
    async (id: string) => {
      const updatedGames = games.filter((g) => g.id !== id);
      setGames(updatedGames);
      await persistGames(updatedGames);
      if (currentGameRef === id) {
        setCurrentGameRefState(null);
        await AsyncStorage.removeItem(GAME_REF_KEY);
      }
      const linkedAtBats = atBats.filter((ab) => ab.game_ref === id);
      if (linkedAtBats.length > 0) {
        const updatedAtBats = atBats.map((ab) =>
          ab.game_ref === id
            ? { ...ab, game_ref: undefined, context: "Practice" as AtBatContext }
            : ab
        );
        setAtBats(updatedAtBats);
        await persistAtBats(updatedAtBats);
      }
    },
    [games, atBats, currentGameRef, persistGames, persistAtBats]
  );

  const addAtBat = useCallback(
    async (result: AtBatResult, sub_type: SubType) => {
      const gameDate = currentContext === "Game" && currentGameRef
        ? (games.find((g) => g.id === currentGameRef)?.date ?? todayDateStr())
        : todayDateStr();
      const entry: AtBat = {
        id: generateId(),
        date: gameDate,
        season: currentSeason,
        game_ref: currentContext === "Game" && currentGameRef ? currentGameRef : undefined,
        context: currentContext,
        result,
        sub_type,
      };
      const updated = [entry, ...atBats];
      setAtBats(updated);
      await persistAtBats(updated);
    },
    [atBats, currentSeason, currentContext, currentGameRef, games, persistAtBats]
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

  const addStolenBaseToGame = useCallback(
    async (gameId: string) => {
      const updated = games.map((g) =>
        g.id === gameId ? { ...g, stolen_bases: g.stolen_bases + 1 } : g
      );
      setGames(updated);
      await persistGames(updated);
    },
    [games, persistGames]
  );

  const resetAll = useCallback(async () => {
    setAtBats([]);
    setGames([]);
    setCurrentGameRefState(null);
    await Promise.all([
      AsyncStorage.removeItem(ATBATS_KEY),
      AsyncStorage.removeItem(GAMES_KEY),
      AsyncStorage.removeItem(GAME_REF_KEY),
      AsyncStorage.removeItem("@baseball_at_bats_v3"),
      AsyncStorage.removeItem("@baseball_at_bats_v2"),
      AsyncStorage.removeItem("@baseball_games_v1"),
    ]);
  }, []);

  const getStats = useCallback(
    (filterSeason?: string) => computeStats(atBats, games, filterSeason),
    [atBats, games]
  );

  const getGameStats = useCallback(
    (gameId: string): GameStats => {
      const game = games.find((g) => g.id === gameId);
      if (!game) {
        const empty = sliceStats([]);
        return { ...empty, stolenBases: 0 };
      }
      return computeGameStats(atBats, game);
    },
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

  const currentGame = currentGameRef
    ? (games.find((g) => g.id === currentGameRef) ?? null)
    : null;

  return (
    <AtBatCtx.Provider
      value={{
        atBats,
        games,
        currentSeason,
        setCurrentSeason,
        currentContext,
        setCurrentContext,
        currentGame,
        setCurrentGameRef,
        seasons: uniqueSeasons,
        addAtBat,
        updateAtBat,
        deleteAtBat,
        resetAll,
        getStats,
        allSeasonStats,
        addStolenBaseToGame,
        createGame,
        updateGame,
        deleteGame,
        getGameStats,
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
