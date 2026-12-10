import type { StateStorage } from "zustand/middleware";
import type { PersistedAppState } from "@/types/taskflow";

export const STORAGE_KEY = "taskflow-tasks-storage";
export const RECOVERY_KEY = "taskflow-recovery-storage";
export const STORAGE_VERSION = 2;
let lastWritten: string | null = null;

/** Evita regravar o mesmo snapshot ao atualizar somente feedback ou hidratação. */
export const localStateStorage = {
  getItem: (name) => {
    const raw = localStorage.getItem(name);
    if (name === STORAGE_KEY) lastWritten = raw;
    return raw;
  },
  setItem: (name, value) => {
    if (name === STORAGE_KEY && value === lastWritten) return;
    localStorage.setItem(name, value);
    if (name === STORAGE_KEY) lastWritten = value;
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
    if (name === STORAGE_KEY) lastWritten = null;
  },
} satisfies StateStorage;

export function appSnapshot(state: PersistedAppState): PersistedAppState {
  return {
    tasks: state.tasks,
    nextCodeNumber: state.nextCodeNumber,
    projects: state.projects,
    teams: state.teams,
    members: state.members,
    navigation: state.navigation,
    preferences: state.preferences,
    notifications: state.notifications,
  };
}

/** As duas gravações são síncronas: a memória só muda após salvar o destino. */
export function persistReplacement(next: PersistedAppState) {
  const previous = localStorage.getItem(STORAGE_KEY);
  if (previous) localStorage.setItem(RECOVERY_KEY, previous);
  persistSnapshot(next);
}

export function persistSnapshot(next: PersistedAppState) {
  localStateStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ state: appSnapshot(next), version: STORAGE_VERSION }),
  );
}
