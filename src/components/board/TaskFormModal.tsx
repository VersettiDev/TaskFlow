"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import { Check, Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import { membersForProject } from "@/lib/workspace-state";
import { isValidISODate } from "@/lib/date-utils";
import { getTaskDueDateISO, getTodayISO } from "@/lib/task-filters";
import type {
  Assignee,
  SubtaskItem,
  TaskFormPayload,
  TaskItem,
  TaskPriority,
  TaskStatus,
  ProjectItem,
  TeamItem,
} from "@/types/taskflow";

interface TaskFormModalProps {
  projects: ProjectItem[];
  teams: TeamItem[];
  members: Assignee[];
  activeProjectId: string;
  isOpen: boolean;
  taskToEdit: TaskItem | null;
  defaultStatus: TaskStatus;
  defaultPriority?: TaskPriority;
  defaultDueDateISO?: string;
  onClose: () => void;
  onSubmit: (payload: TaskFormPayload) => void;
}

interface FormErrors {
  title?: string;
  organization?: string;
  dueDateISO?: string;
  assignees?: string;
}

const PRIORITY_OPTIONS: {
  id: TaskPriority;
  label: string;
  activeClass: string;
}[] = [
  {
    id: "alta",
    label: "Alta",
    activeClass: "border-[#df6c72]/60 bg-[#361e22] text-[#df6c72]",
  },
  {
    id: "media",
    label: "Média",
    activeClass: "border-[#d8994c]/60 bg-[#33271a] text-[#d8994c]",
  },
  {
    id: "baixa",
    label: "Baixa",
    activeClass: "border-[#5ea5e6]/60 bg-[#1b2938] text-[#5ea5e6]",
  },
];

function createSubtaskId(): string {
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildInitialSubtasks(taskToEdit: TaskItem | null): SubtaskItem[] {
  if (!taskToEdit) return [];
  if (taskToEdit.subtasks) {
    return taskToEdit.subtasks.map((sub) => ({ ...sub }));
  }
  return Array.from({ length: taskToEdit.subtasksCount }, (_, idx) => ({
    id: `sub-init-${taskToEdit.id}-${idx}`,
    title: `Etapa ${idx + 1}`,
    completed: false,
  }));
}

function TaskFormDialogContent({
  taskToEdit,
  defaultStatus,
  defaultPriority = "media",
  defaultDueDateISO,
  onClose,
  onSubmit,
  projects,
  teams,
  members,
  activeProjectId,
}: Omit<TaskFormModalProps, "isOpen">) {
  const contentRef = useRef<HTMLDivElement>(null);
  useDialogFocus(contentRef);
  const [projectId, setProjectId] = useState(
    taskToEdit?.projectId ?? activeProjectId,
  );
  const availableMembers = membersForProject(
    projects.find((project) => project.id === projectId),
    { teams, members },
    taskToEdit,
  );
  const [title, setTitle] = useState(() => taskToEdit?.title ?? "");
  const [description, setDescription] = useState(
    () => taskToEdit?.description ?? "",
  );
  const [status, setStatus] = useState<TaskStatus>(
    () => taskToEdit?.status ?? defaultStatus,
  );
  const [priority, setPriority] = useState<TaskPriority>(
    () => taskToEdit?.priority ?? defaultPriority,
  );
  const [organization, setOrganization] = useState(
    () => taskToEdit?.organization ?? "Nova Soluções S.A.",
  );
  const [dueDateISO, setDueDateISO] = useState(() =>
    taskToEdit
      ? getTaskDueDateISO(taskToEdit)
      : (defaultDueDateISO ?? getTodayISO()),
  );
  const [selectedAssignees, setSelectedAssignees] = useState<Assignee[]>(() =>
    taskToEdit && taskToEdit.assignees.length > 0
      ? taskToEdit.assignees
      : availableMembers.slice(0, 1),
  );
  const [subtasks, setSubtasks] = useState<SubtaskItem[]>(() =>
    buildInitialSubtasks(taskToEdit),
  );
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const toggleAssignee = (assignee: Assignee) => {
    setSelectedAssignees((prev) => {
      const exists = prev.some((item) => item.id === assignee.id);
      const next = exists
        ? prev.filter((item) => item.id !== assignee.id)
        : [...prev, assignee];
      if (next.length > 0) {
        setErrors((curr) => ({ ...curr, assignees: undefined }));
      }
      return next;
    });
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      { id: createSubtaskId(), title: trimmed, completed: false },
    ]);
    setNewSubtaskTitle("");
  };

  const handleToggleSubtask = (subtaskId: string) => {
    setSubtasks((prev) =>
      prev.map((sub) =>
        sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub,
      ),
    );
  };

  const handleRemoveSubtask = (subtaskId: string) => {
    setSubtasks((prev) => prev.filter((sub) => sub.id !== subtaskId));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (title.trim().length < 3) {
      nextErrors.title = "Informe um título com pelo menos 3 caracteres.";
    }
    if (!organization.trim()) {
      nextErrors.organization = "Informe a organização ou cliente.";
    }
    if (!isValidISODate(dueDateISO)) {
      nextErrors.dueDateISO = "Selecione um prazo válido.";
    }
    if (selectedAssignees.length === 0) {
      nextErrors.assignees = "Selecione ao menos um responsável.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      projectId,
      title,
      description,
      status,
      priority,
      organization,
      dueDateISO,
      assignees: selectedAssignees,
      subtasks,
    });
  };

  return (
    <motion.div
      ref={contentRef}
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 8 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="relative z-10 flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[12px] border border-[#282a34] bg-[#17181d] shadow-2xl"
    >
      {/* Cabeçalho */}
      <div className="flex items-center justify-between border-b border-[#23252d] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <h2
            id="task-modal-title"
            className="text-[15px] font-semibold text-[#f2f3f7]"
          >
            {taskToEdit ? "Editar Tarefa" : "Nova Tarefa"}
          </h2>
          {taskToEdit && (
            <span className="rounded-[5px] border border-[#2c2e38] bg-[#20222a] px-2 py-0.5 text-[11px] font-medium text-[#9093a0]">
              {taskToEdit.code}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar modal"
          className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[#7c7f8c] transition-colors hover:bg-[#23252d] hover:text-[#eceef4]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Corpo do formulário */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-1 flex-col overflow-y-auto"
      >
        <div className="space-y-4 px-5 py-4">
          <div>
            <label
              htmlFor="task-project-input"
              className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]"
            >
              Projeto *
            </label>
            <select
              id="task-project-input"
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              className="h-[36px] w-full rounded-[8px] border border-[#282a33] bg-[#121316] px-3 text-[13px] text-[#eceef4] [color-scheme:dark] focus:border-[#5566ff] focus:outline-none"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
          {/* Título */}
          <div>
            <label
              htmlFor="task-title-input"
              className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]"
            >
              Título <span className="text-[#df6c72]">*</span>
            </label>
            <input
              id="task-title-input"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title && e.target.value.trim().length >= 3) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="Ex.: Estruturar fluxo de checkout"
              className={`h-[36px] w-full rounded-[8px] border bg-[#121316] px-3 text-[13px] text-[#eceef4] placeholder:text-[#606370] focus:outline-none ${
                errors.title
                  ? "border-[#df6c72]/70 focus:border-[#df6c72]"
                  : "border-[#282a33] focus:border-[#5566ff]"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-[11.5px] text-[#df6c72]">
                {errors.title}
              </p>
            )}
          </div>

          {/* Descrição */}
          <div>
            <label
              htmlFor="task-description-input"
              className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]"
            >
              Descrição
            </label>
            <textarea
              id="task-description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhe o contexto, critérios de aceite ou observações..."
              className="w-full resize-none rounded-[8px] border border-[#282a33] bg-[#121316] px-3 py-2 text-[13px] leading-relaxed text-[#eceef4] placeholder:text-[#606370] focus:border-[#5566ff] focus:outline-none"
            />
          </div>

          {/* Status e Prioridade */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]">
                Status
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {KANBAN_COLUMNS.map((col) => {
                  const isSelected = status === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setStatus(col.id)}
                      className={`flex h-[32px] items-center gap-2 rounded-[7px] border px-2.5 text-[12px] transition-colors ${
                        isSelected
                          ? "border-[#5566ff]/70 bg-[#202336] font-medium text-[#eceef4]"
                          : "border-[#262831] bg-[#121316] text-[#9093a0] hover:border-[#343642] hover:text-[#d5d7e0]"
                      }`}
                    >
                      <span
                        className="h-[6px] w-[6px] shrink-0 rounded-full"
                        style={{ backgroundColor: col.dotColor }}
                      />
                      <span className="truncate">{col.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]">
                Prioridade
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {PRIORITY_OPTIONS.map((opt) => {
                  const isSelected = priority === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setPriority(opt.id)}
                      className={`flex h-[32px] items-center justify-center rounded-[7px] border text-[12px] font-medium transition-colors ${
                        isSelected
                          ? opt.activeClass
                          : "border-[#262831] bg-[#121316] text-[#9093a0] hover:border-[#343642] hover:text-[#d5d7e0]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Organização e Prazo */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-org-input"
                className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]"
              >
                Organização / Cliente <span className="text-[#df6c72]">*</span>
              </label>
              <input
                id="task-org-input"
                type="text"
                value={organization}
                onChange={(e) => {
                  setOrganization(e.target.value);
                  if (errors.organization && e.target.value.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      organization: undefined,
                    }));
                  }
                }}
                placeholder="Ex.: Nova Soluções S.A."
                className={`h-[36px] w-full rounded-[8px] border bg-[#121316] px-3 text-[13px] text-[#eceef4] placeholder:text-[#606370] focus:outline-none ${
                  errors.organization
                    ? "border-[#df6c72]/70 focus:border-[#df6c72]"
                    : "border-[#282a33] focus:border-[#5566ff]"
                }`}
              />
              {errors.organization && (
                <p className="mt-1 text-[11.5px] text-[#df6c72]">
                  {errors.organization}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-date-input"
                className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]"
              >
                Prazo <span className="text-[#df6c72]">*</span>
              </label>
              <input
                id="task-date-input"
                type="date"
                value={dueDateISO}
                onChange={(e) => {
                  setDueDateISO(e.target.value);
                  if (errors.dueDateISO && e.target.value) {
                    setErrors((prev) => ({
                      ...prev,
                      dueDateISO: undefined,
                    }));
                  }
                }}
                className={`h-[36px] w-full rounded-[8px] border bg-[#121316] px-3 text-[13px] text-[#eceef4] [color-scheme:dark] focus:outline-none ${
                  errors.dueDateISO
                    ? "border-[#df6c72]/70 focus:border-[#df6c72]"
                    : "border-[#282a33] focus:border-[#5566ff]"
                }`}
              />
              {errors.dueDateISO && (
                <p className="mt-1 text-[11.5px] text-[#df6c72]">
                  {errors.dueDateISO}
                </p>
              )}
            </div>
          </div>

          {/* Responsáveis */}
          <div>
            <span className="mb-1.5 block text-[12px] font-medium text-[#b8bbc7]">
              Responsáveis <span className="text-[#df6c72]">*</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                ...new Map(
                  [...availableMembers, ...selectedAssignees].map((member) => [
                    member.id,
                    member,
                  ]),
                ).values(),
              ].map((member) => {
                const isSelected = selectedAssignees.some(
                  (item) => item.id === member.id,
                );
                return (
                  <button
                    key={member.id}
                    type="button"
                    aria-label={member.name}
                    aria-pressed={isSelected}
                    onClick={() => toggleAssignee(member)}
                    className={`flex h-[32px] items-center gap-2 rounded-[8px] border px-2.5 text-[12px] transition-colors ${
                      isSelected
                        ? "border-[#5566ff]/70 bg-[#202336] font-medium text-[#eceef4]"
                        : "border-[#262831] bg-[#121316] text-[#9093a0] hover:border-[#343642] hover:text-[#d5d7e0]"
                    }`}
                  >
                    <span
                      style={{ background: member.avatarBg }}
                      className="flex h-[18px] w-[18px] items-center justify-center rounded-full text-[8px] font-semibold text-white"
                    >
                      {member.initials}
                    </span>
                    <span>{member.name}</span>
                    {isSelected && <Check className="h-3 w-3 text-[#7080ff]" />}
                  </button>
                );
              })}
            </div>
            {availableMembers.length === 0 && (
              <p className="mt-2 text-[11.5px] text-[#757885]">
                Adicione membros à equipe do projeto ou cadastre um membro em
                Configurações.
              </p>
            )}
            {errors.assignees && (
              <p className="mt-1 text-[11.5px] text-[#df6c72]">
                {errors.assignees}
              </p>
            )}
          </div>

          {/* Subtarefas */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#b8bbc7]">
                Subtarefas
              </span>
              <span className="text-[11px] text-[#757885]">
                {subtasks.length}{" "}
                {subtasks.length === 1 ? "subtarefa" : "subtarefas"}
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Adicionar nova subtarefa..."
                className="h-[34px] flex-1 rounded-[8px] border border-[#282a33] bg-[#121316] px-3 text-[12.5px] text-[#eceef4] placeholder:text-[#606370] focus:border-[#5566ff] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="flex h-[34px] items-center gap-1 rounded-[8px] border border-[#2c2e38] bg-[#1e2027] px-3 text-[12px] font-medium text-[#d4d6df] transition-colors hover:border-[#3a3d4a] hover:bg-[#252730] hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Adicionar</span>
              </button>
            </div>

            {subtasks.length > 0 && (
              <ul className="mt-2 max-h-[140px] space-y-1.5 overflow-y-auto pr-1">
                {subtasks.map((sub) => (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-2 rounded-[7px] border border-[#24262f] bg-[#131418] px-2.5 py-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(sub.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                          sub.completed
                            ? "border-[#5566ff] bg-[#5566ff] text-white"
                            : "border-[#363946] bg-[#191b22]"
                        }`}
                      >
                        {sub.completed && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        className={`truncate text-[12.5px] ${
                          sub.completed
                            ? "text-[#6e717e] line-through"
                            : "text-[#d5d7e0]"
                        }`}
                      >
                        {sub.title}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(sub.id)}
                      aria-label={`Remover subtarefa ${sub.title}`}
                      className="rounded p-1 text-[#6e717e] transition-colors hover:bg-[#2a2024] hover:text-[#df6c72]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Rodapé do modal */}
        <div className="flex items-center justify-end gap-2 border-t border-[#23252d] bg-[#15161b] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="h-[34px] rounded-[8px] border border-[#282a33] bg-[#191a20] px-3.5 text-[12.5px] font-medium text-[#b4b7c3] transition-colors hover:bg-[#22242c] hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-[34px] rounded-[8px] bg-[#5465ff] px-4 text-[12.5px] font-medium text-white shadow-sm shadow-[#5465ff]/25 transition-colors hover:bg-[#6474ff] active:bg-[#4959eb]"
          >
            {taskToEdit ? "Salvar alterações" : "Criar tarefa"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

export function TaskFormModal({
  isOpen,
  taskToEdit,
  defaultStatus,
  defaultPriority,
  defaultDueDateISO,
  onClose,
  onSubmit,
  projects,
  teams,
  members,
  activeProjectId,
}: TaskFormModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
          />

          <TaskFormDialogContent
            key={`${taskToEdit?.id ?? "new"}-${defaultStatus}-${defaultDueDateISO ?? ""}`}
            taskToEdit={taskToEdit}
            defaultStatus={defaultStatus}
            defaultPriority={defaultPriority}
            defaultDueDateISO={defaultDueDateISO}
            onClose={onClose}
            onSubmit={onSubmit}
            projects={projects}
            teams={teams}
            members={members}
            activeProjectId={activeProjectId}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
