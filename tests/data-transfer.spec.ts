import { expect, test } from "@playwright/test";
import {
  addImportedProject,
  createExport,
  MAX_IMPORT_BYTES,
  parseImport,
} from "../src/lib/data-transfer";
import { taskNotifications } from "../src/lib/task-notifications";
import { INITIAL_TASKS } from "../src/data/mock-data";
import { normalizeWorkspaceState } from "../src/lib/workspace-state";
import { workspaceFixture } from "./fixtures/workspace";

test("backup completo preserva dados, ordem, subtarefas, preferências, abas e avisos", () => {
  const state = workspaceFixture();
  state.preferences = {
    ...state.preferences,
    reduceMotion: true,
    weekStartsOn: 1,
    defaultView: "list",
    taskPriority: "alta",
    upcomingDays: 3,
  };
  state.navigation.projectPreferences["project-a"] = {
    searchQuery: "entrega",
    filters: {
      statuses: ["todo"],
      priorities: ["media"],
      assigneeIds: ["ana"],
      deadlinePreset: "today",
      customDateISO: "",
    },
  };
  state.notifications.readKeys = ['["a1","2026-12-09","overdue"]'];
  const file = createExport(state);
  expect(parseImport(JSON.stringify(file))).toEqual({
    data: state,
    scope: "workspace",
    warnings: [],
  });
  expect(file).not.toHaveProperty("data.toasts");
  expect(file).not.toHaveProperty("data.hasHydrated");
});

test("exportação de projeto contém somente o recorte e mantém referências íntegras", () => {
  const state = workspaceFixture();
  state.navigation.projectPreferences["project-a"] = {
    searchQuery: "",
    filters: {
      statuses: [],
      priorities: [],
      assigneeIds: ["bruno"],
      deadlinePreset: "all",
      customDateISO: "",
    },
  };
  const file = createExport(state, "project-a");
  expect(file.data.tasks).toHaveLength(5);
  expect(file.data.members.map((member) => member.id)).toEqual(["ana"]);
  expect(file.data.teams.map((team) => team.id)).toEqual(["team-a"]);
  expect(JSON.stringify(file)).not.toContain("Boreal");
  expect(
    file.data.navigation.projectPreferences["project-a"].filters.assigneeIds,
  ).toEqual([]);
  expect(parseImport(JSON.stringify(file)).scope).toBe("project");
  expect(
    state.navigation.projectPreferences["project-a"].filters.assigneeIds,
  ).toEqual(["bruno"]);
});

test("recorte inclui responsáveis preservados de outra equipe sem exportar projetos alheios", () => {
  const state = workspaceFixture();
  state.tasks[0].assignees.push(state.members[1]);
  const file = createExport(state, "project-a");
  expect(file.data.members.map((member) => member.id)).toEqual([
    "ana",
    "bruno",
  ]);
  expect(file.data.projects).toHaveLength(1);
  expect(file.data.tasks.some((task) => task.projectId === "project-b")).toBe(
    false,
  );
  expect(() => parseImport(JSON.stringify(file))).not.toThrow();
});

test("adicionar o mesmo projeto duas vezes preserva dados existentes e resolve colisões", () => {
  const original = workspaceFixture();
  const previous = structuredClone(original);
  const incoming = parseImport(
    JSON.stringify(createExport(original, "project-a")),
  ).data;
  let sequence = 0;
  const generateId = (prefix: string) => `${prefix}-imported-${++sequence}`;
  const once = addImportedProject(original, incoming, generateId);
  const twice = addImportedProject(once, incoming, generateId);
  expect(original).toEqual(previous);
  expect(twice.tasks.slice(0, original.tasks.length)).toEqual(original.tasks);
  expect(twice.projects.slice(0, original.projects.length)).toEqual(
    original.projects,
  );
  expect(new Set(twice.tasks.map((task) => task.id)).size).toBe(
    twice.tasks.length,
  );
  expect(new Set(twice.tasks.map((task) => task.code)).size).toBe(
    twice.tasks.length,
  );
  expect(twice.projects.at(-2)?.name).toBe("Projeto Aurora (importado)");
  expect(twice.projects.at(-1)?.name).toBe("Projeto Aurora (importado 2)");
  expect(() => parseImport(JSON.stringify(createExport(twice)))).not.toThrow();
});

for (const version of [0, 1])
  test(`importa snapshot v${version} com responsáveis e ordem legados`, () => {
    const tasks = structuredClone(INITIAL_TASKS.slice(0, 2));
    tasks.forEach((task) => {
      delete task.projectId;
    });
    tasks[0].assignees[0].name = "Nome legado preservado";
    const preview = parseImport(
      JSON.stringify({ version, state: { tasks, nextCodeNumber: 30 } }),
    );
    expect(preview.data.tasks.map((task) => task.id)).toEqual(
      tasks.map((task) => task.id),
    );
    expect(
      preview.data.tasks.every((task) => task.projectId === "minimal-finance"),
    ).toBe(true);
    expect(preview.data.tasks[0].assignees[0].name).toBe(
      "Nome legado preservado",
    );
    expect(preview.data.nextCodeNumber).toBe(30);
    expect(preview.warnings).toHaveLength(1);
  });

test("backup demonstrativo com gradientes e dados vazios são importáveis", () => {
  const demo = {
    ...normalizeWorkspaceState(undefined),
    preferences: workspaceFixture().preferences,
    notifications: { readKeys: [], dismissedKeys: [] },
  };
  expect(() => parseImport(JSON.stringify(createExport(demo)))).not.toThrow();
  const empty = workspaceFixture();
  empty.tasks = [];
  empty.projects = [];
  empty.teams = [];
  empty.members = [];
  empty.navigation.activeProjectId = null;
  empty.navigation.openProjectIds = [];
  expect(parseImport(JSON.stringify(createExport(empty))).data).toEqual(empty);
  const namedColor = workspaceFixture();
  namedColor.members[0].avatarBg = "burlywood";
  expect(
    parseImport(JSON.stringify(createExport(namedColor))).data.members[0]
      .avatarBg,
  ).toBe("burlywood");
});

test("snapshot v2 anterior recebe preferências locais e redireciona áreas removidas", () => {
  const state = workspaceFixture();
  const raw = JSON.parse(JSON.stringify(state));
  delete raw.preferences;
  delete raw.notifications;
  raw.navigation.activeNav = "documents";
  raw.navigation.activeViewTab = "workload";
  const preview = parseImport(JSON.stringify({ version: 2, state: raw }));
  expect(preview.data.tasks).toEqual(state.tasks);
  expect(preview.data.navigation).toMatchObject({
    activeNav: "tasks",
    activeViewTab: "board",
  });
  expect(preview.data.preferences).toEqual(state.preferences);
  expect(preview.warnings).toHaveLength(1);
});

test("datas antigas inválidas geram aviso sem descartar ou inventar conteúdo", () => {
  const state = workspaceFixture();
  state.tasks[0].dueDateISO = "2026-02-30";
  const preview = parseImport(JSON.stringify(createExport(state)));
  expect(preview.warnings).toEqual([
    "1 tarefa(s) sem prazo válido serão preservadas, sem atribuir datas fictícias.",
  ]);
  expect(preview.data.tasks[0]).toEqual(state.tasks[0]);
});

const invalidCases: [
  string,
  (state: ReturnType<typeof workspaceFixture>) => unknown,
][] = [
  [
    "projeto de tarefa inexistente",
    (state) => {
      state.tasks[0].projectId = "missing";
      return state;
    },
  ],
  [
    "responsável de tarefa inexistente",
    (state) => {
      state.tasks[0].assignees[0] = { ...state.members[0], id: "missing" };
      return state;
    },
  ],
  [
    "membro de equipe inexistente",
    (state) => {
      state.teams[0].memberIds.push("missing");
      return state;
    },
  ],
  [
    "equipe de projeto inexistente",
    (state) => {
      state.projects[0].teamId = "missing";
      return state;
    },
  ],
  [
    "responsável de projeto inexistente",
    (state) => {
      state.projects[0].ownerId = "missing";
      return state;
    },
  ],
  [
    "ID de tarefa duplicado",
    (state) => {
      state.tasks.push(state.tasks[0]);
      return state;
    },
  ],
  [
    "código de tarefa duplicado",
    (state) => {
      state.tasks[1].code = state.tasks[0].code;
      return state;
    },
  ],
  [
    "ID de membro duplicado",
    (state) => {
      state.members.push(state.members[0]);
      return state;
    },
  ],
  [
    "subtarefa duplicada",
    (state) => {
      state.tasks[0].subtasks!.push(state.tasks[0].subtasks![0]);
      return state;
    },
  ],
  [
    "aba inexistente",
    (state) => {
      state.navigation.openProjectIds.push("missing");
      return state;
    },
  ],
  [
    "projeto ativo fechado",
    (state) => {
      state.navigation.openProjectIds = ["project-b"];
      return state;
    },
  ],
  [
    "imagem remota no avatar",
    (state) => {
      state.members[0].avatarBg = "url(https://example.com/image.png)";
      return state;
    },
  ],
  ["lista ausente", (state) => ({ ...state, tasks: undefined })],
  ["tipo inválido", (state) => ({ ...state, tasks: { title: "não é lista" } })],
  [
    "status desconhecido",
    (state) => ({
      ...state,
      tasks: [{ ...state.tasks[0], status: "unknown" }],
    }),
  ],
  [
    "prioridade desconhecida",
    (state) => ({
      ...state,
      tasks: [{ ...state.tasks[0], priority: "urgent" }],
    }),
  ],
  ["contagem fracionada", (state) => ({ ...state, nextCodeNumber: 1.5 })],
  [
    "preferência com tipo inválido",
    (state) => ({
      ...state,
      preferences: { ...state.preferences, reduceMotion: "sim" },
    }),
  ],
];
for (const [label, mutate] of invalidCases)
  test(`rejeita ${label} antes de gerar um snapshot`, () => {
    expect(() =>
      parseImport(JSON.stringify(mutate(workspaceFixture()))),
    ).toThrow(/inválido/);
  });

for (const value of [
  "{",
  "null",
  "[]",
  '{"__proto__":{"polluted":true}}',
  '{"format":"taskflow","formatVersion":99}',
  '{"state":{},"version":99}',
])
  test(`rejeita JSON incompatível: ${value}`, () => {
    expect(() => parseImport(value)).toThrow();
    expect(Object.prototype).not.toHaveProperty("polluted");
  });

test("aceita JSON UTF-8 com BOM e bloqueia arquivos maiores que 10 MB", () => {
  expect(
    parseImport(`\uFEFF${JSON.stringify(createExport(workspaceFixture()))}`)
      .data.tasks,
  ).toHaveLength(6);
  expect(() => parseImport(" ".repeat(MAX_IMPORT_BYTES + 1))).toThrow("10 MB");
});

test("avisos são derivados dos prazos e preferências, ignorando concluídas e referências inválidas", () => {
  const state = workspaceFixture();
  const notifications = taskNotifications(
    state.tasks,
    state.projects,
    state.preferences,
    "2026-12-10",
  );
  expect(notifications.map((item) => item.task.id)).toEqual([
    "a1",
    "a2",
    "b1",
    "a3",
  ]);
  expect(
    taskNotifications(
      state.tasks,
      state.projects,
      { ...state.preferences, notifyOverdue: false, upcomingDays: 1 },
      "2026-12-10",
    ).map((item) => item.task.id),
  ).toEqual(["a2", "b1"]);
  expect(
    taskNotifications(
      state.tasks,
      state.projects,
      { ...state.preferences, notificationsEnabled: false },
      "2026-12-10",
    ),
  ).toEqual([]);
  const altered = state.tasks.map((task) => ({
    ...task,
    projectId: "missing",
  }));
  expect(
    taskNotifications(altered, state.projects, state.preferences, "2026-12-10"),
  ).toEqual([]);
});

test("rejeita sequência numérica sem margem para gerar o próximo código", () => {
  const state = workspaceFixture();
  state.nextCodeNumber = Number.MAX_SAFE_INTEGER;
  expect(() => parseImport(JSON.stringify(createExport(state)))).toThrow(
    "intervalo seguro",
  );
});

test("rejeita código que tornaria a sequência infinita durante a normalização", () => {
  const state = workspaceFixture();
  state.tasks[0].code = `TF-${"9".repeat(400)}`;
  expect(() => parseImport(JSON.stringify(createExport(state)))).toThrow(
    "intervalo seguro",
  );
});

test("membros distintos com mesma aparência preservam atribuições distintas ao importar projeto", () => {
  const original = workspaceFixture();
  const incoming = parseImport(
    JSON.stringify(createExport(original, "project-a")),
  ).data;
  const twin = { ...incoming.members[0], id: "ana-twin" };
  incoming.members.push(twin);
  incoming.teams[0].memberIds.push(twin.id);
  incoming.tasks[0].assignees.push(twin);
  let sequence = 0;
  const merged = addImportedProject(
    original,
    incoming,
    (prefix) => `${prefix}-new-${++sequence}`,
  );
  const task = merged.tasks.find(
    (task) => task.projectId === merged.projects.at(-1)!.id,
  )!;
  expect(new Set(task.assignees.map((member) => member.id)).size).toBe(2);
  expect(new Set(merged.teams.at(-1)!.memberIds).size).toBe(2);
  expect(() => parseImport(JSON.stringify(createExport(merged)))).not.toThrow();
  expect(original.members).toHaveLength(3);
});
