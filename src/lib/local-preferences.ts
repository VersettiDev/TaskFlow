import type {
  LocalPreferences,
  LocalNotificationState,
} from "@/types/taskflow";

export const DEFAULT_LOCAL_PREFERENCES: LocalPreferences = {
  defaultView: "board",
  taskStatus: "todo",
  taskPriority: "media",
  weekStartsOn: 0,
  reduceMotion: false,
  notificationsEnabled: true,
  notifyOverdue: true,
  notifyUpcoming: true,
  upcomingDays: 7,
};

export function normalizeLocalSettings(value: unknown): {
  preferences: LocalPreferences;
  notifications: LocalNotificationState;
} {
  const saved = value as {
    preferences?: Partial<LocalPreferences>;
    notifications?: Partial<LocalNotificationState>;
  } | null;
  const raw = saved?.preferences ?? {};
  const preferences = { ...DEFAULT_LOCAL_PREFERENCES };
  for (const key of [
    "reduceMotion",
    "notificationsEnabled",
    "notifyOverdue",
    "notifyUpcoming",
  ] as const) {
    if (typeof raw[key] === "boolean") preferences[key] = raw[key];
  }
  if (
    raw.defaultView &&
    ["board", "list", "calendar", "overview"].includes(raw.defaultView)
  )
    preferences.defaultView = raw.defaultView;
  if (
    raw.taskStatus &&
    ["pending", "todo", "in_progress", "done"].includes(raw.taskStatus)
  )
    preferences.taskStatus = raw.taskStatus;
  if (raw.taskPriority && ["alta", "media", "baixa"].includes(raw.taskPriority))
    preferences.taskPriority = raw.taskPriority;
  if (raw.weekStartsOn === 0 || raw.weekStartsOn === 1)
    preferences.weekStartsOn = raw.weekStartsOn;
  if (raw.upcomingDays && [1, 3, 7].includes(raw.upcomingDays))
    preferences.upcomingDays = raw.upcomingDays;
  const keys = (value: unknown) =>
    Array.isArray(value)
      ? [
          ...new Set(
            value.filter((key): key is string => typeof key === "string"),
          ),
        ].slice(-10000)
      : [];
  return {
    preferences,
    notifications: {
      readKeys: keys(saved?.notifications?.readKeys),
      dismissedKeys: keys(saved?.notifications?.dismissedKeys),
    },
  };
}
