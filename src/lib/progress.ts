import { useCallback, useEffect, useState } from 'react';

export type Progress = {
  lessons: Record<string, number>;
  puzzles: Record<string, boolean>;
  games: number;
  wins: number;
};

const STORAGE_KEY = 'learn-chess-progress-v1';

const EMPTY: Progress = { lessons: {}, puzzles: {}, games: 0, wins: 0 };

function load(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      lessons: parsed.lessons ?? {},
      puzzles: parsed.puzzles ?? {},
      games: parsed.games ?? 0,
      wins: parsed.wins ?? 0,
    };
  } catch {
    return EMPTY;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // storage unavailable (private mode) — progress just won't persist
    }
  }, [progress]);

  const completeStep = useCallback((lessonId: string, stepIndex: number) => {
    setProgress((current) => ({
      ...current,
      lessons: {
        ...current.lessons,
        [lessonId]: Math.max(current.lessons[lessonId] ?? 0, stepIndex + 1),
      },
    }));
  }, []);

  const solvePuzzle = useCallback((puzzleId: string) => {
    setProgress((current) => ({
      ...current,
      puzzles: { ...current.puzzles, [puzzleId]: true },
    }));
  }, []);

  const recordGame = useCallback((won: boolean) => {
    setProgress((current) => ({
      ...current,
      games: current.games + 1,
      wins: current.wins + (won ? 1 : 0),
    }));
  }, []);

  return { progress, completeStep, solvePuzzle, recordGame };
}
