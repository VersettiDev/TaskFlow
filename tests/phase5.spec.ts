import { expect, test, type Page } from "@playwright/test";
import { initialNavigation } from "../src/lib/workspace-state";
import { formatDisplayDate } from "../src/lib/date-utils";
import type {
  BoardViewTabId,
  PersistedWorkspaceState,
  TaskItem,
} from "../src/types/taskflow";

function fixture(view: BoardViewTabId = "overview"): PersistedWorkspaceState {
  const member = {
    id: "ana",
    name: "Ana Silva",
    initials: "AS",
    avatarBg: "#6366f1",
  };
  const secondMember = {
    id: "bruno",
    name: "Bruno Souza",
    initials: "BS",
    avatarBg: "#10b981",
  };
  const task = (
    id: string,
    title: string,
    status: TaskItem["status"],
    priority: TaskItem["priority"],
    date: string,
  ): TaskItem => ({
    id,
    code: `A-${id.slice(1).padStart(2, "0")}`,
    title,
    status,
    priority,
    dueDateISO: date,
    dueDate: formatDisplayDate(date),
    projectId: "project-a",
    organization: "Cliente Aurora",
    description: "Planejamento local",
    assignees: [member],
    subtasksCount: 2,
    subtasks: [
      { id: `${id}-1`, title: "Planejar", completed: true },
      { id: `${id}-2`, title: "Revisar", completed: false },
    ],
  });
  return {
    members: [member, secondMember],
    teams: [],
    projects: [
      {
        id: "project-a",
        name: "Projeto Aurora",
        description: "Planejamento Aurora",
        teamId: null,
        ownerId: "ana",
      },
      {
        id: "project-b",
        name: "Projeto Boreal",
        description: "Planejamento Boreal",
        teamId: null,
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
      task("a3", "Gamma entrega limite", "in_progress", "alta", "2026-12-17"),
      task("a1", "Zeta atrasada", "pending", "alta", "2026-12-09"),
      task("a6", "Entrega de janeiro", "todo", "baixa", "2027-01-02"),
      task("a4", "Concluída antiga", "done", "baixa", "2026-12-01"),
      task("a2", "Alpha entrega hoje", "todo", "media", "2026-12-10"),
      task("a8", "Sem prazo válido", "todo", "alta", "2026-02-30"),
      task("a7", "Beta atrasada", "pending", "media", "2026-11-30"),
      task("a5", "Concluída hoje", "done", "media", "2026-12-10"),
      {
        ...task("b1", "Segredo Boreal", "done", "alta", "2026-12-10"),
        code: "B-01",
        projectId: "project-b",
        assignees: [secondMember],
      },
    ],
    nextCodeNumber: 30,
    navigation: {
      ...initialNavigation(),
      activeProjectId: "project-a",
      openProjectIds: ["project-a", "project-b"],
      activeNav: "tasks",
      activeViewTab: view,
    },
  };
}

async function saved(page: Page): Promise<PersistedWorkspaceState> {
  return page.evaluate(
    () => JSON.parse(localStorage.getItem("taskflow-tasks-storage")!).state,
  );
}

async function visit(page: Page, state = fixture()) {
  await page.clock.setFixedTime(new Date("2026-12-10T12:00:00"));
  await page.addInitScript((state) => {
    if (!localStorage.getItem("taskflow-phase5-seeded")) {
      localStorage.setItem(
        "taskflow-tasks-storage",
        JSON.stringify({ state, version: 2 }),
      );
      localStorage.setItem("taskflow-phase5-seeded", "true");
    }
  }, state);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Projeto Aurora", exact: true }),
  ).toBeVisible();
}

const view = (page: Page, name: string) =>
  page.getByRole("main").getByRole("button", { name, exact: true }).click();
const edit = (page: Page, code: string) =>
  page.getByRole("button", { name: new RegExp(`^Editar tarefa ${code}:`) });
const table = (page: Page) =>
  page.getByRole("table", { name: "Tarefas do projeto", exact: true });
const calendar = (page: Page) =>
  page.getByRole("region", { name: "Calendário de tarefas", exact: true });
const openProject = (page: Page, name: string) =>
  page
    .getByRole("button", { name: `Abrir projeto ${name}`, exact: true })
    .click();
const metric = (page: Page, label: string) =>
  page.getByRole("region", { name: label, exact: true });
const codes = async (page: Page) =>
  table(page).locator("tbody tr td:first-child").allTextContents();

const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") messages.push(message.text());
  });
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

test("visão geral calcula indicadores, distribuições e conclusão reais do projeto", async ({
  page,
}) => {
  await visit(page);
  await expect(metric(page, "Total de tarefas")).toContainText("8");
  await expect(metric(page, "Conclusão")).toContainText("25%");
  await expect(metric(page, "Conclusão")).toContainText("2 de 8 concluídas");
  await expect(metric(page, "Atrasadas")).toContainText("2");
  await expect(metric(page, "Próximos 7 dias")).toContainText("2");
  await expect(
    page.getByRole("img", { name: "25% concluído: 2 de 8 tarefas" }),
  ).toBeVisible();
  const status = metric(page, "Tarefas por status");
  await expect(
    status.getByRole("button", { name: "Pendente: 2 tarefas (25%)" }),
  ).toBeVisible();
  await expect(
    status.getByRole("button", { name: "A fazer: 3 tarefas (38%)" }),
  ).toBeVisible();
  await expect(
    status.getByRole("button", { name: "Em andamento: 1 tarefas (13%)" }),
  ).toBeVisible();
  await expect(
    metric(page, "Tarefas por prioridade").getByRole("button", {
      name: "Alta: 3 tarefas (38%)",
    }),
  ).toBeVisible();
  await expect(page.getByText("Segredo Boreal", { exact: true })).toHaveCount(
    0,
  );
});

test("entregas ignoram concluídas e datas inválidas e incluem hoje e o sétimo dia", async ({
  page,
}) => {
  await visit(page);
  const overdue = metric(page, "Tarefas atrasadas"),
    upcoming = metric(page, "Próximas entregas");
  await expect(overdue.getByRole("button")).toHaveCount(2);
  await expect(overdue.getByRole("button").first()).toContainText(
    "Beta atrasada",
  );
  await expect(upcoming.getByRole("button")).toHaveCount(2);
  await expect(upcoming).toContainText("Alpha entrega hoje");
  await expect(upcoming).toContainText("Gamma entrega limite");
  await expect(overdue).not.toContainText("Concluída");
  await expect(upcoming).not.toContainText("Concluída");
  await expect(overdue).not.toContainText("Sem prazo válido");
});

test("gráficos respondem a mouse e teclado e abrem a lista sem filtros conflitantes", async ({
  page,
}) => {
  const state = fixture();
  state.navigation.projectPreferences["project-a"] = {
    searchQuery: "sem resultado",
    filters: {
      statuses: ["done"],
      priorities: [],
      assigneeIds: ["bruno"],
      deadlinePreset: "overdue",
      customDateISO: "",
    },
  };
  await visit(page, state);
  // A visão geral sempre resume o projeto inteiro, inclusive com preferências salvas.
  await expect(metric(page, "Total de tarefas")).toContainText("8");
  const bar = metric(page, "Tarefas por status").getByRole("button", {
    name: "Pendente: 2 tarefas (25%)",
  });
  await bar.hover();
  await expect(page.getByRole("tooltip")).toHaveText(
    "Pendente: 2 de 8 tarefas · 25%",
  );
  await bar.focus();
  await bar.press("Enter");
  await expect(table(page).locator("tbody tr")).toHaveCount(2);
  expect(await codes(page)).toEqual(["A-01", "A-07"]);
  const preferences = (await saved(page)).navigation.projectPreferences[
    "project-a"
  ];
  expect(preferences.searchQuery).toBe("");
  expect(preferences.filters).toMatchObject({
    statuses: ["pending"],
    priorities: [],
    assigneeIds: [],
    deadlinePreset: "all",
  });
});

test("prioridades e segmentos de progresso permitem explorar as tarefas correspondentes", async ({
  page,
}) => {
  await visit(page);
  await metric(page, "Tarefas por prioridade")
    .getByRole("button", { name: "Alta: 3 tarefas (38%)" })
    .click();
  expect(await codes(page)).toEqual(["A-03", "A-01", "A-08"]);
  await view(page, "Visão geral");
  const completed = page.getByRole("button", {
    name: "Concluídas: 2 tarefas",
    exact: true,
  });
  await completed.focus();
  await expect(page.getByRole("tooltip")).toHaveText(
    "2 de 8 tarefas concluídas",
  );
  await completed.press("Enter");
  expect(await codes(page)).toEqual(["A-04", "A-05"]);
  await view(page, "Visão geral");
  await page
    .getByRole("button", { name: "Em aberto: 6 tarefas", exact: true })
    .click();
  await expect(table(page).locator("tbody tr")).toHaveCount(6);
});

test("editar uma entrega atualiza métricas imediatamente sem sair da visão geral", async ({
  page,
}) => {
  await visit(page);
  await edit(page, "A-01").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Concluído", exact: true }).click();
  await dialog
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .click();
  await expect(metric(page, "Conclusão")).toContainText("38%");
  await expect(metric(page, "Atrasadas")).toContainText("1");
  await page.reload();
  await expect(metric(page, "Conclusão")).toContainText("38%");
});

test("projetos vazios e alternância não compartilham indicadores nem tarefas", async ({
  page,
}) => {
  await visit(page);
  await openProject(page, "Projeto Boreal");
  await view(page, "Visão geral");
  await expect(metric(page, "Total de tarefas")).toContainText("1");
  await expect(metric(page, "Conclusão")).toContainText("100%");
  await openProject(page, "Projeto Vazio");
  await view(page, "Visão geral");
  await expect(metric(page, "Conclusão")).toContainText("0%");
  await expect(
    page.getByRole("img", { name: "0% concluído: 0 de 0 tarefas" }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText("NaN");
  await expect(metric(page, "Tarefas atrasadas")).toContainText(
    "Nenhuma tarefa em aberto está atrasada.",
  );
  await view(page, "Lista 0");
  await expect(table(page)).toContainText("Nenhuma tarefa encontrada.");
  await view(page, "Calendário");
  await expect(calendar(page)).toContainText("0 tarefas neste mês");
  await expect(
    calendar(page).getByRole("button", { name: /^Editar tarefa/ }),
  ).toHaveCount(0);
});

test("lista exibe informações, responsáveis, subtarefas e datas inválidas sem inventar prazos", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  await expect(table(page).locator("tbody tr")).toHaveCount(8);
  const row = table(page).getByRole("row").filter({ hasText: "A-01" });
  await expect(row).toContainText("Cliente Aurora");
  await expect(row).toContainText("09 dez, 2026");
  await expect(row).toContainText("1/2");
  await expect(row.getByTitle("Ana Silva")).toBeVisible();
  await expect(
    table(page).getByRole("row").filter({ hasText: "A-08" }),
  ).toContainText("Sem prazo válido");
  expect(await codes(page)).toEqual([
    "A-03",
    "A-01",
    "A-06",
    "A-04",
    "A-02",
    "A-08",
    "A-07",
    "A-05",
  ]);
});

test("ordenação por código, título, status e prioridade preserva a ordem do Kanban", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  const initial = (await saved(page)).tasks;
  await table(page)
    .getByRole("button", { name: "Código", exact: true })
    .click();
  expect(await codes(page)).toEqual([
    "A-01",
    "A-02",
    "A-03",
    "A-04",
    "A-05",
    "A-06",
    "A-07",
    "A-08",
  ]);
  await expect(
    table(page).getByRole("columnheader", { name: "Código", exact: true }),
  ).toHaveAttribute("aria-sort", "ascending");
  await table(page)
    .getByRole("button", { name: "Código", exact: true })
    .click();
  expect((await codes(page))[0]).toBe("A-08");
  await table(page)
    .getByRole("button", { name: "Tarefa", exact: true })
    .click();
  expect((await codes(page))[0]).toBe("A-02");
  await table(page)
    .getByRole("button", { name: "Status", exact: true })
    .click();
  expect((await codes(page)).slice(0, 2)).toEqual(["A-01", "A-07"]);
  await table(page)
    .getByRole("button", { name: "Prioridade", exact: true })
    .click();
  expect((await codes(page)).slice(0, 3)).toEqual(["A-03", "A-01", "A-08"]);
  expect((await saved(page)).tasks).toEqual(initial);
  await view(page, "Restaurar ordem do quadro");
  expect(await codes(page)).toEqual(
    initial
      .filter((task) => task.projectId === "project-a")
      .map((task) => task.code),
  );
});

test("ordenação de prazos mantém datas ausentes por último nos dois sentidos", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  const header = table(page).getByRole("button", {
    name: "Prazo",
    exact: true,
  });
  await header.click();
  const asc = await codes(page);
  expect(asc[0]).toBe("A-07");
  expect(asc.at(-1)).toBe("A-08");
  await header.click();
  const desc = await codes(page);
  expect(desc[0]).toBe("A-06");
  expect(desc.at(-1)).toBe("A-08");
});

test("edição rápida de status e prioridade atualiza outras visões e persiste", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  const other = (await saved(page)).tasks.find((task) => task.id === "b1");
  await page
    .getByRole("combobox", { name: "Status de A-01", exact: true })
    .selectOption("done");
  await page
    .getByRole("combobox", { name: "Prioridade de A-01", exact: true })
    .selectOption("baixa");
  await view(page, "Visão geral");
  await expect(metric(page, "Conclusão")).toContainText("38%");
  await view(page, "Quadro");
  const doneColumn = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Concluído", exact: true }),
  });
  await expect(
    doneColumn.locator("article").filter({ hasText: "A-01" }),
  ).toContainText("Baixa");
  await view(page, "Lista 8");
  await page.reload();
  await expect(
    page.getByRole("combobox", { name: "Status de A-01", exact: true }),
  ).toHaveValue("done");
  await expect(
    page.getByRole("combobox", { name: "Prioridade de A-01", exact: true }),
  ).toHaveValue("baixa");
  expect((await saved(page)).tasks.find((task) => task.id === "b1")).toEqual(
    other,
  );
});

test("pesquisa e quatro filtros combinados são compartilhados entre lista, quadro e calendário", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  await page
    .getByRole("textbox", { name: "Buscar tarefas", exact: true })
    .fill("Gamma");
  await expect(table(page).locator("tbody tr")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Status", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Em andamento", exact: true }).click();
  await page
    .getByRole("button", { name: "Prioridade", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Alta", exact: true }).click();
  await page
    .getByRole("button", { name: "Responsável", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Ana Silva", exact: true }).click();
  await page
    .getByRole("button", { name: "Prazo", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Próximos 7 dias", exact: true })
    .click();
  expect(await codes(page)).toEqual(["A-03"]);
  await view(page, "Calendário");
  await expect(
    calendar(page).getByRole("button", { name: /^Editar tarefa/ }),
  ).toHaveCount(1);
  await expect(edit(page, "A-03")).toBeVisible();
  await view(page, "Quadro");
  await expect(page.locator("section article")).toHaveCount(1);
  await view(page, "Lista 1");
  await page.reload();
  expect(await codes(page)).toEqual(["A-03"]);
  await view(page, "Limpar filtros");
  await expect(table(page).locator("tbody tr")).toHaveCount(8);
});

test("menu contextual compartilhado permite editar, duplicar, mover e excluir pela lista", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  const action = () =>
    page
      .getByRole("button", { name: "Abrir ações da tarefa A-01", exact: true })
      .click();
  await action();
  await page
    .getByRole("menuitem", { name: "Editar tarefa", exact: true })
    .click();
  await expect(page.locator("#task-title-input")).toHaveValue("Zeta atrasada");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  await action();
  await page
    .getByRole("menuitem", { name: "Duplicar tarefa", exact: true })
    .click();
  await expect(table(page).locator("tbody tr")).toHaveCount(9);
  await expect(table(page)).toContainText("Zeta atrasada (Cópia)");
  await action();
  await page
    .getByRole("menuitem", { name: "Em andamento", exact: true })
    .click();
  await expect(
    page.getByRole("combobox", { name: "Status de A-01", exact: true }),
  ).toHaveValue("in_progress");
  await action();
  await page.getByRole("menuitem", { name: "Baixa", exact: true }).click();
  await expect(
    page.getByRole("combobox", { name: "Prioridade de A-01", exact: true }),
  ).toHaveValue("baixa");
  await action();
  await page
    .getByRole("menuitem", { name: "Excluir tarefa", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  await expect(edit(page, "A-01")).toBeVisible();
  await action();
  await page
    .getByRole("menuitem", { name: "Excluir tarefa", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Excluir tarefa", exact: true })
    .click();
  await expect(edit(page, "A-01")).toHaveCount(0);
  await page.reload();
  await expect(table(page).locator("tbody tr")).toHaveCount(8);
});

test("atalho global e busca da topbar abrem edição preservando a visualização atual", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  await page.keyboard.press("Control+k");
  const searchDialog = page.getByRole("dialog");
  await searchDialog
    .getByRole("textbox", { name: "Pesquisa global de tarefas", exact: true })
    .fill("Zeta");
  await searchDialog.getByRole("option").first().click();
  await expect(page.locator("#task-title-input")).toHaveValue("Zeta atrasada");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  await expect(table(page)).toBeVisible();
  await view(page, "Calendário");
  await page
    .getByRole("textbox", { name: "Buscar tarefas", exact: true })
    .fill("Gamma");
  await page
    .getByRole("button", { name: /Gamma entrega limite/ })
    .first()
    .click();
  await expect(page.locator("#task-title-input")).toHaveValue(
    "Gamma entrega limite",
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  await expect(calendar(page)).toBeVisible();
});

test("calendário mensal usa prazos reais, dias adjacentes e sinaliza datas inválidas", async ({
  page,
}) => {
  await visit(page, fixture("calendar"));
  await expect(
    calendar(page).getByRole("heading", {
      name: "dezembro de 2026",
      exact: true,
    }),
  ).toBeVisible();
  await expect(calendar(page)).toContainText("5 tarefas neste mês");
  await expect(
    calendar(page).getByRole("button", { name: /^Criar tarefa em/ }),
  ).toHaveCount(42);
  await expect(
    calendar(page)
      .getByRole("region", { name: "10 de dezembro de 2026", exact: true })
      .getByRole("button", { name: /^Editar tarefa/ }),
  ).toHaveCount(2);
  await expect(edit(page, "A-07")).toBeVisible(); // 30/11 na primeira semana.
  await expect(edit(page, "A-06")).toBeVisible(); // 02/01 na última semana.
  await expect(edit(page, "A-08")).toHaveCount(0);
  await expect(
    page.getByRole("status").filter({ hasText: "sem prazo válido" }),
  ).toContainText("1 tarefa");
  await expect(
    calendar(page).getByRole("button", {
      name: "Criar tarefa em 10 de dezembro de 2026",
      exact: true,
    }),
  ).toHaveAttribute("aria-current", "date");
});

test("navegação entre meses cruza o ano e Hoje retorna ao mês atual", async ({
  page,
}) => {
  await visit(page, fixture("calendar"));
  await view(page, "Próximo mês");
  await expect(
    calendar(page).getByRole("heading", {
      name: "janeiro de 2027",
      exact: true,
    }),
  ).toBeVisible();
  await expect(calendar(page)).toContainText("1 tarefa neste mês");
  await view(page, "Mês anterior");
  await view(page, "Mês anterior");
  await expect(
    calendar(page).getByRole("heading", {
      name: "novembro de 2026",
      exact: true,
    }),
  ).toBeVisible();
  await view(page, "Hoje");
  await expect(
    calendar(page).getByRole("heading", {
      name: "dezembro de 2026",
      exact: true,
    }),
  ).toBeVisible();
});

test("calendário contempla fevereiro bissexto sem deslocar os dias", async ({
  page,
}) => {
  await visit(page, fixture("calendar"));
  await page.clock.setFixedTime(new Date("2028-02-15T12:00:00"));
  await view(page, "Hoje");
  await expect(
    calendar(page).getByRole("heading", {
      name: "fevereiro de 2028",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    calendar(page).getByRole("button", {
      name: "Criar tarefa em 29 de fevereiro de 2028",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    calendar(page).getByRole("button", { name: /^Criar tarefa em/ }),
  ).toHaveCount(42);
  await view(page, "Próximo mês");
  await expect(
    calendar(page).getByRole("heading", { name: "março de 2028", exact: true }),
  ).toBeVisible();
});

test("criação pelo dia selecionado define prazo e projeto e persiste em todas as visões", async ({
  page,
}) => {
  await visit(page, fixture("calendar"));
  await view(page, "Criar tarefa em 20 de dezembro de 2026");
  await expect(page.locator("#task-date-input")).toHaveValue("2026-12-20");
  await expect(page.locator("#task-project-input")).toHaveValue("project-a");
  await page.locator("#task-title-input").fill("Criada pelo calendário");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Criar tarefa", exact: true })
    .click();
  const day = calendar(page).getByRole("region", {
    name: "20 de dezembro de 2026",
    exact: true,
  });
  await expect(day).toContainText("Criada pelo calendário");
  const created = (await saved(page)).tasks.find(
    (task) => task.title === "Criada pelo calendário",
  )!;
  expect(created).toMatchObject({
    projectId: "project-a",
    dueDateISO: "2026-12-20",
    status: "todo",
  });
  await page.reload();
  await expect(day).toContainText("Criada pelo calendário");
  await view(page, "Lista 9");
  await expect(
    table(page).getByRole("row").filter({ hasText: created.code }),
  ).toContainText("20 dez, 2026");
  await view(page, "Visão geral");
  await expect(metric(page, "Total de tarefas")).toContainText("9");
});

test("cancelar criação não altera dados e não reutiliza o prazo anterior no cabeçalho", async ({
  page,
}) => {
  await visit(page, fixture("calendar"));
  const initial = (await saved(page)).tasks;
  await view(page, "Criar tarefa em 25 de dezembro de 2026");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Adicionar tarefa", exact: true })
    .click();
  await expect(page.locator("#task-date-input")).toHaveValue("2026-12-10");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  expect((await saved(page)).tasks).toEqual(initial);
});

test("editar prazo no calendário move o evento, atualiza contadores e preserva o mês", async ({
  page,
}) => {
  await visit(page, fixture("calendar"));
  await edit(page, "A-02").click();
  await page.locator("#task-date-input").fill("2027-01-15");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .click();
  await expect(calendar(page)).toContainText("4 tarefas neste mês");
  await expect(
    calendar(page).getByRole("heading", {
      name: "dezembro de 2026",
      exact: true,
    }),
  ).toBeVisible();
  await expect(edit(page, "A-02")).toHaveCount(0);
  await view(page, "Próximo mês");
  await expect(
    calendar(page).getByRole("region", {
      name: "15 de janeiro de 2027",
      exact: true,
    }),
  ).toContainText("Alpha entrega hoje");
  await expect(calendar(page)).toContainText("2 tarefas neste mês");
  await page.reload();
  await view(page, "Próximo mês");
  await expect(edit(page, "A-02")).toBeVisible();
});

test("calendário da sidebar é funcional e a preferência de visualização é restaurada", async ({
  page,
}) => {
  await visit(page);
  await page
    .locator("aside")
    .getByRole("button", { name: "Calendário", exact: true })
    .click();
  await expect(calendar(page)).toBeVisible();
  await page.reload();
  await expect(calendar(page)).toBeVisible();
  expect((await saved(page)).navigation).toMatchObject({
    activeNav: "calendar",
    activeViewTab: "calendar",
  });
  await view(page, "Lista 8");
  await expect(table(page)).toBeVisible();
  expect((await saved(page)).navigation.activeNav).toBe("tasks");
});

test("lista e calendário isolam projetos e atualizam o mesmo registro após transferir tarefa", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  await edit(page, "A-02").click();
  await page.locator("#task-project-input").selectOption("project-b");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .click();
  await expect(table(page).locator("tbody tr")).toHaveCount(7);
  await expect(edit(page, "A-02")).toHaveCount(0);
  await openProject(page, "Projeto Boreal");
  await view(page, "Lista 2");
  expect(await codes(page)).toEqual(["A-02", "B-01"]);
  await view(page, "Calendário");
  await expect(
    calendar(page).getByRole("button", { name: /^Editar tarefa/ }),
  ).toHaveCount(2);
  await expect(edit(page, "A-01")).toHaveCount(0);
  await view(page, "Visão geral");
  await expect(metric(page, "Conclusão")).toContainText("50%");
});

test("desktop e mobile mantêm a rolagem da lista e do calendário dentro do conteúdo", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  await expect(table(page)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  // A interação espera a animação de entrada terminar antes de medir o layout.
  await table(page)
    .getByRole("button", { name: "Tarefa", exact: true })
    .click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const scroll = table(page).locator("../..");
  await scroll.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  await expect(
    page.getByRole("button", {
      name: "Abrir ações da tarefa A-03",
      exact: true,
    }),
  ).toBeInViewport();
  await view(page, "Calendário");
  await expect(calendar(page)).toBeVisible();
  await view(page, "Hoje");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await calendar(page)
    .locator("..")
    .evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
  await expect(
    calendar(page).getByRole("button", { name: "Próximo mês", exact: true }),
  ).toBeInViewport();
});

test("datas legadas continuam disponíveis e prazos inválidos não ganham uma data fictícia", async ({
  page,
}) => {
  const state = fixture("calendar");
  const legacy = state.tasks.find((task) => task.id === "a2")!;
  delete legacy.dueDateISO;
  const invalid = state.tasks.find((task) => task.id === "a8")!;
  delete invalid.dueDateISO;
  invalid.dueDate = "prazo desconhecido";
  await visit(page, state);
  await expect(
    calendar(page).getByRole("region", {
      name: "10 de dezembro de 2026",
      exact: true,
    }),
  ).toContainText("Alpha entrega hoje");
  await expect(
    calendar(page)
      .getByRole("region", { name: "15 de dezembro de 2026", exact: true })
      .getByRole("button", { name: /^Editar tarefa/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("status").filter({ hasText: "sem prazo válido" }),
  ).toContainText("1 tarefa");
  await view(page, "Lista 8");
  await page
    .getByRole("button", { name: "Prazo", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Vence hoje", exact: true }).click();
  expect(await codes(page)).toEqual(["A-02", "A-05"]);
  await view(page, "Limpar filtros");
  await edit(page, "A-08").click();
  await expect(page.locator("#task-date-input")).toHaveValue("");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  expect(
    (await saved(page)).tasks.find((task) => task.id === "a8")?.dueDate,
  ).toBe("prazo desconhecido");
});

test("editar status sob filtro remove só a linha visível e mantém todas as tarefas", async ({
  page,
}) => {
  await visit(page, fixture("list"));
  const ids = (await saved(page)).tasks.map((task) => task.id);
  await page
    .getByRole("button", { name: "Status", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Pendente", exact: true }).click();
  await page.keyboard.press("Escape");
  expect(await codes(page)).toEqual(["A-01", "A-07"]);
  await page
    .getByRole("combobox", { name: "Status de A-01", exact: true })
    .selectOption("done");
  expect(await codes(page)).toEqual(["A-07"]);
  expect((await saved(page)).tasks.map((task) => task.id)).toEqual(ids);
  await view(page, "Limpar filtros");
  await expect(table(page).locator("tbody tr")).toHaveCount(8);
  await expect(
    page.getByRole("combobox", { name: "Status de A-01", exact: true }),
  ).toHaveValue("done");
});

test("todas as tarefas de um dia permanecem acessíveis com rolagem da célula", async ({
  page,
}) => {
  const state = fixture("calendar");
  for (let index = 0; index < 9; index++)
    state.tasks.push({
      ...state.tasks[4],
      id: `extra-${index}`,
      code: `E-${index}`,
      title: `Entrega adicional ${index}`,
    });
  await visit(page, state);
  const day = calendar(page).getByRole("region", {
    name: "10 de dezembro de 2026",
    exact: true,
  });
  await expect(day.getByRole("button", { name: /^Editar tarefa/ })).toHaveCount(
    11,
  );
  const last = day.getByRole("button", {
    name: "Editar tarefa E-8: Entrega adicional 8",
    exact: true,
  });
  await last.scrollIntoViewIfNeeded();
  await last.click();
  await expect(page.locator("#task-title-input")).toHaveValue(
    "Entrega adicional 8",
  );
});

test("menu da lista permite teclado e ações sem sair da tela no mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, fixture("list"));
  const scroll = table(page).locator("../..");
  await scroll.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  const button = page.getByRole("button", {
    name: "Abrir ações da tarefa A-05",
    exact: true,
  });
  await button.click();
  const menu = page.getByRole("menu", {
    name: "Menu contextual de A-05",
    exact: true,
  });
  const bounds = await menu.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.y).toBeGreaterThanOrEqual(8);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(844 - 8);
  await menu.getByRole("menuitem", { name: "Baixa", exact: true }).click();
  await expect(
    page.getByRole("combobox", { name: "Prioridade de A-05", exact: true }),
  ).toHaveValue("baixa");
  await button.focus();
  await button.press("Enter");
  await expect(menu).toBeVisible();
  await button.press("Escape");
  await expect(menu).toHaveCount(0);
});
