import { eq, and, inArray } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import i18next from 'i18next';
import { tasks, statuses, users, tasksToLabels } from '../db/schema.js';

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

export const validate = (data) => {
  const errors = {};
  const name = data?.name ?? '';

  if (name.length === 0) {
    errors.name = [{ message: i18next.t('validation.tasks.nameLength') }];
  }

  return errors;
};

export const search = async (db, { status, label, executor, showOnlyMine }, creatorId) => {
  const creators = alias(users, 'creator');
  const executors = alias(users, 'executor');
  const [statusId, labelId, executorId] = [status, label, executor]
    .map(Number)
    .map((param) => (param === 0 ? undefined : param));
  const foundTasks = await db
    .select({
      id: tasks.id,
      name: tasks.name,
      status: statuses.name,
      creator: { firstName: creators.firstName, lastName: creators.lastName },
      executor: {
        firstName: executors.firstName,
        lastName: executors.lastName,
      },
      createdAt: tasks.createdAt,
    })
    .from(tasks)
    .innerJoin(statuses, eq(tasks.statusId, statuses.id))
    .innerJoin(creators, eq(tasks.creatorId, creators.id))
    .innerJoin(executors, eq(tasks.executorId, executors.id))
    .where(
      and(
        statusId ? eq(tasks.statusId, statusId) : undefined,
        executorId ? eq(tasks.executorId, executorId) : undefined,
        showOnlyMine === 'on' ? eq(tasks.creatorId, creatorId) : undefined,
        labelId
          ? inArray(
              tasks.id,
              db
                .select({ taskId: tasksToLabels.taskId })
                .from(tasksToLabels)
                .where(eq(tasksToLabels.labelId, labelId)),
            )
          : undefined,
      ),
    );
  return foundTasks;
};
