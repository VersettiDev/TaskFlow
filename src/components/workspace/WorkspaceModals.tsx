"use client";

import React, { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import {
  DialogFooter,
  WorkspaceDialog,
  dangerButton,
  fieldClass,
  primaryButton,
  secondaryButton,
} from "@/components/workspace/WorkspaceDialog";
import type {
  Assignee,
  MemberPayload,
  ProjectItem,
  ProjectPayload,
  TaskItem,
  TeamItem,
  TeamPayload,
} from "@/types/taskflow";

const COLORS = [
  "linear-gradient(135deg, #6366f1 0%, #4338ca 100%)",
  "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
  "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
  "linear-gradient(135deg, #10b981 0%, #047857 100%)",
  "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
];
const labelClass = "mb-1.5 block text-[12px] font-medium text-[#b8bbc7]";

function ColorField({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <div>
      <span className={labelClass}>Cor</span>
      <div className="flex gap-2">
        {[...new Set([value, ...COLORS])].map((color, index) => (
          <button
            key={color}
            type="button"
            aria-label={`Cor ${index + 1}`}
            aria-pressed={color === value}
            onClick={() => onChange(color)}
            style={{ background: color }}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-white ${color === value ? "ring-2 ring-[#7888ff] ring-offset-2 ring-offset-[#17181d]" : ""}`}
          >
            {color === value && <Check className="h-3.5 w-3.5" />}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProjectEditor({
  project,
  projects,
  teams,
  members,
  onClose,
  onSubmit,
}: {
  project: ProjectItem | null;
  projects: ProjectItem[];
  teams: TeamItem[];
  members: Assignee[];
  onClose: () => void;
  onSubmit: (payload: ProjectPayload) => void;
}) {
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [teamId, setTeamId] = useState(project?.teamId ?? "");
  const [ownerId, setOwnerId] = useState(project?.ownerId ?? "");
  const [error, setError] = useState("");
  return (
    <WorkspaceDialog
      title={project ? "Editar projeto" : "Novo projeto"}
      onClose={onClose}
    >
      <form
        className="flex min-h-0 flex-col"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim().length < 3) {
            setError("Informe um nome com pelo menos 3 caracteres.");
            return;
          }
          if (
            projects.some(
              (item) =>
                item.id !== project?.id &&
                item.name.toLocaleLowerCase() ===
                  name.trim().toLocaleLowerCase(),
            )
          ) {
            setError("Já existe um projeto com este nome.");
            return;
          }
          onSubmit({
            name,
            description,
            teamId: teamId || null,
            ownerId: ownerId || null,
          });
        }}
      >
        <div className="space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <label htmlFor="project-name" className={labelClass}>
              Nome do projeto *
            </label>
            <input
              id="project-name"
              value={name}
              maxLength={120}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              className={fieldClass}
            />
            {error && (
              <p role="alert" className="mt-1 text-[11.5px] text-[#df6c72]">
                {error}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="project-description" className={labelClass}>
              Descrição
            </label>
            <textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className={`${fieldClass} h-auto resize-none py-2`}
            />
          </div>
          <div>
            <label htmlFor="project-team" className={labelClass}>
              Equipe
            </label>
            <select
              id="project-team"
              value={teamId}
              onChange={(event) => setTeamId(event.target.value)}
              className={fieldClass}
            >
              <option value="">Sem equipe</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="project-owner" className={labelClass}>
              Responsável pelo projeto
            </label>
            <select
              id="project-owner"
              value={ownerId}
              onChange={(event) => setOwnerId(event.target.value)}
              className={fieldClass}
            >
              <option value="">Sem responsável</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
          {project && (
            <p className="text-[11.5px] text-[#757885]">
              Alterar a equipe preserva os responsáveis das tarefas existentes.
            </p>
          )}
        </div>
        <DialogFooter onClose={onClose}>
          <button type="submit" className={primaryButton}>
            {project ? "Salvar projeto" : "Criar projeto"}
          </button>
        </DialogFooter>
      </form>
    </WorkspaceDialog>
  );
}

export function TeamEditor({
  team,
  teams,
  members,
  onClose,
  onSubmit,
}: {
  team: TeamItem | null;
  teams: TeamItem[];
  members: Assignee[];
  onClose: () => void;
  onSubmit: (payload: TeamPayload) => void;
}) {
  const [name, setName] = useState(team?.name ?? "");
  const [orbStyle, setOrbStyle] = useState(team?.orbStyle ?? COLORS[0]);
  const [memberIds, setMemberIds] = useState(team?.memberIds ?? []);
  const [error, setError] = useState("");
  return (
    <WorkspaceDialog
      title={team ? "Editar equipe" : "Nova equipe"}
      onClose={onClose}
    >
      <form
        className="flex min-h-0 flex-col"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim().length < 3) {
            setError("Informe um nome com pelo menos 3 caracteres.");
            return;
          }
          if (
            teams.some(
              (item) =>
                item.id !== team?.id &&
                item.name.toLocaleLowerCase() ===
                  name.trim().toLocaleLowerCase(),
            )
          ) {
            setError("Já existe uma equipe com este nome.");
            return;
          }
          onSubmit({ name, orbStyle, memberIds });
        }}
      >
        <div className="space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <label htmlFor="team-name" className={labelClass}>
              Nome da equipe *
            </label>
            <input
              id="team-name"
              value={name}
              maxLength={100}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              className={fieldClass}
            />
            {error && (
              <p role="alert" className="mt-1 text-[11.5px] text-[#df6c72]">
                {error}
              </p>
            )}
          </div>
          <ColorField value={orbStyle} onChange={setOrbStyle} />
          <div>
            <span className={labelClass}>Membros ({memberIds.length})</span>
            <div className="flex flex-wrap gap-1.5">
              {members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  aria-pressed={memberIds.includes(member.id)}
                  onClick={() =>
                    setMemberIds((current) =>
                      current.includes(member.id)
                        ? current.filter((id) => id !== member.id)
                        : [...current, member.id],
                    )
                  }
                  className={`flex h-[32px] items-center gap-2 rounded-[8px] border px-2.5 text-[12px] ${memberIds.includes(member.id) ? "border-[#5566ff]/70 bg-[#202336] text-[#eceef4]" : "border-[#262831] bg-[#121316] text-[#9093a0]"}`}
                >
                  <span
                    aria-hidden="true"
                    style={{ background: member.avatarBg }}
                    className="flex h-[18px] w-[18px] items-center justify-center rounded-full text-[8px] text-white"
                  >
                    {member.initials}
                  </span>
                  {member.name}
                  {memberIds.includes(member.id) && (
                    <Check className="h-3 w-3 text-[#7080ff]" />
                  )}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11.5px] text-[#757885]">
              Cadastre membros em Configurações. Remover alguém da equipe
              preserva as atribuições existentes.
            </p>
          </div>
        </div>
        <DialogFooter onClose={onClose}>
          <button type="submit" className={primaryButton}>
            {team ? "Salvar equipe" : "Criar equipe"}
          </button>
        </DialogFooter>
      </form>
    </WorkspaceDialog>
  );
}

export function EntityDeleteDialog({
  entity,
  kind,
  projects,
  tasks,
  onClose,
  onConfirm,
}: {
  entity: ProjectItem | TeamItem;
  kind: "project" | "team";
  projects: ProjectItem[];
  tasks: TaskItem[];
  onClose: () => void;
  onConfirm: (destinationId?: string) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const count = tasks.filter((task) => task.projectId === entity.id).length;
  const destinations = projects.filter((project) => project.id !== entity.id);
  const needsTransfer = kind === "project" && count > 0;
  return (
    <WorkspaceDialog
      title={kind === "project" ? "Excluir projeto" : "Excluir equipe"}
      onClose={onClose}
    >
      <div className="space-y-3 overflow-y-auto px-5 py-4 text-[13px] leading-relaxed text-[#a2a5b2]">
        <p>
          Excluir <strong className="text-[#eceef4]">{entity.name}</strong>?
        </p>
        {kind === "team" ? (
          <p>
            Os{" "}
            {projects.filter((project) => project.teamId === entity.id).length}{" "}
            projetos associados ficarão sem equipe. Projetos, membros,
            responsáveis e tarefas serão preservados.
          </p>
        ) : needsTransfer ? (
          <>
            <p>
              Este projeto tem {count} tarefas. Escolha outro projeto para
              recebê-las, mantendo status, ordem, responsáveis e subtarefas.
            </p>
            {destinations.length ? (
              <div>
                <label htmlFor="transfer-project" className={labelClass}>
                  Transferir tarefas para *
                </label>
                <select
                  id="transfer-project"
                  className={fieldClass}
                  value={destinationId}
                  onChange={(event) => setDestinationId(event.target.value)}
                >
                  <option value="">Selecione o projeto de destino</option>
                  {destinations.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p role="alert" className="text-[#df6c72]">
                Crie outro projeto antes de excluir este. Suas tarefas serão
                preservadas.
              </p>
            )}
          </>
        ) : (
          <p>
            O projeto está vazio. Sua aba e suas preferências serão removidas.
          </p>
        )}
      </div>
      <DialogFooter onClose={onClose}>
        <button
          type="button"
          disabled={needsTransfer && !destinationId}
          onClick={() => onConfirm(destinationId || undefined)}
          className={dangerButton}
        >
          Excluir {kind === "project" ? "projeto" : "equipe"}
        </button>
      </DialogFooter>
    </WorkspaceDialog>
  );
}

export function ProjectPicker({
  projects,
  teams,
  tasks,
  onSelect,
  onCreate,
  onClose,
}: {
  projects: ProjectItem[];
  teams: TeamItem[];
  tasks: TaskItem[];
  onSelect: (id: string) => void;
  onCreate: () => void;
  onClose: () => void;
}) {
  return (
    <WorkspaceDialog title="Abrir projeto" onClose={onClose}>
      <div className="space-y-1 overflow-y-auto p-3">
        {projects.length ? (
          projects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelect(project.id)}
              className="flex w-full items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left text-[13px] text-[#eceef4] hover:bg-[#222430]"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">
                  {project.name}
                </span>
                <span className="text-[11.5px] text-[#757885]">
                  {teams.find((team) => team.id === project.teamId)?.name ??
                    "Sem equipe"}
                </span>
              </span>
              <span className="shrink-0 text-[11.5px] text-[#9093a0]">
                {tasks.filter((task) => task.projectId === project.id).length}{" "}
                tarefas
              </span>
            </button>
          ))
        ) : (
          <p className="px-3 py-4 text-[13px] text-[#757885]">
            Nenhum projeto cadastrado.
          </p>
        )}
      </div>
      <div className="border-t border-[#23252d] bg-[#15161b] px-5 py-3">
        <button
          type="button"
          onClick={onCreate}
          className={`${primaryButton} inline-flex items-center gap-1.5`}
        >
          <Plus className="h-3.5 w-3.5" />
          Novo projeto
        </button>
      </div>
    </WorkspaceDialog>
  );
}

export function MembersManager({
  members,
  teams,
  projects,
  tasks,
  onCreate,
  onUpdate,
  onDelete,
  onClose,
}: {
  members: Assignee[];
  teams: TeamItem[];
  projects: ProjectItem[];
  tasks: TaskItem[];
  onCreate: (payload: MemberPayload) => unknown;
  onUpdate: (id: string, payload: MemberPayload) => void;
  onDelete: (id: string, replacementId?: string) => boolean;
  onClose: () => void;
}) {
  const [editing, setEditing] = useState<Assignee | "new" | null>(null);
  const [pending, setPending] = useState<Assignee | null>(null);
  const [name, setName] = useState("");
  const [avatarBg, setAvatarBg] = useState(COLORS[0]);
  const [replacementId, setReplacementId] = useState("");
  const [error, setError] = useState("");
  const closeEditor = () => {
    setEditing(null);
    setPending(null);
    setError("");
  };
  const startEditor = (member: Assignee | "new") => {
    setEditing(member);
    setName(member === "new" ? "" : member.name);
    setAvatarBg(member === "new" ? COLORS[0] : member.avatarBg);
    setError("");
  };
  const referenced =
    pending &&
    (tasks.some((task) =>
      task.assignees.some((member) => member.id === pending.id),
    ) ||
      projects.some((project) => project.ownerId === pending.id));
  return (
    <WorkspaceDialog
      title={
        pending
          ? "Excluir membro"
          : editing
            ? editing === "new"
              ? "Novo membro"
              : "Editar membro"
            : "Membros do workspace"
      }
      onClose={onClose}
    >
      {pending ? (
        <>
          <div className="space-y-3 px-5 py-4 text-[13px] text-[#a2a5b2]">
            <p>
              Excluir <strong className="text-[#eceef4]">{pending.name}</strong>{" "}
              do workspace e das equipes?
            </p>
            {referenced ? (
              <>
                <p>
                  Este membro é responsável por tarefas ou projetos. Escolha um
                  substituto para preservar as atribuições.
                </p>
                <label htmlFor="replacement-member" className={labelClass}>
                  Substituir responsável por *
                </label>
                <select
                  id="replacement-member"
                  autoFocus
                  value={replacementId}
                  onChange={(event) => setReplacementId(event.target.value)}
                  className={fieldClass}
                >
                  <option value="">Selecione um membro</option>
                  {members
                    .filter((member) => member.id !== pending.id)
                    .map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                </select>
                {members.length === 1 && (
                  <p role="alert" className="text-[#df6c72]">
                    Cadastre outro membro antes de excluir este responsável.
                  </p>
                )}
              </>
            ) : (
              <p>Não há tarefas ou projetos atribuídos a este membro.</p>
            )}
          </div>
          <DialogFooter onClose={closeEditor}>
            <button
              type="button"
              disabled={Boolean(referenced && !replacementId)}
              className={dangerButton}
              onClick={() => {
                if (onDelete(pending.id, replacementId || undefined))
                  closeEditor();
              }}
            >
              Excluir membro
            </button>
          </DialogFooter>
        </>
      ) : editing ? (
        <form
          noValidate
          className="flex min-h-0 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim().length < 2) {
              setError("Informe um nome com pelo menos 2 caracteres.");
              return;
            }
            if (
              members.some(
                (member) =>
                  member.id !== (editing === "new" ? null : editing.id) &&
                  member.name.toLocaleLowerCase() ===
                    name.trim().toLocaleLowerCase(),
              )
            ) {
              setError("Já existe um membro com este nome.");
              return;
            }
            if (editing === "new") onCreate({ name, avatarBg });
            else onUpdate(editing.id, { name, avatarBg });
            closeEditor();
          }}
        >
          <div className="space-y-4 overflow-y-auto px-5 py-4">
            <div>
              <label htmlFor="member-name" className={labelClass}>
                Nome do membro *
              </label>
              <input
                id="member-name"
                autoFocus
                value={name}
                maxLength={100}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                className={fieldClass}
              />
              {error && (
                <p role="alert" className="mt-1 text-[11.5px] text-[#df6c72]">
                  {error}
                </p>
              )}
            </div>
            <ColorField value={avatarBg} onChange={setAvatarBg} />
          </div>
          <DialogFooter onClose={closeEditor}>
            <button type="submit" className={primaryButton}>
              {editing === "new" ? "Criar membro" : "Salvar membro"}
            </button>
          </DialogFooter>
        </form>
      ) : (
        <>
          <div className="space-y-1 overflow-y-auto px-4 py-3">
            {members.length === 0 && (
              <p className="py-3 text-[13px] text-[#757885]">
                Nenhum membro cadastrado.
              </p>
            )}
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2.5 rounded-[8px] border border-[#24262f] bg-[#131418] px-3 py-2"
              >
                <span
                  style={{ background: member.avatarBg }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                >
                  {member.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-[#eceef4]">
                    {member.name}
                  </p>
                  <p className="truncate text-[11px] text-[#757885]">
                    {teams
                      .filter((team) => team.memberIds.includes(member.id))
                      .map((team) => team.name)
                      .join(", ") || "Sem equipe"}{" "}
                    ·{" "}
                    {
                      tasks.filter((task) =>
                        task.assignees.some(
                          (assignee) => assignee.id === member.id,
                        ),
                      ).length
                    }{" "}
                    tarefas
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Editar membro ${member.name}`}
                  onClick={() => startEditor(member)}
                  className="rounded p-1.5 text-[#8a8d9a] hover:bg-[#23252d] hover:text-[#eceef4]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Excluir membro ${member.name}`}
                  onClick={() => {
                    setPending(member);
                    setReplacementId("");
                  }}
                  className="rounded p-1.5 text-[#8a8d9a] hover:bg-[#361e22] hover:text-[#df6c72]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-[#23252d] bg-[#15161b] px-5 py-3">
            <button type="button" onClick={onClose} className={secondaryButton}>
              Fechar
            </button>
            <button
              type="button"
              onClick={() => startEditor("new")}
              className={`${primaryButton} inline-flex items-center gap-1.5`}
            >
              <Plus className="h-3.5 w-3.5" />
              Novo membro
            </button>
          </div>
        </>
      )}
    </WorkspaceDialog>
  );
}
