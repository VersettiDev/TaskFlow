"use client";

import React, { useMemo, useState } from "react";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "@/components/board/KanbanColumn";
import { TaskCardOverlay } from "@/components/board/TaskCard";
import { computeReorderedTasks } from "@/lib/kanban-reorder";
import { matchesTaskFilters, matchesTaskSearch } from "@/lib/task-filters";
import type {
  KanbanColumnConfig,
  TaskFilters,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from "@/types/taskflow";

interface KanbanBoardProps {
  columns: KanbanColumnConfig[];
  allTasks: TaskItem[];
  searchQuery: string;
  filters: TaskFilters;
  todayISO: string;
  onCommitBoardTasks: (nextTasks: TaskItem[], feedbackMessage?: string) => void;
  onAddTaskInColumn: (status: TaskStatus) => void;
  onEditTask: (task: TaskItem) => void;
  onDuplicateTask: (taskId: string) => void;
  onRequestDeleteTask: (task: TaskItem) => void;
  onChangeStatus: (taskId: string, status: TaskStatus) => void;
  onChangePriority: (taskId: string, priority: TaskPriority) => void;
}

const kanbanCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (args.pointerCoordinates) {
    const taskContainers = args.droppableContainers.filter(
      (container) =>
        container.data.current?.type === "Task" &&
        pointerCollisions.some((collision) => collision.id === container.id),
    );
    if (taskContainers.length > 0) {
      return closestCorners({
        ...args,
        droppableContainers: taskContainers,
      });
    }
    return pointerCollisions;
  }
  return closestCorners(args);
};

function haveSameOrderAndStatus(a: TaskItem[], b: TaskItem[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].id !== b[i].id || a[i].status !== b[i].status) {
      return false;
    }
  }
  return true;
}

export function KanbanBoard({
  columns,
  allTasks,
  searchQuery,
  filters,
  todayISO,
  onCommitBoardTasks,
  onAddTaskInColumn,
  onEditTask,
  onDuplicateTask,
  onRequestDeleteTask,
  onChangeStatus,
  onChangePriority,
}: KanbanBoardProps) {
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [dragTasks, setDragTasks] = useState<TaskItem[] | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const effectiveTasks = dragTasks ?? allTasks;

  const visibleTasks = useMemo(
    () =>
      effectiveTasks.filter(
        (task) =>
          matchesTaskSearch(task, searchQuery) &&
          matchesTaskFilters(task, filters, todayISO),
      ),
    [effectiveTasks, searchQuery, filters, todayISO],
  );

  const activeTask = useMemo(
    () =>
      activeTaskId
        ? (effectiveTasks.find((task) => task.id === activeTaskId) ?? null)
        : null,
    [activeTaskId, effectiveTasks],
  );

  const handleDragStart = (event: DragStartEvent) => {
    setOpenMenuTaskId(null);
    setActiveTaskId(String(event.active.id));
    setDragTasks(allTasks);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const overType = over.data.current?.type as string | undefined;
    const overColumnId =
      overType === "Column"
        ? (over.data.current?.columnId as TaskStatus)
        : undefined;

    const activeRect = active.rect.current.translated;
    const insertAfterOver =
      Boolean(activeRect) &&
      activeRect !== null &&
      activeRect.top > over.rect.top + over.rect.height / 2;

    setDragTasks((prev) => {
      const current = prev ?? allTasks;
      const next = computeReorderedTasks(
        current,
        activeId,
        overId,
        overColumnId,
        insertAfterOver,
      );
      return haveSameOrderAndStatus(current, next) ? prev : next;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const currentSnapshot = dragTasks ?? allTasks;
    const activeId = String(active.id);

    // A prévia já contém a ordem final. Reaplicar o movimento pode invertê-la.
    const finalTasks = currentSnapshot;

    const originalTask = allTasks.find((task) => task.id === activeId);
    const updatedTask = finalTasks.find((task) => task.id === activeId);

    setActiveTaskId(null);
    setDragTasks(null);

    if (
      !over ||
      !originalTask ||
      !updatedTask ||
      haveSameOrderAndStatus(allTasks, finalTasks)
    ) {
      return;
    }

    if (originalTask.status !== updatedTask.status) {
      const targetColumnTitle =
        columns.find((col) => col.id === updatedTask.status)?.title ??
        updatedTask.status;
      onCommitBoardTasks(
        finalTasks,
        `${updatedTask.code} movida para "${targetColumnTitle}"`,
      );
    } else {
      onCommitBoardTasks(finalTasks, `Ordem de ${updatedTask.code} atualizada`);
    }
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
    setDragTasks(null);
  };

  return (
    <DndContext
      id="taskflow-kanban-dnd"
      sensors={sensors}
      collisionDetection={kanbanCollisionDetection}
      autoScroll={{
        threshold: { x: 0.15, y: 0.15 },
        acceleration: 12,
        interval: 10,
      }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex flex-1 items-start gap-3 overflow-x-auto px-4 pt-3 pb-5">
        {columns.map((column) => {
          const columnTasks = visibleTasks.filter(
            (task) => task.status === column.id,
          );
          return (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
              isDraggingAny={activeTaskId !== null}
              openMenuTaskId={openMenuTaskId}
              onToggleMenu={setOpenMenuTaskId}
              onAddTaskInColumn={onAddTaskInColumn}
              onEditTask={onEditTask}
              onDuplicateTask={onDuplicateTask}
              onRequestDeleteTask={onRequestDeleteTask}
              onChangeStatus={onChangeStatus}
              onChangePriority={onChangePriority}
            />
          );
        })}
      </div>

      <DragOverlay
        dropAnimation={{
          duration: 180,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
      >
        {activeTask ? <TaskCardOverlay task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
