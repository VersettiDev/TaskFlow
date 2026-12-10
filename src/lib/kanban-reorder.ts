import type { TaskItem, TaskStatus } from "@/types/taskflow";

/**
 * Calcula a nova ordenação e status da lista de tarefas após arrastar um card
 * para outra posição na mesma coluna, para outro card ou para uma coluna (incluindo vazias).
 */
export function computeReorderedTasks(
  allTasks: TaskItem[],
  activeId: string,
  overId: string,
  overColumnId?: TaskStatus,
  insertAfterOver = false,
): TaskItem[] {
  const activeIndex = allTasks.findIndex((task) => task.id === activeId);
  if (activeIndex === -1) return allTasks;

  const activeTask = allTasks[activeIndex];
  const origOverTaskIndex = allTasks.findIndex((task) => task.id === overId);

  const targetStatus: TaskStatus | undefined =
    overColumnId ??
    (origOverTaskIndex !== -1 ? allTasks[origOverTaskIndex].status : undefined);

  if (!targetStatus) return allTasks;
  if (activeId === overId && activeTask.status === targetStatus) {
    return allTasks;
  }

  const remaining = allTasks.filter((task) => task.id !== activeId);
  const updatedTask: TaskItem =
    activeTask.status === targetStatus
      ? activeTask
      : { ...activeTask, status: targetStatus };

  // Quando o destino é outro card específico
  if (overColumnId === undefined && origOverTaskIndex !== -1) {
    const overIndexInRemaining = remaining.findIndex(
      (task) => task.id === overId,
    );
    if (overIndexInRemaining !== -1) {
      const sameColumnMovingDown =
        activeTask.status === targetStatus && activeIndex < origOverTaskIndex;
      const shouldInsertAfter =
        sameColumnMovingDown ||
        (activeTask.status !== targetStatus && insertAfterOver);

      const insertIndex = shouldInsertAfter
        ? overIndexInRemaining + 1
        : overIndexInRemaining;

      const next = [...remaining];
      next.splice(insertIndex, 0, updatedTask);
      return next;
    }
  }

  // Quando o destino é o container da coluna (ex.: coluna vazia ou espaço abaixo dos cards)
  let lastColumnTaskIndex = -1;
  for (let i = remaining.length - 1; i >= 0; i -= 1) {
    if (remaining[i].status === targetStatus) {
      lastColumnTaskIndex = i;
      break;
    }
  }

  const next = [...remaining];
  if (lastColumnTaskIndex !== -1) {
    next.splice(lastColumnTaskIndex + 1, 0, updatedTask);
  } else {
    next.push(updatedTask);
  }

  return next;
}
