import { expect, test, type Page } from "@playwright/test";
import { INITIAL_TASKS } from "../src/data/mock-data";
import {
  initialNavigation,
  normalizeWorkspaceState,
} from "../src/lib/workspace-state";
import type { PersistedWorkspaceState } from "../src/types/taskflow";

function fixture(): PersistedWorkspaceState {
  const members = [
    { id: "ana", name: "Ana Silva", initials: "AS", avatarBg: "#6366f1" },
    { id: "bruno", name: "Bruno Souza", initials: "BS", avatarBg: "#10b981" },
  ];
  return {
    members,
    teams: [
      {
        id: "team-a",
        name: "Equipe Aurora",
        orbStyle: "#6366f1",
        memberIds: ["ana"],
      },
      {
        id: "team-b",
        name: "Equipe Boreal",
        orbStyle: "#10b981",
        memberIds: ["bruno"],
      },
    ],
    projects: [
      {
        id: "project-a",
        name: "Projeto Aurora",
        description: "Planejamento Aurora",
        teamId: "team-a",
        ownerId: "ana",
      },
      {
        id: "project-b",
        name: "Projeto Boreal",
        description: "Planejamento Boreal",
        teamId: "team-b",
        ownerId: "bruno",
      },
      {
        id: "project-empty",
        name: "Projeto Vazio",
        description: "",
        teamId: null,
        ownerId: null,
      },
    ],
    tasks: [
      {
        ...INITIAL_TASKS[0],
        id: "a1",
        code: "A-01",
        title: "Tarefa privada Aurora",
        projectId: "project-a",
        status: "pending",
        assignees: [members[0]],
        extraAssigneesCount: undefined,
      },
      {
        ...INITIAL_TASKS[1],
        id: "b1",
        code: "B-01",
        title: "Segredo Boreal",
        projectId: "project-b",
        status: "todo",
        assignees: [members[1]],
        priority: "baixa",
      },
      {
        ...INITIAL_TASKS[2],
        id: "a2",
        code: "A-02",
        title: "Revisar Aurora",
        projectId: "project-a",
        status: "pending",
        assignees: [members[0]],
      },
    ],
    nextCodeNumber: 25,
    navigation: {
      ...initialNavigation(),
      activeProjectId: "project-a",
      openProjectIds: ["project-a", "project-b"],
    },
  };
}

async function saved(page: Page): Promise<PersistedWorkspaceState> {
  return page.evaluate(
    () => JSON.parse(localStorage.getItem("taskflow-tasks-storage")!).state,
  );
}

async function visit(page: Page, state: unknown = fixture(), version = 2) {
  await page.addInitScript(
    ({ state, version }) => {
      if (!localStorage.getItem("taskflow-phase4-seeded")) {
        localStorage.setItem(
          "taskflow-tasks-storage",
          JSON.stringify({ state, version }),
        );
        localStorage.setItem("taskflow-phase4-seeded", "true");
      }
    },
    { state, version },
  );
  await page.goto("/");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("taskflow-tasks-storage")!).version,
      ),
    )
    .toBe(2);
  const expected = normalizeWorkspaceState(state);
  const project = expected.projects.find(
    (item) => item.id === expected.navigation.activeProjectId,
  );
  await expect(
    page.getByRole("heading", {
      name: project?.name ?? "Nenhum projeto aberto",
      exact: true,
    }),
  ).toBeVisible();
}

const card = (page: Page, code: string) =>
  page.locator("section article").filter({ hasText: code });
const openProject = (page: Page, name: string) =>
  page
    .getByRole("button", { name: `Abrir projeto ${name}`, exact: true })
    .click();

async function entityAction(
  page: Page,
  kind: "projeto" | "equipe",
  name: string,
  action: "Editar" | "Excluir",
) {
  await page
    .getByRole("button", {
      name: `Ações ${kind === "equipe" ? "da" : "do"} ${kind} ${name}`,
      exact: true,
    })
    .first()
    .click();
  await page
    .getByRole("menuitem", { name: `${action} ${kind}`, exact: true })
    .click();
}

async function createProject(page: Page, name: string) {
  await page.getByRole("button", { name: "Novo projeto", exact: true }).click();
  await page.getByLabel("Nome do projeto *", { exact: true }).fill(name);
  await page
    .getByRole("button", { name: "Criar projeto", exact: true })
    .click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
}

const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
});
test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page), "Erros no console do navegador").toEqual([]);
});

for (const version of [0, 1]) {
  test(`migra versão ${version} preservando tarefas, ordem, responsáveis personalizados e sequência`, async ({
    page,
  }) => {
    const customMember = {
      id: "lucas",
      name: "Membro legado",
      initials: "ML",
      avatarBg: "#555",
    };
    const old = {
      tasks: [
        {
          ...INITIAL_TASKS[2],
          code: "TF-42",
          status: "done",
          assignees: [customMember],
        },
        { ...INITIAL_TASKS[0], assignees: [customMember] },
      ],
      nextCodeNumber: 50,
    };
    await visit(page, old, version);
    const state = await saved(page);
    expect(state.tasks.map((task) => task.id)).toEqual(
      old.tasks.map((task) => task.id),
    );
    expect(
      state.tasks.map(({ projectId, ...task }) => {
        expect(projectId).toBe("minimal-finance");
        return task;
      }),
    ).toEqual(old.tasks);
    expect(state.members).toContainEqual(customMember);
    expect(state.nextCodeNumber).toBe(50);
    const backup = await page.evaluate(
      (v) =>
        JSON.parse(
          localStorage.getItem(`taskflow-tasks-storage-v${v}-backup`)!,
        ),
      version,
    );
    expect(backup).toEqual({ state: old, version });
    await page.reload();
    expect(await saved(page)).toEqual(state);
    expect(
      await page.evaluate(
        (v) =>
          JSON.parse(
            localStorage.getItem(`taskflow-tasks-storage-v${v}-backup`)!,
          ),
        version,
      ),
    ).toEqual(backup);
  });
}

test("migração respeita lista de tarefas vazia sem recriar demonstrações", async ({
  page,
}) => {
  await visit(page, { tasks: [], nextCodeNumber: 30 }, 1);
  await expect(page.locator("section article")).toHaveCount(0);
  await page.reload();
  expect((await saved(page)).tasks).toEqual([]);
  expect((await saved(page)).nextCodeNumber).toBe(30);
});

test("migração continua se não houver espaço para a cópia opcional", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const originalSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.endsWith("-backup"))
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      originalSet.call(this, key, value);
    };
  });
  await visit(page, { tasks: [INITIAL_TASKS[0]], nextCodeNumber: 12 }, 1);
  await expect(page.locator("section article")).toHaveCount(1);
  expect((await saved(page)).tasks[0].id).toBe(INITIAL_TASKS[0].id);
});

test("recupera referências antigas inválidas sem descartar tarefas", async ({
  page,
}) => {
  const state = fixture();
  state.tasks[0].projectId = "orphan-project";
  state.projects[0].teamId = "missing-team";
  state.projects[0].ownerId = "missing-member";
  state.navigation.activeProjectId = "missing-project";
  state.navigation.openProjectIds = [
    "missing-project",
    "project-a",
    "project-a",
  ];
  state.members = [];
  await visit(page, state);
  const repaired = await saved(page);
  expect(repaired.tasks.map((task) => task.id)).toEqual(
    state.tasks.map((task) => task.id),
  );
  expect(
    repaired.projects.find((project) => project.id === "orphan-project")?.name,
  ).toBe("Projeto recuperado");
  expect(repaired.projects[0]).toMatchObject({ teamId: null, ownerId: null });
  expect(repaired.navigation.openProjectIds).toEqual(["project-a"]);
  expect(repaired.members.map((member) => member.id)).toEqual(["ana", "bruno"]);
});

test("cria e edita projeto com equipe, responsável, descrição e nomes dinâmicos", async ({
  page,
}) => {
  await visit(page);
  await page.getByRole("button", { name: "Novo projeto", exact: true }).click();
  await page
    .getByLabel("Nome do projeto *", { exact: true })
    .fill("Projeto Horizonte");
  await page
    .getByLabel("Descrição", { exact: true })
    .fill("Entregas do trimestre");
  await page.getByLabel("Equipe", { exact: true }).selectOption("team-a");
  await page
    .getByLabel("Responsável pelo projeto", { exact: true })
    .selectOption("ana");
  await page
    .getByRole("button", { name: "Criar projeto", exact: true })
    .click();
  await expect(
    page.getByRole("tab", { name: "Projeto Horizonte", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("button", {
      name: "Gerenciar membros do workspace",
      exact: true,
    }),
  ).toContainText("Equipe Aurora · 0 tarefas · Ana Silva");
  await expect(
    page.getByText("Entregas do trimestre", { exact: true }),
  ).toBeVisible();
  await entityAction(page, "projeto", "Projeto Horizonte", "Editar");
  await page
    .getByLabel("Nome do projeto *", { exact: true })
    .fill("Horizonte atualizado");
  await page.getByLabel("Equipe", { exact: true }).selectOption("team-b");
  await page
    .getByRole("button", { name: "Salvar projeto", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Horizonte atualizado", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("tab", { name: "Horizonte atualizado", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Abrir projeto Horizonte atualizado",
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Horizonte atualizado", exact: true }),
  ).toBeVisible();
});

test("formulários validam nome mínimo e duplicado e cancelar preserva os dados", async ({
  page,
}) => {
  await visit(page);
  const initial = await saved(page);
  for (const [button, label, submit, duplicate] of [
    ["Novo projeto", "Nome do projeto *", "Criar projeto", "Projeto Aurora"],
    ["Adicionar equipe", "Nome da equipe *", "Criar equipe", "Equipe Aurora"],
  ]) {
    await page.getByRole("button", { name: button, exact: true }).click();
    await page.getByRole("button", { name: submit, exact: true }).click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "pelo menos 3",
    );
    await page.getByLabel(label, { exact: true }).fill(duplicate);
    await page.getByRole("button", { name: submit, exact: true }).click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "Já existe",
    );
    await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  }
  expect(await saved(page)).toEqual(initial);
});

test("alterna sidebar e abas sem duplicar, fecha ativa/inativa/última e reabre pelo seletor", async ({
  page,
}) => {
  await visit(page);
  await openProject(page, "Projeto Boreal");
  await openProject(page, "Projeto Boreal");
  await expect(page.getByRole("tab")).toHaveCount(2);
  await expect(card(page, "B-01")).toBeVisible();
  await expect(card(page, "A-01")).toHaveCount(0);
  await page.getByRole("tab", { name: "Projeto Aurora", exact: true }).click();
  await expect(card(page, "A-01")).toBeVisible();
  await page
    .getByRole("tab", { name: "Projeto Aurora", exact: true })
    .press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Projeto Boreal", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("button", { name: "Fechar aba Projeto Aurora", exact: true })
    .click();
  await expect(card(page, "B-01")).toBeVisible();
  await page
    .getByRole("button", { name: "Fechar aba Projeto Boreal", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Nenhum projeto aberto", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Nenhum projeto aberto", exact: true }),
  ).toBeVisible();
  expect((await saved(page)).tasks).toHaveLength(3);
  await page.getByRole("button", { name: "Nova aba", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Abrir projeto", exact: true })
    .getByRole("button", { name: /Projeto Aurora/ })
    .click();
  await expect(card(page, "A-01")).toBeVisible();
});

test("fechar aba ativa escolhe uma vizinha válida e persiste a navegação", async ({
  page,
}) => {
  await visit(page);
  await page
    .getByRole("button", { name: "Fechar aba Projeto Aurora", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Projeto Boreal", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Equipes", exact: true }).click();
  await page.getByRole("button", { name: "Lista 1", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("table", { name: "Tarefas do projeto", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Equipes", exact: true }),
  ).toHaveAttribute("aria-expanded", "false");
  const state = await saved(page);
  expect(state.navigation).toMatchObject({
    activeProjectId: "project-b",
    openProjectIds: ["project-b"],
    activeViewTab: "list",
    teamsExpanded: false,
  });
});

test("isola pesquisa, paleta global e filtros; restaura preferências por projeto", async ({
  page,
}) => {
  await visit(page);
  const initialTasks = (await saved(page)).tasks;
  const search = page.getByRole("textbox", {
    name: "Buscar tarefas",
    exact: true,
  });
  await search.fill("Segredo Boreal");
  await expect(page.locator("section article")).toHaveCount(0);
  await expect(
    page.getByText("Nenhuma tarefa encontrada.", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("option")).toHaveCount(0);
  await page
    .getByRole("textbox", { name: "Pesquisa global de tarefas", exact: true })
    .press("Escape");
  await search.fill("Aurora");
  await page.getByRole("button", { name: "Prioridade", exact: true }).click();
  await page.getByRole("button", { name: "Alta", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("section article")).toHaveCount(1);
  await openProject(page, "Projeto Boreal");
  await expect(search).toHaveValue("");
  await expect(card(page, "B-01")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Limpar filtros", exact: true }),
  ).toHaveCount(0);
  await openProject(page, "Projeto Aurora");
  await expect(search).toHaveValue("Aurora");
  await expect(page.locator("section article")).toHaveCount(1);
  await page.reload();
  await expect(search).toHaveValue("Aurora");
  await expect(page.locator("section article")).toHaveCount(1);
  expect((await saved(page)).tasks).toEqual(initialTasks);
});

test("Kanban reordena e muda status sem alterar tarefas de outro projeto", async ({
  page,
}) => {
  await visit(page);
  const other = (await saved(page)).tasks.find((task) => task.id === "b1");
  await card(page, "A-01").focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await expect(
    page
      .getByRole("region", { name: "Coluna Pendente", exact: true })
      .locator("article > div:first-child > span"),
  ).toHaveText(["A-02", "A-01"]);
  await page.keyboard.press("Space");
  await expect
    .poll(async () =>
      (await saved(page)).tasks
        .filter((task) => task.projectId === "project-a")
        .map((task) => task.code),
    )
    .toEqual(["A-02", "A-01"]);
  expect((await saved(page)).tasks.find((task) => task.id === "b1")).toEqual(
    other,
  );
  await page
    .getByRole("button", { name: "Abrir ações da tarefa A-01", exact: true })
    .click();
  await page.getByRole("menuitem", { name: "Concluído", exact: true }).click();
  await page.reload();
  await expect(
    page
      .getByRole("region", { name: "Coluna Concluído", exact: true })
      .locator("article"),
  ).toContainText("A-01");
  expect((await saved(page)).tasks.find((task) => task.id === "b1")).toEqual(
    other,
  );
});

test("cria tarefa no projeto ativo, duplica, transfere e exclui sem misturar projetos", async ({
  page,
}) => {
  await visit(page);
  await page
    .getByRole("button", { name: "Adicionar tarefa", exact: true })
    .click();
  await page.locator("#task-title-input").fill("Entrega Aurora");
  await expect(page.locator("#task-project-input")).toHaveValue("project-a");
  await expect(
    page
      .getByRole("dialog", { name: "Nova Tarefa", exact: true })
      .getByRole("button", { name: "Ana Silva", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Criar tarefa", exact: true }).click();
  await expect(card(page, "TF-25")).toBeVisible();
  await page
    .getByRole("button", { name: "Abrir ações da tarefa TF-25", exact: true })
    .click();
  await page
    .getByRole("menuitem", { name: "Duplicar tarefa", exact: true })
    .click();
  await expect(card(page, "TF-26")).toBeVisible();
  await card(page, "TF-25").click();
  await page.locator("#task-project-input").selectOption("project-b");
  await page
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .click();
  await expect(card(page, "TF-25")).toHaveCount(0);
  await openProject(page, "Projeto Boreal");
  await expect(card(page, "TF-25")).toBeVisible();
  await expect(card(page, "TF-26")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Abrir ações da tarefa TF-25", exact: true })
    .click();
  await page
    .getByRole("menuitem", { name: "Excluir tarefa", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Excluir tarefa", exact: true })
    .click();
  await page.reload();
  await expect(card(page, "TF-25")).toHaveCount(0);
  expect(
    (await saved(page)).tasks.find((task) => task.code === "TF-26")?.projectId,
  ).toBe("project-a");
});

test("excluir projeto exige transferência explícita e preserva tarefas e referências", async ({
  page,
}) => {
  await visit(page);
  const initial = await saved(page);
  await entityAction(page, "projeto", "Projeto Aurora", "Excluir");
  await expect(
    page.getByRole("button", { name: "Excluir projeto", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  expect(await saved(page)).toEqual(initial);
  await entityAction(page, "projeto", "Projeto Aurora", "Excluir");
  await page
    .getByLabel("Transferir tarefas para *", { exact: true })
    .selectOption("project-b");
  await page
    .getByRole("button", { name: "Excluir projeto", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Projeto Boreal", exact: true }),
  ).toBeVisible();
  const state = await saved(page);
  expect(state.projects.some((project) => project.id === "project-a")).toBe(
    false,
  );
  expect(state.tasks).toEqual(
    initial.tasks.map((task) => ({ ...task, projectId: "project-b" })),
  );
  expect(state.navigation.openProjectIds).toEqual(["project-b"]);
  await page.reload();
  await expect(page.locator("section article")).toHaveCount(3);
});

test("impede exclusão do último projeto com tarefas", async ({ page }) => {
  const state = fixture();
  state.projects = state.projects.slice(0, 1);
  state.tasks = state.tasks.filter((task) => task.projectId === "project-a");
  state.navigation.openProjectIds = ["project-a"];
  await visit(page, state);
  await entityAction(page, "projeto", "Projeto Aurora", "Excluir");
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Crie outro projeto",
  );
  await expect(
    page.getByRole("button", { name: "Excluir projeto", exact: true }),
  ).toBeDisabled();
  expect((await saved(page)).tasks).toEqual(state.tasks);
});

test("exclui último projeto vazio e mantém workspace vazio após recarregar", async ({
  page,
}) => {
  const state = fixture();
  state.projects = state.projects.slice(0, 1);
  state.tasks = [];
  state.members = [];
  state.teams = [];
  state.projects[0].teamId = null;
  state.projects[0].ownerId = null;
  state.navigation.openProjectIds = ["project-a"];
  await visit(page, state);
  await entityAction(page, "projeto", "Projeto Aurora", "Excluir");
  await page
    .getByRole("button", { name: "Excluir projeto", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Nenhum projeto aberto", exact: true }),
  ).toBeVisible();
  const empty = await saved(page);
  expect(empty.projects).toEqual([]);
  expect(empty.tasks).toEqual([]);
  expect(empty.teams).toEqual([]);
  expect(empty.members).toEqual([]);
  await createProject(page, "Recomeço");
  await expect(page.locator("section article")).toHaveCount(0);
});

test("cria e edita equipe com membros, associa projeto e exclui sem apagar dados", async ({
  page,
}) => {
  await visit(page);
  const initialTasks = (await saved(page)).tasks;
  await page
    .getByRole("button", { name: "Adicionar equipe", exact: true })
    .click();
  await page
    .getByLabel("Nome da equipe *", { exact: true })
    .fill("Equipe Horizonte");
  await page.getByRole("button", { name: "Ana Silva", exact: true }).click();
  await page.getByRole("button", { name: "Criar equipe", exact: true }).click();
  await expect(
    page.getByRole("button", {
      name: "Gerenciar equipe Equipe Horizonte",
      exact: true,
    }),
  ).toContainText("1");
  await entityAction(page, "equipe", "Equipe Horizonte", "Editar");
  await page
    .getByLabel("Nome da equipe *", { exact: true })
    .fill("Equipe Horizonte revisada");
  await page.getByRole("button", { name: "Bruno Souza", exact: true }).click();
  await page
    .getByRole("button", { name: "Salvar equipe", exact: true })
    .click();
  const teamId = (await saved(page)).teams.find(
    (team) => team.name === "Equipe Horizonte revisada",
  )!.id;
  await entityAction(page, "projeto", "Projeto Aurora", "Editar");
  await page.getByLabel("Equipe", { exact: true }).selectOption(teamId);
  await page
    .getByRole("button", { name: "Salvar projeto", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Gerenciar membros do workspace",
      exact: true,
    }),
  ).toContainText("Equipe Horizonte revisada");
  await entityAction(page, "equipe", "Equipe Horizonte revisada", "Excluir");
  await expect(
    page.getByRole("dialog", { name: "Excluir equipe", exact: true }),
  ).toContainText("1 projetos associados");
  await page
    .getByRole("button", { name: "Excluir equipe", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Gerenciar membros do workspace",
      exact: true,
    }),
  ).toContainText("Sem equipe");
  await page.reload();
  const state = await saved(page);
  expect(state.tasks).toEqual(initialTasks);
  expect(state.members).toEqual(fixture().members);
  expect(
    state.projects.find((project) => project.id === "project-a")?.teamId,
  ).toBeNull();
});

test("alterar membros da equipe preserva responsáveis existentes e atualiza opções de novas tarefas", async ({
  page,
}) => {
  await visit(page);
  await entityAction(page, "equipe", "Equipe Aurora", "Editar");
  await page.getByRole("button", { name: "Ana Silva", exact: true }).click();
  await page.getByRole("button", { name: "Bruno Souza", exact: true }).click();
  await page
    .getByRole("button", { name: "Salvar equipe", exact: true })
    .click();
  expect(
    (await saved(page)).tasks.find((task) => task.id === "a1")?.assignees[0].id,
  ).toBe("ana");
  await page
    .getByRole("button", { name: "Adicionar tarefa", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Nova Tarefa", exact: true });
  await expect(
    dialog.getByRole("button", { name: "Bruno Souza", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    dialog.getByRole("button", { name: "Ana Silva", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await card(page, "A-01").click();
  await expect(
    page
      .getByRole("dialog", { name: "Editar Tarefa", exact: true })
      .getByRole("button", { name: "Ana Silva", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("gerencia membros e propaga edição e substituição para tarefas, equipes e responsáveis de projetos", async ({
  page,
}) => {
  await visit(page);
  await page
    .getByRole("button", { name: "Configurações", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Gerenciar membros", exact: true })
    .click();
  await page.getByRole("button", { name: "Novo membro", exact: true }).click();
  await page.getByLabel("Nome do membro *", { exact: true }).fill("Carla Lima");
  await page.getByRole("button", { name: "Criar membro", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Editar membro Carla Lima", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Editar membro Ana Silva", exact: true })
    .click();
  await page
    .getByLabel("Nome do membro *", { exact: true })
    .fill("Ana Ribeiro");
  await page
    .getByRole("button", { name: "Salvar membro", exact: true })
    .click();
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(
    card(page, "A-01").getByTitle("Ana Ribeiro", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Gerenciar membros do workspace",
      exact: true,
    }),
  ).toContainText("Ana Ribeiro");
  await page
    .getByRole("button", { name: "Configurações", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Gerenciar membros", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Excluir membro Ana Ribeiro", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Excluir membro", exact: true }),
  ).toBeDisabled();
  await page
    .getByLabel("Substituir responsável por *", { exact: true })
    .selectOption("bruno");
  await page
    .getByRole("button", { name: "Excluir membro", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Excluir membro Carla Lima", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Excluir membro", exact: true })
    .click();
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.reload();
  const state = await saved(page);
  expect(state.members.map((member) => member.id)).toEqual(["bruno"]);
  expect(
    state.tasks.every((task) =>
      task.assignees.every((member) => member.id === "bruno"),
    ),
  ).toBe(true);
  expect(
    state.projects.find((project) => project.id === "project-a")?.ownerId,
  ).toBe("bruno");
  expect(
    state.teams.every((team) => team.memberIds.every((id) => id === "bruno")),
  ).toBe(true);
});

test("fluxo mobile mantém sidebar, criação de projeto e modais acessíveis", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page);
  await page
    .getByRole("button", { name: "Abrir menu lateral", exact: true })
    .click();
  await page.getByRole("button", { name: "Novo projeto", exact: true }).click();
  const dialog = page.getByRole("dialog", {
    name: "Novo projeto",
    exact: true,
  });
  const mobileProjectName =
    "Projeto de planejamento e entregas das equipes de produto, design e desenvolvimento para o próximo trimestre";
  await page
    .getByLabel("Nome do projeto *", { exact: true })
    .fill(mobileProjectName);
  await page.keyboard.press("Control+k");
  await expect(dialog).toBeVisible();
  await page
    .getByRole("button", { name: "Criar projeto", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: mobileProjectName, exact: true }),
  ).toBeVisible();
  expect(
    (await page
      .getByRole("heading", { name: mobileProjectName, exact: true })
      .boundingBox())!.height,
  ).toBeLessThan(35);
  await page
    .getByRole("button", { name: "Abrir menu lateral", exact: true })
    .click();
  await openProject(page, "Projeto Aurora");
  await expect(card(page, "A-01")).toBeVisible();
});

test("fluxo completo de novo membro, equipe, projeto e responsável da tarefa", async ({
  page,
}) => {
  await visit(page);
  await page
    .getByRole("button", { name: "Configurações", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Gerenciar membros", exact: true })
    .click();
  await page.getByRole("button", { name: "Novo membro", exact: true }).click();
  await page
    .getByLabel("Nome do membro *", { exact: true })
    .fill("Diana Alves");
  await page.getByRole("button", { name: "Criar membro", exact: true }).click();
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page
    .getByRole("button", { name: "Adicionar equipe", exact: true })
    .click();
  await page
    .getByLabel("Nome da equipe *", { exact: true })
    .fill("Equipe Diana");
  await page.getByRole("button", { name: "Diana Alves", exact: true }).click();
  await page.getByRole("button", { name: "Criar equipe", exact: true }).click();
  const teamId = (await saved(page)).teams.find(
    (team) => team.name === "Equipe Diana",
  )!.id;
  await page.getByRole("button", { name: "Nova aba", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Abrir projeto", exact: true })
    .getByRole("button", { name: "Novo projeto", exact: true })
    .click();
  await page
    .getByLabel("Nome do projeto *", { exact: true })
    .fill("Projeto Diana");
  await page.getByLabel("Equipe", { exact: true }).selectOption(teamId);
  await page
    .getByRole("button", { name: "Criar projeto", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Adicionar tarefa", exact: true })
    .click();
  await page.locator("#task-title-input").fill("Entrega de Diana");
  await expect(
    page
      .getByRole("dialog", { name: "Nova Tarefa", exact: true })
      .getByRole("button", { name: "Diana Alves", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Criar tarefa", exact: true }).click();
  await page.reload();
  await expect(
    card(page, "TF-25").getByTitle("Diana Alves", { exact: true }),
  ).toBeVisible();
  const state = await saved(page);
  const projectId = state.projects.find(
    (project) => project.name === "Projeto Diana",
  )!.id;
  const memberId = state.members.find(
    (member) => member.name === "Diana Alves",
  )!.id;
  expect(
    state.projects.find((project) => project.id === projectId)?.teamId,
  ).toBe(teamId);
  expect(state.teams.find((team) => team.id === teamId)?.memberIds).toEqual([
    memberId,
  ]);
  expect(state.tasks.find((task) => task.code === "TF-25")).toMatchObject({
    projectId,
    assignees: [{ id: memberId, name: "Diana Alves", initials: "DA" }],
  });
});

test("menus e modais de projeto mantêm foco e navegação pelo teclado", async ({
  page,
}) => {
  await visit(page);
  const opener = page
    .getByRole("button", {
      name: "Ações do projeto Projeto Aurora",
      exact: true,
    })
    .first();
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("menuitem", { name: "Editar projeto", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("menuitem", { name: "Excluir projeto", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(
    page.getByLabel("Nome do projeto *", { exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Fechar modal", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Salvar projeto", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});
