import { eq } from "drizzle-orm";
import i18next from "i18next";
import { tasks, tasksToLabels } from "../db/schema.js";

export const findById = async (db, id) => {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  return task;
};

export const create = async (
  db,
  { name, labels, status, creator, executor, description },
) => {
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

export const remove = async (db, id) =>
  await db.delete(tasks).where(eq(tasks.id, id)).returning();

export const validate = async (db, data) => {
  const errors = {};
  const name = data?.name ?? "";

  if (name.length === 0) {
    errors.name = [{ message: i18next.t("validation.tasks.nameLength") }];
  }

  return errors;
};
