import { expect, test, type Download, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import {
  createExport,
  MAX_IMPORT_BYTES,
  parseImport,
} from "../src/lib/data-transfer";
import { normalizeWorkspaceState } from "../src/lib/workspace-state";
import type { PersistedAppState } from "../src/types/taskflow";
import { workspaceFixture } from "./fixtures/workspace";

async function saved(page: Page): Promise<PersistedAppState> {
  return page.evaluate(
    () => JSON.parse(localStorage.getItem("taskflow-tasks-storage")!).state,
  );
}
async function rawSaved(page: Page) {
  return page.evaluate(() => localStorage.getItem("taskflow-tasks-storage"));
}
async function visit(page: Page, state: unknown = workspaceFixture()) {
  await page.clock.setFixedTime(new Date("2026-12-10T12:00:00"));
  await page.addInitScript((state) => {
    if (!localStorage.getItem("phase6-seeded")) {
      localStorage.setItem(
        "taskflow-tasks-storage",
        JSON.stringify({ version: 2, state }),
      );
      localStorage.setItem("phase6-seeded", "true");
    }
  }, state);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Projeto Aurora", exact: true }),
  ).toBeVisible();
  await expect
    .poll(async () => (await saved(page)).preferences?.defaultView)
    .toBe("board");
}
const dialog = (page: Page, name: string) =>
  page.getByRole("dialog", { name, exact: true });
const view = (page: Page, name: string) =>
  page.getByRole("main").getByRole("button", { name, exact: true }).click();
async function settings(
  page: Page,
  tab: "Preferências" | "Dados" = "Preferências",
) {
  if ((await page.viewportSize())!.width < 768)
    await page
      .getByRole("button", { name: "Abrir menu lateral", exact: true })
      .click();
  await page
    .getByRole("button", { name: "Configurações", exact: true })
    .click();
  await dialog(page, "Configurações")
    .getByRole("tab", { name: tab, exact: true })
    .click();
}
async function upload(page: Page, text: string) {
  await page
    .getByLabel("Arquivo JSON para importação", { exact: true })
    .setInputFiles({
      name: "taskflow.json",
      mimeType: "application/json",
      buffer: Buffer.from(text),
    });
}
async function readDownload(download: Download) {
  expect(download.suggestedFilename()).toMatch(/\.json$/);
  return JSON.parse(await readFile((await download.path())!, "utf8"));
}
async function exported(page: Page, button: string) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: button, exact: true }).click(),
  ]);
  return readDownload(download);
}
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

test("preferências são adicionadas a snapshots v2 sem alterar tarefas e navegação", async ({
  page,
}) => {
  const state = JSON.parse(JSON.stringify(workspaceFixture()));
  delete state.preferences;
  delete state.notifications;
  await visit(page, state);
  const current = await saved(page);
  expect(current.tasks).toEqual(state.tasks);
  expect(current.navigation).toEqual(state.navigation);
  expect(current.preferences).toEqual(workspaceFixture().preferences);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("taskflow-tasks-storage")!).version,
    ),
  ).toBe(2);
});

test("preferências salvas afetam abertura de projetos e novas tarefas, sem alterar tarefas existentes", async ({
  page,
}) => {
  await visit(page);
  const before = (await saved(page)).tasks;
  await settings(page);
  await page
    .getByLabel("Visualização padrão", { exact: true })
    .selectOption("list");
  await page
    .getByLabel("Status de novas tarefas", { exact: true })
    .selectOption("pending");
  await page
    .getByLabel("Prioridade de novas tarefas", { exact: true })
    .selectOption("alta");
  await page
    .getByLabel("Primeiro dia da semana", { exact: true })
    .selectOption("1");
  await page.getByLabel("Reduzir movimento", { exact: true }).check();
  await page
    .getByRole("button", { name: "Salvar preferências", exact: true })
    .click();
  expect((await saved(page)).tasks).toEqual(before);
  await expect(page.locator('[data-reduced-motion="true"]')).toBeVisible();
  await page
    .getByRole("button", { name: "Abrir projeto Projeto Boreal", exact: true })
    .click();
  await expect(
    page.getByRole("table", { name: "Tarefas do projeto", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Adicionar tarefa", exact: true })
    .click();
  await expect(
    dialog(page, "Nova Tarefa").getByRole("button", {
      name: "Pendente",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    dialog(page, "Nova Tarefa").getByRole("button", {
      name: "Alta",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.locator("#task-title-input").fill("Tarefa com preferências");
  await page.getByRole("button", { name: "Criar tarefa", exact: true }).click();
  expect((await saved(page)).tasks[0]).toMatchObject({
    projectId: "project-b",
    status: "pending",
    priority: "alta",
  });
  await page.reload();
  await expect(
    page.getByRole("table", { name: "Tarefas do projeto", exact: true }),
  ).toBeVisible();
  expect((await saved(page)).preferences).toMatchObject({
    defaultView: "list",
    taskStatus: "pending",
    taskPriority: "alta",
    weekStartsOn: 1,
    reduceMotion: true,
  });
});

test("cancelar preferências mantém os padrões e o calendário respeita segunda-feira", async ({
  page,
}) => {
  await visit(page);
  const before = (await saved(page)).preferences;
  await settings(page);
  await page.getByLabel("Prioridade de novas tarefas").selectOption("alta");
  await dialog(page, "Configurações")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  expect((await saved(page)).preferences).toEqual(before);
  await settings(page);
  await page.getByLabel("Primeiro dia da semana").selectOption("1");
  await page
    .getByRole("button", { name: "Salvar preferências", exact: true })
    .click();
  await view(page, "Calendário");
  await expect(
    page.getByRole("button", { name: /^Criar tarefa em/ }).first(),
  ).toHaveAttribute("aria-label", "Criar tarefa em 30 de novembro de 2026");
  await expect(
    page.getByRole("region", { name: "29 de novembro de 2026", exact: true }),
  ).toHaveCount(0);
});

test("criação em coluna respeita o status da coluna e edição preserva os valores existentes", async ({
  page,
}) => {
  const state = workspaceFixture();
  state.preferences.taskStatus = "pending";
  state.preferences.taskPriority = "alta";
  await visit(page, state);
  await page
    .getByRole("button", { name: "Adicionar tarefa em Concluído", exact: true })
    .click();
  await expect(
    dialog(page, "Nova Tarefa").getByRole("button", {
      name: "Concluído",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    dialog(page, "Nova Tarefa").getByRole("button", {
      name: "Alta",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await page.locator("article").filter({ hasText: "A-01" }).click();
  await expect(
    dialog(page, "Editar Tarefa").getByRole("button", {
      name: "A fazer",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    dialog(page, "Editar Tarefa").getByRole("button", {
      name: "Média",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("exportação completa baixa um JSON reimportável com todos os dados da store", async ({
  page,
}) => {
  await visit(page);
  await settings(page, "Dados");
  const before = await saved(page),
    file = await exported(page, "Exportar dados (JSON)");
  expect(file).toMatchObject({
    format: "taskflow",
    formatVersion: 1,
    schemaVersion: 2,
    scope: "workspace",
  });
  expect(file.data).toEqual(before);
  expect(parseImport(JSON.stringify(file)).data).toEqual(before);
  expect(file.data).not.toHaveProperty("toasts");
});

test("Compartilhar exporta todas as tarefas do projeto ativo sem incluir dados de outro projeto", async ({
  page,
}) => {
  await visit(page);
  await page
    .getByRole("textbox", { name: "Buscar tarefas", exact: true })
    .fill("Entrega hoje");
  await page.getByRole("button", { name: "Compartilhar", exact: true }).click();
  await expect(dialog(page, "Exportar projeto")).toContainText("5 tarefas");
  const file = await exported(page, "Exportar projeto em JSON");
  expect(file.scope).toBe("project");
  expect(file.data.tasks).toHaveLength(5);
  expect(
    file.data.projects.map((project: { id: string }) => project.id),
  ).toEqual(["project-a"]);
  expect(file.data.members.map((member: { id: string }) => member.id)).toEqual([
    "ana",
  ]);
  expect(JSON.stringify(file)).not.toContain("Boreal");
  expect(() => parseImport(JSON.stringify(file))).not.toThrow();
  await page
    .getByRole("button", { name: "Fechar aba Projeto Aurora", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Fechar aba Projeto Boreal", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Compartilhar", exact: true }),
  ).toBeDisabled();
});

test("importação completa exige confirmação, preserva cancelamento e permite recuperar a cópia anterior", async ({
  page,
}) => {
  await visit(page);
  const before = await saved(page);
  const incoming = workspaceFixture();
  incoming.projects[0].name = "Projeto Importado";
  incoming.tasks[0].title = "Conteúdo importado";
  incoming.preferences.taskPriority = "alta";
  await settings(page, "Dados");
  await upload(page, JSON.stringify(createExport(incoming)));
  await expect(dialog(page, "Revisar importação")).toContainText(
    "substituirá todos",
  );
  await expect(
    page.getByRole("button", { name: "Substituir dados atuais", exact: true }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  expect(await saved(page)).toEqual(before);
  await upload(page, JSON.stringify(createExport(incoming)));
  await page
    .getByLabel("Entendo que os dados atuais serão substituídos", {
      exact: true,
    })
    .check();
  await page
    .getByRole("button", { name: "Substituir dados atuais", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Projeto Importado", exact: true }),
  ).toBeVisible();
  expect(await saved(page)).toEqual(incoming);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Projeto Importado", exact: true }),
  ).toBeVisible();
  await settings(page, "Dados");
  const recovery = await exported(page, "Exportar cópia anterior");
  expect(recovery.state).toEqual(before);
  await upload(page, JSON.stringify(recovery));
  await page
    .getByLabel("Entendo que os dados atuais serão substituídos")
    .check();
  await page
    .getByRole("button", { name: "Substituir dados atuais", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Projeto Aurora", exact: true }),
  ).toBeVisible();
  expect(await saved(page)).toEqual(before);
});

test("importar projeto adiciona cópia com códigos e IDs únicos e mantém o workspace atual", async ({
  page,
}) => {
  await visit(page);
  const before = await saved(page);
  await settings(page, "Dados");
  await upload(page, JSON.stringify(createExport(before, "project-a")));
  await expect(dialog(page, "Revisar importação")).toContainText(
    "adicionado como cópia",
  );
  await expect(
    page.getByRole("button", { name: "Adicionar projeto", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Adicionar projeto", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Projeto Aurora (importado)",
      exact: true,
    }),
  ).toBeVisible();
  const after = await saved(page);
  expect(after.tasks.slice(0, 6)).toEqual(before.tasks);
  expect(after.tasks).toHaveLength(11);
  expect(after.preferences).toEqual(before.preferences);
  expect(after.projects.find((project) => project.id === "project-b")).toEqual(
    before.projects[1],
  );
  expect(new Set(after.tasks.map((task) => task.code)).size).toBe(11);
  expect(() => parseImport(JSON.stringify(createExport(after)))).not.toThrow();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Projeto Aurora (importado)",
      exact: true,
    }),
  ).toBeVisible();
});

const invalidFiles: [string, () => string][] = [
  ["JSON quebrado", () => "{"],
  [
    "versão futura",
    () => JSON.stringify({ format: "taskflow", formatVersion: 99 }),
  ],
  [
    "tarefas ausentes",
    () => JSON.stringify({ ...workspaceFixture(), tasks: undefined }),
  ],
  [
    "ID duplicado",
    () => {
      const state = workspaceFixture();
      state.tasks.push(state.tasks[0]);
      return JSON.stringify(createExport(state));
    },
  ],
  [
    "referência inválida",
    () => {
      const state = workspaceFixture();
      state.tasks[0].projectId = "missing";
      return JSON.stringify(createExport(state));
    },
  ],
  [
    "status inválido",
    () => {
      const state = workspaceFixture();
      return JSON.stringify({
        ...state,
        tasks: [{ ...state.tasks[0], status: "unknown" }],
      });
    },
  ],
  ["chave reservada", () => '{"__proto__":{"polluted":true}}'],
];
for (const [label, json] of invalidFiles)
  test(`importar ${label} mantém os dados e o armazenamento intactos`, async ({
    page,
  }) => {
    await visit(page);
    await settings(page, "Dados");
    const before = await rawSaved(page);
    await upload(page, json());
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "dados atuais foram preservados",
    );
    expect(await rawSaved(page)).toBe(before);
    await expect(dialog(page, "Revisar importação")).toHaveCount(0);
  });

test("limite de tamanho e arquivo inválido não impedem uma nova seleção válida", async ({
  page,
}) => {
  await visit(page);
  await settings(page, "Dados");
  const before = await rawSaved(page);
  await page.getByLabel("Arquivo JSON para importação").setInputFiles({
    name: "grande.json",
    mimeType: "application/json",
    buffer: Buffer.alloc(MAX_IMPORT_BYTES + 1, " "),
  });
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "10 MB",
  );
  expect(await rawSaved(page)).toBe(before);
  await upload(page, JSON.stringify(createExport(workspaceFixture())));
  await expect(dialog(page, "Revisar importação")).toBeVisible();
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  expect(await rawSaved(page)).toBe(before);
});

test("falha ao gravar importação preserva memória e disco e permite tentar novamente", async ({
  page,
}) => {
  await visit(page);
  const before = await rawSaved(page),
    incoming = workspaceFixture();
  incoming.tasks[0].title = "Importação após liberar espaço";
  await settings(page, "Dados");
  await upload(page, JSON.stringify(createExport(incoming)));
  await page
    .getByLabel("Entendo que os dados atuais serão substituídos")
    .check();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Object.defineProperty(window, "restoreStorage", {
      configurable: true,
      value: () => {
        Storage.prototype.setItem = original;
      },
    });
    Storage.prototype.setItem = function (key, value) {
      if (key === "taskflow-tasks-storage")
        throw new DOMException("Sem espaço", "QuotaExceededError");
      original.call(this, key, value);
    };
  });
  await page
    .getByRole("button", { name: "Substituir dados atuais", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "dados atuais foram preservados",
  );
  expect(await rawSaved(page)).toBe(before);
  // O backup exportado pela própria interface lê a store em memória.
  const memory = await exported(page, "Exportar dados atuais");
  expect(memory.data.tasks).toEqual(workspaceFixture().tasks);
  await page.evaluate(() =>
    (window as unknown as { restoreStorage: () => void }).restoreStorage(),
  );
  await page
    .getByRole("button", { name: "Substituir dados atuais", exact: true })
    .click();
  expect((await saved(page)).tasks[0].title).toBe(
    "Importação após liberar espaço",
  );
});

test("restauração exige confirmação, mantém preferências e preserva a cópia anterior", async ({
  page,
}) => {
  const state = workspaceFixture();
  state.preferences.reduceMotion = true;
  await visit(page, state);
  const before = await saved(page);
  await settings(page, "Dados");
  await page
    .getByRole("button", {
      name: "Restaurar dados demonstrativos",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", { name: "Restaurar demonstração", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  expect(await saved(page)).toEqual(before);
  await page
    .getByRole("button", {
      name: "Restaurar dados demonstrativos",
      exact: true,
    })
    .click();
  await page
    .getByLabel("Entendo que os dados atuais serão substituídos")
    .check();
  await page
    .getByRole("button", { name: "Restaurar demonstração", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Projeto Finanças Mínimas",
      exact: true,
    }),
  ).toBeVisible();
  expect((await saved(page)).tasks).toEqual(
    normalizeWorkspaceState(undefined).tasks,
  );
  expect((await saved(page)).preferences).toEqual(before.preferences);
  await page.reload();
  await settings(page, "Dados");
  const recovery = await exported(page, "Exportar cópia anterior");
  expect(recovery.state).toEqual(before);
});

test("restauração é cancelada se não for possível guardar a cópia de segurança", async ({
  page,
}) => {
  await visit(page);
  const before = await rawSaved(page);
  await settings(page, "Dados");
  await page
    .getByRole("button", {
      name: "Restaurar dados demonstrativos",
      exact: true,
    })
    .click();
  await page
    .getByLabel("Entendo que os dados atuais serão substituídos")
    .check();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "taskflow-recovery-storage")
        throw new DOMException("Sem espaço", "QuotaExceededError");
      original.call(this, key, value);
    };
  });
  await page
    .getByRole("button", { name: "Restaurar demonstração", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "dados atuais foram preservados",
  );
  expect(await rawSaved(page)).toBe(before);
  const memory = await exported(page, "Exportar dados atuais");
  expect(memory.data.tasks).toEqual(workspaceFixture().tasks);
});

test("notificações exibem prazos reais de todos os projetos e abrem a tarefa correta", async ({
  page,
}) => {
  await visit(page);
  await expect(
    page.getByRole("button", { name: "Notificações", exact: true }),
  ).toHaveAttribute("title", "4 avisos não lidos");
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await expect(dialog(page, "Notificações").locator("article")).toHaveCount(4);
  await expect(dialog(page, "Notificações")).not.toContainText(
    "Entrega concluída",
  );
  await expect(dialog(page, "Notificações")).not.toContainText(
    "Entrega de janeiro",
  );
  await page
    .getByRole("button", {
      name: "Abrir tarefa B-01: Entrega privada Boreal",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Projeto Boreal", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#task-title-input")).toHaveValue(
    "Entrega privada Boreal",
  );
  await dialog(page, "Editar Tarefa")
    .getByRole("button", { name: "Concluído", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .click();
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await expect(dialog(page, "Notificações").locator("article")).toHaveCount(3);
  await expect(dialog(page, "Notificações")).not.toContainText("Boreal");
});

test("leitura e dispensa dos avisos persistem, sem excluir tarefas, e podem ser restauradas", async ({
  page,
}) => {
  await visit(page);
  const before = (await saved(page)).tasks;
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await page
    .getByRole("button", { name: "Marcar A-01 como lida", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Dispensar notificação de A-02", exact: true })
    .click();
  await expect(dialog(page, "Notificações").locator("article")).toHaveCount(3);
  await page
    .getByRole("button", { name: "Marcar todas como lidas", exact: true })
    .click();
  await expect(dialog(page, "Notificações")).toContainText(
    "0 avisos não lidos",
  );
  await page.reload();
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await expect(dialog(page, "Notificações").locator("article")).toHaveCount(3);
  await expect(dialog(page, "Notificações")).toContainText(
    "0 avisos não lidos",
  );
  await page
    .getByRole("button", { name: "Restaurar avisos dispensados", exact: true })
    .click();
  await expect(dialog(page, "Notificações").locator("article")).toHaveCount(4);
  expect((await saved(page)).tasks).toEqual(before);
});

test("preferências controlam avisos e a passagem de dia é atualizada ao retornar à janela", async ({
  page,
}) => {
  await visit(page);
  await settings(page);
  await page
    .getByLabel("Avisar sobre tarefas atrasadas", { exact: true })
    .uncheck();
  await page
    .getByLabel("Antecedência das entregas", { exact: true })
    .selectOption("1");
  await page
    .getByRole("button", { name: "Salvar preferências", exact: true })
    .click();
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await expect(dialog(page, "Notificações").locator("article")).toHaveCount(2);
  await expect(dialog(page, "Notificações")).not.toContainText("Atrasada");
  await page.clock.setFixedTime(new Date("2026-12-12T12:00:00"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(dialog(page, "Notificações")).toContainText(
    "Nenhuma tarefa exige um aviso",
  );
  await page
    .getByRole("button", { name: "Configurar avisos", exact: true })
    .click();
  await page
    .getByLabel("Ativar notificações locais", { exact: true })
    .uncheck();
  await page
    .getByRole("button", { name: "Salvar preferências", exact: true })
    .click();
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await expect(dialog(page, "Notificações")).toContainText(
    "Notificações locais desativadas",
  );
});

test("áreas sem implementação foram removidas e Início abre a visão geral real", async ({
  page,
}) => {
  await visit(page);
  for (const name of [
    "Carga de trabalho",
    "Fluxo",
    "Mensagens",
    "Arquivos",
    "Integrações",
    "Documentos",
    "Nova Página",
    "Adicionar visualização",
  ])
    await expect(page.getByRole("button", { name, exact: true })).toHaveCount(
      0,
    );
  await page.getByRole("button", { name: "Início", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Visão geral do projeto", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Total de tarefas", exact: true }),
  ).toContainText("5");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Visão geral do projeto", exact: true }),
  ).toBeVisible();
});

test("ajuda descreve os fluxos e atalhos, contém o foco e retorna ao botão de origem", async ({
  page,
}) => {
  await visit(page);
  const button = page.getByRole("button", { name: "Ajuda", exact: true });
  await button.click();
  await expect(dialog(page, "Ajuda do TaskFlow")).toContainText(
    "Ctrl + K / Cmd + K",
  );
  await expect(dialog(page, "Ajuda do TaskFlow")).toContainText(
    "Compartilhar exporta somente o projeto ativo",
  );
  await page.getByRole("button", { name: "Entendi", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(
    dialog(page, "Ajuda do TaskFlow").getByRole("button", {
      name: "Fechar modal",
      exact: true,
    }),
  ).toBeFocused();
  await page.keyboard.press("Control+k");
  await expect(dialog(page, "Pesquisa global de tarefas")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
});

test("formulário e confirmação de exclusão contêm foco e retornam ao menu de origem", async ({
  page,
}) => {
  await visit(page);
  const button = page.getByRole("button", {
    name: "Abrir ações da tarefa A-01",
    exact: true,
  });
  await button.click();
  await page
    .getByRole("menuitem", { name: "Editar tarefa", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .focus();
  await page.keyboard.press("Tab");
  await expect(
    dialog(page, "Editar Tarefa").getByRole("button", {
      name: "Fechar modal",
      exact: true,
    }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await button.click();
  await page
    .getByRole("menuitem", { name: "Excluir tarefa", exact: true })
    .click();
  await dialog(page, "Excluir tarefa")
    .getByRole("button", { name: "Excluir tarefa", exact: true })
    .focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Fechar confirmação", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
});

for (const width of [320, 390, 768])
  test(`controles e modais permanecem acessíveis na largura ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await visit(page);
    await settings(page);
    const bounds = await dialog(page, "Configurações")
      .locator("div.relative.z-10")
      .boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(16);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width - 16);
    await page.keyboard.press("Escape");
    await view(page, "Calendário");
    await expect(
      page.getByRole("button", { name: "Mês anterior", exact: true }),
    ).toBeInViewport();
    await expect(
      page.getByRole("button", { name: "Próximo mês", exact: true }),
    ).toBeInViewport();
    await page
      .getByRole("button", { name: "Compartilhar", exact: true })
      .click();
    await expect(dialog(page, "Exportar projeto")).toBeVisible();
    await page.keyboard.press("Escape");
    const search = page.getByRole("textbox", {
      name: "Buscar tarefas",
      exact: true,
    });
    await search.fill("Entrega");
    const results = page.getByText("Resultados (5)", { exact: true });
    await expect(results).toBeInViewport();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });

test("falha de armazenamento nas preferências mantém valores atuais e o formulário aberto", async ({
  page,
}) => {
  await visit(page);
  const before = await saved(page);
  await settings(page);
  await page.getByLabel("Prioridade de novas tarefas").selectOption("alta");
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "taskflow-tasks-storage")
        throw new DOMException("Sem espaço", "QuotaExceededError");
      original.call(this, key, value);
    };
  });
  await page
    .getByRole("button", { name: "Salvar preferências", exact: true })
    .click();
  await expect(dialog(page, "Configurações").getByRole("alert")).toContainText(
    "preferências atuais foram mantidas",
  );
  expect(await saved(page)).toEqual(before);
});

test("backup legado é migrado pelo assistente de importação após confirmação", async ({
  page,
}) => {
  await visit(page);
  const task = structuredClone(workspaceFixture().tasks[0]);
  delete task.projectId;
  await settings(page, "Dados");
  await upload(
    page,
    JSON.stringify({
      version: 1,
      state: { tasks: [task], nextCodeNumber: 30 },
    }),
  );
  await expect(dialog(page, "Revisar importação")).toContainText(
    "Dados antigos serão migrados",
  );
  await page
    .getByLabel("Entendo que os dados atuais serão substituídos")
    .check();
  await page
    .getByRole("button", { name: "Substituir dados atuais", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Projeto Finanças Mínimas",
      exact: true,
    }),
  ).toBeVisible();
  expect((await saved(page)).tasks).toEqual([
    { ...task, projectId: "minimal-finance" },
  ]);
  expect((await saved(page)).nextCodeNumber).toBe(30);
});

test("duplicar tarefa legada mantém a contagem de subtarefas no quadro e no backup", async ({
  page,
}) => {
  const state = workspaceFixture();
  delete state.tasks[0].subtasks;
  state.tasks[0].subtasksCount = 3;
  await visit(page, state);
  await page
    .getByRole("button", { name: "Abrir ações da tarefa A-01", exact: true })
    .click();
  await page
    .getByRole("menuitem", { name: "Duplicar tarefa", exact: true })
    .click();
  const copy = (await saved(page)).tasks.find((task) => task.code === "TF-25")!;
  expect(copy.subtasksCount).toBe(3);
  expect(copy.subtasks).toBeUndefined();
  await expect(
    page.locator("article").filter({ hasText: "TF-25" }),
  ).toContainText("3 subtarefas");
  await settings(page, "Dados");
  const file = await exported(page, "Exportar dados (JSON)");
  expect(
    parseImport(JSON.stringify(file)).data.tasks.find(
      (task) => task.id === copy.id,
    )?.subtasksCount,
  ).toBe(3);
});

test("alterar o prazo de uma tarefa lida gera um novo aviso sem reutilizar a leitura anterior", async ({
  page,
}) => {
  await visit(page);
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await page
    .getByRole("button", { name: "Marcar todas como lidas", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Abrir tarefa A-02: Entrega hoje Aurora",
      exact: true,
    })
    .click();
  await page.locator("#task-date-input").fill("2026-12-11");
  await page
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Notificações", exact: true }),
  ).toHaveAttribute("title", "1 aviso não lido");
  await page.reload();
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await expect(dialog(page, "Notificações")).toContainText("1 aviso não lido");
});
