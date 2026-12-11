export interface PlayerProgressState {
  level: number;
  exp: number;
  redeemedCodes: string[];
}

export const DEFAULT_PLAYER_PROGRESS: PlayerProgressState = {
  level: 1,
  exp: 0,
  redeemedCodes: [],
};

/**
 * EXP required to advance from `level` to `level + 1`.
 * Scales progressively with each level:
 * Lv.1 -> 10 EXP, Lv.2 -> 20 EXP, Lv.3 -> 30 EXP, ...
 */
export function getExpRequiredForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return safeLevel * 10;
}

export function applyExpGain(
  state: PlayerProgressState,
  expGain: number
): { nextState: PlayerProgressState; levelsGained: number } {
  if (expGain <= 0) {
    return { nextState: state, levelsGained: 0 };
  }

  let level = Math.max(1, Math.floor(state.level));
  let exp = Math.max(0, Math.floor(state.exp)) + Math.floor(expGain);
  let levelsGained = 0;

  while (exp >= getExpRequiredForLevel(level)) {
    exp -= getExpRequiredForLevel(level);
    level += 1;
    levelsGained += 1;
  }

  return {
    nextState: {
      ...state,
      level,
      exp,
    },
    levelsGained,
  };
}
