"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Upload, Users } from "lucide-react";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import {
  MAX_IMPORT_BYTES,
  parseImport,
  type ImportPreview,
} from "@/lib/data-transfer";
import { RECOVERY_KEY } from "@/lib/local-persistence";
import { PRIORITY_OPTIONS } from "@/lib/task-views";
import {
  WorkspaceDialog,
  DialogFooter,
  dangerButton,
  fieldClass,
  primaryButton,
  secondaryButton,
} from "@/components/workspace/WorkspaceDialog";
import type { LocalPreferences } from "@/types/taskflow";

interface SettingsDialogProps {
  preferences: LocalPreferences;
  onSave: (preferences: LocalPreferences) => boolean;
  onClose: () => void;
  onManageMembers: () => void;
  onExport: () => void;
  onExportRecovery: () => void;
  onImport: (preview: ImportPreview) => boolean;
  onRestore: () => boolean;
}

function CheckPreference({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex items-center gap-2.5 text-[12px] text-[#b8bbc7] ${disabled ? "opacity-40" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="h-3.5 w-3.5 shrink-0 accent-[#5566ff] [color-scheme:dark]"
      />
      {label}
    </label>
  );
}

export function SettingsDialog({
  preferences,
  onSave,
  onClose,
  onManageMembers,
  onExport,
  onExportRecovery,
  onImport,
  onRestore,
}: SettingsDialogProps) {
  const [tab, setTab] = useState<"preferences" | "data">("preferences");
  const [draft, setDraft] = useState(() => ({ ...preferences }));
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const readToken = useRef(0);
  useEffect(
    () => () => {
      readToken.current++;
    },
    [],
  );
  const [hasRecovery] = useState(() => {
    try {
      return Boolean(localStorage.getItem(RECOVERY_KEY));
    } catch {
      return false;
    }
  });
  const setPreference = <K extends keyof LocalPreferences>(
    key: K,
    value: LocalPreferences[K],
  ) => setDraft((previous) => ({ ...previous, [key]: value }));
  const back = () => {
    setPreview(null);
    setRestoring(false);
    setError("");
    setAcknowledged(false);
  };
  const selectFile = async (file?: File) => {
    if (!file) return;
    const token = ++readToken.current;
    setError("");
    setReading(true);
    setAcknowledged(false);
    try {
      if (file.size > MAX_IMPORT_BYTES)
        throw new Error(
          "O arquivo excede o limite de 10 MB. Os dados atuais foram preservados.",
        );
      const next = parseImport(await file.text());
      if (token === readToken.current) setPreview(next);
    } catch (error) {
      if (token === readToken.current)
        setError(
          error instanceof Error
            ? error.message
            : "Não foi possível ler o arquivo. Os dados atuais foram preservados.",
        );
    } finally {
      if (token === readToken.current) setReading(false);
    }
  };
  if (preview || restoring) {
    const destructive = restoring || preview?.scope === "workspace";
    return (
      <WorkspaceDialog
        key="confirm-data"
        title={
          restoring ? "Restaurar dados demonstrativos" : "Revisar importação"
        }
        onClose={back}
      >
        <div className="space-y-4 overflow-y-auto px-5 py-4 text-[13px] leading-relaxed text-[#a2a5b2]">
          {preview ? (
            <>
              <p>
                {preview.scope === "project"
                  ? "O projeto será adicionado como cópia. Projetos e tarefas atuais serão preservados; identificadores e códigos em conflito serão ajustados."
                  : "Este backup substituirá todos os projetos, equipes, membros, tarefas, preferências e navegação deste navegador."}
              </p>
              <dl className="grid grid-cols-2 gap-2 rounded-[8px] border border-[#282a33] bg-[#121316] p-3">
                {[
                  ["Projetos", preview.data.projects.length],
                  ["Equipes", preview.data.teams.length],
                  ["Membros", preview.data.members.length],
                  ["Tarefas", preview.data.tasks.length],
                ].map(([label, count]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-2 text-[12px]"
                  >
                    <dt>{label}</dt>
                    <dd className="font-medium text-[#eceef4]">{count}</dd>
                  </div>
                ))}
              </dl>
              {preview.warnings.map((warning) => (
                <p key={warning} className="text-[12px] text-[#d8994c]">
                  {warning}
                </p>
              ))}
            </>
          ) : (
            <p>
              A restauração substituirá seus projetos, equipes, membros, tarefas
              e navegação pelos dados demonstrativos originais. Suas
              preferências pessoais serão mantidas.
            </p>
          )}
          <p className="text-[12px] text-[#8e919e]">
            Uma cópia do estado anterior será salva localmente e ficará
            disponível em Configurações → Dados → Exportar cópia anterior.
          </p>
          {destructive && (
            <>
              <button
                type="button"
                onClick={onExport}
                className={`${secondaryButton} flex items-center gap-2`}
              >
                <Download className="h-3.5 w-3.5" />
                Exportar dados atuais
              </button>
              <CheckPreference
                label="Entendo que os dados atuais serão substituídos"
                checked={acknowledged}
                onChange={setAcknowledged}
              />
            </>
          )}
          {error && (
            <p role="alert" className="text-[12px] text-[#df6c72]">
              {error}
            </p>
          )}
        </div>
        <DialogFooter onClose={back}>
          <button
            type="button"
            disabled={destructive && !acknowledged}
            onClick={() => {
              const success = restoring ? onRestore() : onImport(preview!);
              if (success) onClose();
              else
                setError(
                  "Não foi possível salvar a operação. Verifique o espaço e o acesso ao armazenamento. Os dados atuais foram preservados.",
                );
            }}
            className={destructive ? dangerButton : primaryButton}
          >
            {restoring
              ? "Restaurar demonstração"
              : preview?.scope === "project"
                ? "Adicionar projeto"
                : "Substituir dados atuais"}
          </button>
        </DialogFooter>
      </WorkspaceDialog>
    );
  }
  return (
    <WorkspaceDialog key="settings" title="Configurações" onClose={onClose}>
      <div
        role="tablist"
        aria-label="Seções de configurações"
        className="flex gap-4 border-b border-[#23252d] px-5"
      >
        {[
          { id: "preferences", label: "Preferências" },
          { id: "data", label: "Dados" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => {
              setTab(item.id as typeof tab);
              setError("");
            }}
            className={`h-10 border-b-2 text-[12px] font-medium transition-colors ${tab === item.id ? "border-[#5566ff] text-[#8190ff]" : "border-transparent text-[#8e919e] hover:text-[#eceef4]"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "preferences" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (onSave(draft)) onClose();
            else
              setError(
                "Não foi possível salvar as preferências. Verifique o espaço e o acesso ao armazenamento. As preferências atuais foram mantidas.",
              );
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-4 overflow-y-auto px-5 py-4">
            <p className="text-[12px] leading-relaxed text-[#8e919e]">
              Preferências deste navegador. A visualização padrão será usada ao
              abrir ou alternar um projeto.
            </p>
            {error && (
              <p role="alert" className="text-[12px] text-[#df6c72]">
                {error}
              </p>
            )}
            <div>
              <label
                htmlFor="pref-view"
                className="mb-1.5 block text-[12px] text-[#b8bbc7]"
              >
                Visualização padrão
              </label>
              <select
                id="pref-view"
                value={draft.defaultView}
                onChange={(event) =>
                  setPreference(
                    "defaultView",
                    event.target.value as LocalPreferences["defaultView"],
                  )
                }
                className={fieldClass}
              >
                <option value="board">Quadro</option>
                <option value="overview">Visão geral</option>
                <option value="list">Lista</option>
                <option value="calendar">Calendário</option>
              </select>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pref-status"
                  className="mb-1.5 block text-[12px] text-[#b8bbc7]"
                >
                  Status de novas tarefas
                </label>
                <select
                  id="pref-status"
                  value={draft.taskStatus}
                  onChange={(event) =>
                    setPreference(
                      "taskStatus",
                      event.target.value as LocalPreferences["taskStatus"],
                    )
                  }
                  className={fieldClass}
                >
                  {KANBAN_COLUMNS.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="pref-priority"
                  className="mb-1.5 block text-[12px] text-[#b8bbc7]"
                >
                  Prioridade de novas tarefas
                </label>
                <select
                  id="pref-priority"
                  value={draft.taskPriority}
                  onChange={(event) =>
                    setPreference(
                      "taskPriority",
                      event.target.value as LocalPreferences["taskPriority"],
                    )
                  }
                  className={fieldClass}
                >
                  {PRIORITY_OPTIONS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label
                htmlFor="pref-week"
                className="mb-1.5 block text-[12px] text-[#b8bbc7]"
              >
                Primeiro dia da semana
              </label>
              <select
                id="pref-week"
                value={draft.weekStartsOn}
                onChange={(event) =>
                  setPreference(
                    "weekStartsOn",
                    Number(event.target.value) as 0 | 1,
                  )
                }
                className={fieldClass}
              >
                <option value={0}>Domingo</option>
                <option value={1}>Segunda-feira</option>
              </select>
            </div>
            <CheckPreference
              label="Reduzir movimento"
              checked={draft.reduceMotion}
              onChange={(value) => setPreference("reduceMotion", value)}
            />
            <fieldset className="space-y-3 rounded-[9px] border border-[#282a33] p-3">
              <legend className="px-1 text-[12px] font-medium text-[#cfd2dc]">
                Avisos locais de tarefas
              </legend>
              <CheckPreference
                label="Ativar notificações locais"
                checked={draft.notificationsEnabled}
                onChange={(value) =>
                  setPreference("notificationsEnabled", value)
                }
              />
              <CheckPreference
                label="Avisar sobre tarefas atrasadas"
                checked={draft.notifyOverdue}
                disabled={!draft.notificationsEnabled}
                onChange={(value) => setPreference("notifyOverdue", value)}
              />
              <CheckPreference
                label="Avisar sobre próximas entregas"
                checked={draft.notifyUpcoming}
                disabled={!draft.notificationsEnabled}
                onChange={(value) => setPreference("notifyUpcoming", value)}
              />
              <div>
                <label
                  htmlFor="pref-days"
                  className="mb-1.5 block text-[12px] text-[#b8bbc7]"
                >
                  Antecedência das entregas
                </label>
                <select
                  id="pref-days"
                  disabled={
                    !draft.notificationsEnabled || !draft.notifyUpcoming
                  }
                  value={draft.upcomingDays}
                  onChange={(event) =>
                    setPreference(
                      "upcomingDays",
                      Number(event.target.value) as 1 | 3 | 7,
                    )
                  }
                  className={`${fieldClass} disabled:opacity-40`}
                >
                  <option value={1}>Hoje e amanhã</option>
                  <option value={3}>Até 3 dias</option>
                  <option value={7}>Até 7 dias</option>
                </select>
              </div>
              <p className="text-[11px] leading-relaxed text-[#686b78]">
                Os avisos aparecem no sino e são atualizados enquanto o TaskFlow
                está aberto, sem solicitar permissões do sistema.
              </p>
            </fieldset>
            <button
              type="button"
              onClick={onManageMembers}
              className={`${secondaryButton} flex items-center gap-2`}
            >
              <Users className="h-3.5 w-3.5" />
              Gerenciar membros
            </button>
          </div>
          <DialogFooter onClose={onClose}>
            <button type="submit" className={primaryButton}>
              Salvar preferências
            </button>
          </DialogFooter>
        </form>
      ) : (
        <>
          <div className="space-y-4 overflow-y-auto px-5 py-4 text-[12px] leading-relaxed text-[#8e919e]">
            <section className="space-y-2">
              <h3 className="text-[13px] font-medium text-[#eceef4]">
                Backup completo
              </h3>
              <p>
                Exporte projetos, equipes, membros, tarefas, preferências,
                navegação e estado dos avisos locais em JSON.
              </p>
              <button
                type="button"
                onClick={onExport}
                className={`${secondaryButton} flex items-center gap-2`}
              >
                <Download className="h-3.5 w-3.5" />
                Exportar dados (JSON)
              </button>
            </section>
            <section className="space-y-2 border-t border-[#23252d] pt-4">
              <h3 className="text-[13px] font-medium text-[#eceef4]">
                Importar dados
              </h3>
              <p>
                Escolha um arquivo JSON do TaskFlow (até 10 MB). Você poderá
                revisar o conteúdo antes de confirmar. Backups antigos das
                versões 0, 1 e 2 também são aceitos.
              </p>
              <input
                ref={inputRef}
                type="file"
                accept=".json,application/json"
                aria-label="Arquivo JSON para importação"
                className="hidden"
                onChange={(event) => {
                  void selectFile(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
              <button
                type="button"
                disabled={reading}
                onClick={() => inputRef.current?.click()}
                className={`${secondaryButton} flex items-center gap-2`}
              >
                <Upload className="h-3.5 w-3.5" />
                {reading ? "Validando arquivo…" : "Escolher arquivo JSON"}
              </button>
              {error && (
                <p role="alert" className="text-[#df6c72]">
                  {error}
                </p>
              )}
            </section>
            {hasRecovery && (
              <section className="space-y-2 border-t border-[#23252d] pt-4">
                <h3 className="text-[13px] font-medium text-[#eceef4]">
                  Cópia de recuperação
                </h3>
                <p>
                  Estado anterior à última importação ou restauração. Exporte e
                  importe este arquivo para recuperá-lo mediante confirmação.
                </p>
                <button
                  type="button"
                  onClick={onExportRecovery}
                  className={`${secondaryButton} flex items-center gap-2`}
                >
                  <Download className="h-3.5 w-3.5" />
                  Exportar cópia anterior
                </button>
              </section>
            )}
            <section className="space-y-2 border-t border-[#23252d] pt-4">
              <h3 className="text-[13px] font-medium text-[#df6c72]">
                Restaurar demonstração
              </h3>
              <p>
                Substitua os dados do workspace pelos exemplos originais,
                mantendo suas preferências pessoais. A restauração exige
                confirmação.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAcknowledged(false);
                  setError("");
                  setRestoring(true);
                }}
                className={`${secondaryButton} flex items-center gap-2 text-[#df6c72]`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar dados demonstrativos
              </button>
            </section>
          </div>
          <div className="flex justify-end border-t border-[#23252d] px-5 py-3">
            <button type="button" onClick={onClose} className={secondaryButton}>
              Fechar
            </button>
          </div>
        </>
      )}
    </WorkspaceDialog>
  );
}
