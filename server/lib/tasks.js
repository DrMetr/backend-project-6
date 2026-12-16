import { eq } from 'drizzle-orm';
import i18next from 'i18next';
import { tasks, tasksToLabels } from '../db/schema.js';

export const findById = async (db, id) => {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  return task;
};

export const findByName = async (db, name) => {
  const [task] = await db.select().from(tasks).where(eq(tasks.name, name));
  return task;
};

export const create = async (db, { name, labels, status, creator, executor, description }) => {
  const labelIds = [].concat(labels ?? []).map(Number);
  return db.transaction(async (tr) => {
    const [task] = await tr
      .insert(tasks)
      .values({
        name,
        statusId: Number(status),
        creatorId: Number(creator),
        executorId: Number(executor),
        description,
      })
      .returning();

    if (labelIds.length > 0) {
      await tr
        .insert(tasksToLabels)
        .values(labelIds.map((labelId) => ({ taskId: task.id, labelId })));
    }

    return { ...task, labels: labelIds };
  });
};

export const edit = async (db, { name, labels, status, executor, description }, id) => {
  const labelsProvided = labels !== undefined;
  const labelIds = labelsProvided ? [].concat(labels).map(Number) : [];
  return db.transaction(async (tr) => {
    const [task] = await tr
      .update(tasks)
      .set({
        name: name ?? undefined,
        statusId: status != null ? Number(status) : undefined,
        executorId: executor != null ? Number(executor) : undefined,
        description: description ?? undefined,
      })
      .where(eq(tasks.id, id))
      .returning();

    if (labelsProvided) {
      await tr.delete(tasksToLabels).where(eq(tasksToLabels.taskId, id));

      if (labelIds.length > 0) {
        await tr
          .insert(tasksToLabels)
          .values(labelIds.map((labelId) => ({ taskId: task.id, labelId })));
      }
    }

    return { ...task, labels: labelIds };
  });
};

export const remove = async (db, id) => await db.delete(tasks).where(eq(tasks.id, id)).returning();

export const validate = async (db, data) => {
  const errors = {};
  const name = data?.name ?? '';

  if (name.length === 0) {
    errors.name = [{ message: i18next.t('validation.tasks.nameLength') }];
  }

  return errors;
};

export const search = async (tasks, status, label, executor, showOnlyMine, creator, db) => {
  [status, label, executor] = [status, label, executor]
    .map(Number)
    .map((param) => (param === 0 ? undefined : param));
  if (executor) {
    tasks = tasks.filter((task) => task.executor.id === executor);
  }

  if (status) {
    tasks = tasks.filter((task) => task.status.id === status);
  }

  if (showOnlyMine === 'on') {
    tasks = tasks.filter((task) => task.creator.id === creator);
  }

  if (label) {
    const tasksLabels = (
      await db.select().from(tasksToLabels).where(eq(tasksToLabels.labelId, label))
    ).map(({ taskId }) => taskId);

    tasks = tasks.filter((task) => tasksLabels.includes(task.id));
  }

  return tasks;
};
