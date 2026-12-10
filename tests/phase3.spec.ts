import { expect, test, type Locator, type Page } from "@playwright/test";
import { DEMO_ASSIGNEES, INITIAL_TASKS } from "../src/data/mock-data";
import { formatDisplayDate } from "../src/lib/date-utils";
import type { TaskItem } from "../src/types/taskflow";

const fixtureTasks: TaskItem[] = [
  { ...INITIAL_TASKS[0], dueDateISO: "2026-12-10" },
  { ...INITIAL_TASKS[1], dueDateISO: "2026-12-09" },
  { ...INITIAL_TASKS[2], dueDateISO: "2026-12-17" },
  { ...INITIAL_TASKS[4], dueDateISO: "2026-12-18" },
  { ...INITIAL_TASKS[5], dueDateISO: "2026-12-11" },
  { ...INITIAL_TASKS[6], dueDateISO: "2027-01-01" },
  { ...INITIAL_TASKS[9], dueDateISO: "2026-11-30" },
  { ...INITIAL_TASKS[10], dueDateISO: "2026-12-31" },
].map((task) => ({ ...task, dueDate: formatDisplayDate(task.dueDateISO!) }));

const column = (page: Page, title: string) => page.getByRole("region", { name: `Coluna ${title}`, exact: true });
const card = (page: Page, code: string) => page.locator("section article").filter({ hasText: code });
const codes = (scope: Page | Locator) => scope.locator("article > div:first-child > span");

async function seed(page: Page, tasks = fixtureTasks) {
  await page.addInitScript((initialTasks) => {
    if (!localStorage.getItem("taskflow-e2e-seeded")) {
      localStorage.setItem("taskflow-tasks-storage", JSON.stringify({
        state: { tasks: initialTasks, nextCodeNumber: 12 }, version: 1,
      }));
      localStorage.setItem("taskflow-e2e-seeded", "true");
    }
  }, tasks);
  await page.clock.setFixedTime(new Date("2026-12-10T15:00:00-03:00"));
  await page.goto("/");
  await expect(card(page, "TF-01")).toBeVisible();
  await expect(page.locator("section article")).toHaveCount(tasks.length);
}

async function startDrag(page: Page, source: Locator) {
  await source.scrollIntoViewIfNeeded();
  const box = (await source.boundingBox())!;
  await page.mouse.move(box.x + 70, box.y + 55);
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 65, { steps: 5 });
  await expect(source).toHaveAttribute("aria-pressed", "true");
}

async function dragTo(page: Page, source: Locator, target: Locator, offsetY = 80) {
  const targetBox = (await target.boundingBox())!;
  await startDrag(page, source);
  await page.mouse.move(targetBox.x + 80, targetBox.y + offsetY, { steps: 20 });
  await page.mouse.up();
}

async function persistedTasks(page: Page): Promise<TaskItem[]> {
  return page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-tasks-storage")!).state.tasks);
}

async function selectFilter(page: Page, group: string, option: string) {
  await page.getByRole("button", { name: new RegExp(`^${group}`) }).first().click();
  await page.getByRole("button", { name: option, exact: true }).click();
  await page.keyboard.press("Escape");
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
  expect(browserErrors.get(page), "Erros JavaScript ou de hidratação no navegador").toEqual([]);
});

test("reordena para baixo e para cima e mantém a ordem após recarregar", async ({ page }) => {
  await seed(page);
  const pending = column(page, "Pendente");
  await dragTo(page, card(page, "TF-01"), card(page, "NOVA-02"), 125);
  await expect(codes(pending)).toHaveText(["NOVA-02", "TF-01", "SKY-03"]);
  await page.reload();
  await expect(codes(pending)).toHaveText(["NOVA-02", "TF-01", "SKY-03"]);
  await dragTo(page, card(page, "SKY-03"), card(page, "NOVA-02"), 40);
  await expect(codes(pending)).toHaveText(["SKY-03", "NOVA-02", "TF-01"]);
  await page.reload();
  await expect(codes(pending)).toHaveText(["SKY-03", "NOVA-02", "TF-01"]);
});

test("move entre colunas preenchidas sem perder ou duplicar tarefas", async ({ page }) => {
  await seed(page);
  await dragTo(page, card(page, "TF-01"), card(page, "NOVA-05"), 45);
  await expect(codes(column(page, "A fazer"))).toHaveText(["TF-01", "NOVA-05", "TF-06"]);
  await expect(codes(column(page, "Pendente"))).toHaveText(["NOVA-02", "SKY-03"]);
  const saved = await persistedTasks(page);
  expect(saved).toHaveLength(fixtureTasks.length);
  expect(new Set(saved.map((task) => task.id)).size).toBe(fixtureTasks.length);
  expect(saved.find((task) => task.code === "TF-01")?.status).toBe("todo");
  await page.reload();
  await expect(codes(column(page, "A fazer"))).toHaveText(["TF-01", "NOVA-05", "TF-06"]);
});

test("insere depois de outro card e preserva a posição ao soltar", async ({ page }) => {
  await seed(page);
  const initialTarget = (await card(page, "TF-06").boundingBox())!;
  await startDrag(page, card(page, "TF-01"));
  await page.mouse.move(initialTarget.x + 80, initialTarget.y + 200, { steps: 20 });
  await expect(column(page, "A fazer").locator("article").filter({ hasText: "TF-01" })).toHaveCount(1);
  const shiftedTarget = (await card(page, "TF-06").boundingBox())!;
  await page.mouse.move(shiftedTarget.x + 80, shiftedTarget.y + 200, { steps: 10 });
  await page.mouse.up();
  await expect(codes(column(page, "A fazer"))).toHaveText(["NOVA-05", "TF-06", "TF-01"]);
  await page.reload();
  await expect(codes(column(page, "A fazer"))).toHaveText(["NOVA-05", "TF-06", "TF-01"]);
});

test("aceita tarefas em todas as colunas vazias e preserva status ao recarregar", async ({ page }) => {
  await seed(page, [fixtureTasks[0]]);
  for (const [title, status] of [["A fazer", "todo"], ["Em andamento", "in_progress"], ["Concluído", "done"], ["Pendente", "pending"]]) {
    await dragTo(page, card(page, "TF-01"), column(page, title), 65);
    await expect(codes(column(page, title))).toHaveText(["TF-01"]);
    expect((await persistedTasks(page))[0].status).toBe(status);
    await page.reload();
    await expect(codes(column(page, title))).toHaveText(["TF-01"]);
  }
});

test("Escape e soltar fora do quadro cancelam sem persistir a prévia", async ({ page }) => {
  await seed(page);
  const initial = await persistedTasks(page);
  for (const cancel of [true, false]) {
    const box = (await card(page, "NOVA-05").boundingBox())!;
    await startDrag(page, card(page, "TF-01"));
    await page.mouse.move(box.x + 80, box.y + 50, { steps: 20 });
    await expect(codes(column(page, "A fazer"))).toContainText(["TF-01"]);
    if (cancel) await page.keyboard.press("Escape");
    else await page.mouse.move(1400, 1150, { steps: 20 });
    await page.mouse.up();
    expect(await persistedTasks(page)).toEqual(initial);
    await expect(codes(column(page, "Pendente"))).toHaveText(["TF-01", "NOVA-02", "SKY-03"]);
    await expect(page.locator("article")).toHaveCount(fixtureTasks.length);
  }
});

test("arraste com filtro mantém todas as tarefas ocultas", async ({ page }) => {
  await seed(page);
  await selectFilter(page, "Prioridade", "Alta");
  await dragTo(page, card(page, "TF-01"), column(page, "Concluído"), 65);
  await expect(codes(column(page, "Concluído"))).toHaveText(["TF-01"]);
  expect(await persistedTasks(page)).toHaveLength(fixtureTasks.length);
  await page.getByRole("button", { name: "Limpar filtros", exact: true }).click();
  await expect(page.locator("section article")).toHaveCount(fixtureTasks.length);
});

test("mover uma tarefa para fora do status filtrado persiste sem perder o card", async ({ page }) => {
  await seed(page);
  await selectFilter(page, "Status", "Pendente");
  await dragTo(page, card(page, "TF-01"), column(page, "A fazer"), 65);
  await expect(card(page, "TF-01")).toHaveCount(0);
  expect((await persistedTasks(page)).find((task) => task.code === "TF-01")?.status).toBe("todo");
  await page.getByRole("button", { name: "Limpar filtros", exact: true }).click();
  await expect(column(page, "A fazer").locator("article").filter({ hasText: "TF-01" })).toBeVisible();
  expect(await persistedTasks(page)).toHaveLength(fixtureTasks.length);
});

test("rolagem horizontal automática alcança coluna vazia fora da tela", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await seed(page, [fixtureTasks[0]]);
  await startDrag(page, card(page, "TF-01"));
  await page.mouse.move(990, 270, { steps: 20 });
  const board = column(page, "Pendente").locator("..");
  await expect.poll(() => board.evaluate((element) => element.scrollLeft)).toBeGreaterThan(300);
  const box = (await column(page, "Concluído").boundingBox())!;
  await page.mouse.move(box.x + 80, box.y + 65, { steps: 10 });
  await page.mouse.up();
  await expect(codes(column(page, "Concluído"))).toHaveText(["TF-01"]);
});

test("arraste por teclado e menu contextual não interferem entre si", async ({ page }) => {
  await seed(page);
  await card(page, "TF-01").focus();
  await page.keyboard.press("Space");
  // Aguarde a ativação do sensor e a prévia antes de confirmar o arraste.
  await expect(card(page, "TF-01")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowDown");
  await expect(codes(column(page, "Pendente"))).toHaveText(["NOVA-02", "TF-01", "SKY-03"]);
  await page.keyboard.press("Space");
  await expect(codes(column(page, "Pendente"))).toHaveText(["NOVA-02", "TF-01", "SKY-03"]);
  await page.getByRole("button", { name: "Abrir ações da tarefa TF-01", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu", { name: "Menu contextual de TF-01" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu", { name: "Menu contextual de TF-01" })).not.toBeVisible();
  await page.getByRole("button", { name: "Abrir ações da tarefa TF-01", exact: true }).click();
  await page.getByRole("menuitem", { name: "Editar tarefa", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Editar Tarefa" })).toBeVisible();
});

test("teclado move para coluna vazia", async ({ page }) => {
  await seed(page, [fixtureTasks[0]]);
  await card(page, "TF-01").focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await expect(codes(column(page, "A fazer"))).toHaveText(["TF-01"]);
  await page.keyboard.press("Space");
  await expect(codes(column(page, "A fazer"))).toHaveText(["TF-01"]);
  await page.reload();
  await expect(codes(column(page, "A fazer"))).toHaveText(["TF-01"]);
});

for (const shortcut of ["Control+k", "Meta+k"]) {
  test(`pesquisa global por título, código e descrição com ${shortcut}`, async ({ page }) => {
    await seed(page);
    await selectFilter(page, "Prioridade", "Baixa");
    await page.keyboard.press(shortcut);
    const search = page.getByRole("textbox", { name: "Pesquisa global de tarefas", exact: true });
    for (const query of ["Wireframe da Página Inicial", "tf-01", "conversão e clareza"]) {
      await search.fill(query);
      await expect(page.getByRole("option")).toHaveCount(1);
      await expect(page.getByRole("option")).toContainText("TF-01");
    }
    await search.press("Enter");
    await expect(page.getByRole("dialog", { name: "Editar Tarefa" })).toBeVisible();
    await expect(page.locator("#task-title-input")).toHaveValue(fixtureTasks[0].title);
  });
}

test("pesquisa global navega, mostra vazio, prende foco e cria pelo teclado", async ({ page }) => {
  await seed(page);
  const opener = page.getByRole("button", { name: /Ações rápidas/ });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Pesquisa global de tarefas", exact: true });
  const search = dialog.getByRole("textbox");
  await search.press("ArrowDown");
  await expect(page.getByRole("option").nth(1)).toHaveAttribute("aria-selected", "true");
  await search.press("ArrowUp");
  await expect(page.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await search.fill("nada-corresponde-a-esta-busca");
  await expect(dialog).toContainText("Nenhuma tarefa encontrada");
  await search.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
  await opener.click();
  await search.press("Shift+Tab");
  await expect(dialog.locator(":focus")).toHaveCount(1);
  await dialog.getByRole("button", { name: "Nova tarefa", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Nova Tarefa", exact: true })).toBeVisible();
});

test("busca na topbar filtra o quadro e abre a edição sem alterar os dados", async ({ page }) => {
  await seed(page);
  const initial = await persistedTasks(page);
  const search = page.getByRole("textbox", { name: "Buscar tarefas", exact: true });
  await search.fill("conversão e clareza");
  await expect(page.locator("section article")).toHaveCount(1);
  await search.press("Enter");
  await expect(page.getByRole("dialog", { name: "Editar Tarefa" })).toBeVisible();
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await page.getByRole("button", { name: "Limpar busca", exact: true }).click();
  await expect(page.locator("section article")).toHaveCount(fixtureTasks.length);
  expect(await persistedTasks(page)).toEqual(initial);
});

test("preserva a busca por organização da fase anterior", async ({ page }) => {
  await seed(page);
  await page.getByRole("textbox", { name: "Buscar tarefas", exact: true }).fill("Alamaik Inovações");
  await expect(codes(page)).toHaveText(["TF-01"]);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("option")).toHaveCount(1);
  await expect(page.getByRole("option")).toContainText("TF-01");
});

test("atalho durante edição preserva o formulário aberto", async ({ page }) => {
  await seed(page);
  await card(page, "TF-01").click();
  await page.locator("#task-title-input").fill("Edição ainda não salva");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog", { name: "Pesquisa global de tarefas", exact: true })).toHaveCount(0);
  await expect(page.locator("#task-title-input")).toHaveValue("Edição ainda não salva");
});

test("combina status, prioridade, responsável, prazo e busca; remove chips e limpa tudo", async ({ page }) => {
  await seed(page);
  const initial = await persistedTasks(page);
  await selectFilter(page, "Status", "Pendente");
  await selectFilter(page, "Prioridade", "Alta");
  await selectFilter(page, "Responsável", DEMO_ASSIGNEES.lucas.name);
  await selectFilter(page, "Prazo", "Vence hoje");
  await expect(codes(page)).toHaveText(["TF-01"]);
  await expect(page.getByText("Exibindo", { exact: false })).toContainText(`1 de ${fixtureTasks.length}`);
  await page.getByRole("textbox", { name: "Buscar tarefas", exact: true }).fill("impossível");
  await expect(page.locator("section article")).toHaveCount(0);
  await page.getByRole("button", { name: "Remover filtro de busca", exact: true }).click();
  await expect(codes(page)).toHaveText(["TF-01"]);
  await page.getByRole("button", { name: "Remover status Pendente", exact: true }).click();
  await page.getByRole("button", { name: "Remover filtro de prazo", exact: true }).click();
  await expect(codes(page)).toHaveText(["TF-01", "TF-06"]);
  await page.getByRole("button", { name: "Limpar filtros", exact: true }).click();
  await expect(page.locator("section article")).toHaveCount(fixtureTasks.length);
  expect(await persistedTasks(page)).toEqual(initial);
});

test("combina múltiplos valores no mesmo grupo com OU", async ({ page }) => {
  await seed(page);
  await selectFilter(page, "Status", "Pendente");
  await selectFilter(page, "Status", "A fazer");
  await selectFilter(page, "Prioridade", "Alta");
  await selectFilter(page, "Prioridade", "Média");
  await expect(codes(page)).toHaveText(["TF-01", "NOVA-02", "NOVA-05", "TF-06"]);
});

for (const [option, expected] of [
  ["Atrasadas", ["NOVA-02", "TF-10"]],
  ["Vence hoje", ["TF-01"]],
  ["Próximos 7 dias", ["TF-01", "SKY-03", "TF-06"]],
  ["Este mês", ["TF-01", "NOVA-02", "SKY-03", "NOVA-05", "TF-06", "SKY-11"]],
] as const) {
  test(`prazo ${option} respeita limites de dia, semana e mês`, async ({ page }) => {
    await seed(page);
    await selectFilter(page, "Prazo", option);
    await expect(codes(page)).toHaveText([...expected]);
  });
}

test("data específica inicia no dia local e permite editar e limpar", async ({ page }) => {
  await seed(page);
  await page.getByRole("button", { name: "Prazo", exact: true }).click();
  await page.getByRole("button", { name: "Data específica", exact: true }).click();
  const date = page.getByLabel("Selecionar data", { exact: true });
  await expect(date).toHaveValue("2026-12-10");
  await date.fill("2026-12-11");
  await expect(codes(page)).toHaveText(["TF-06"]);
  await date.fill("");
  await expect(page.locator("section article")).toHaveCount(fixtureTasks.length);
});
