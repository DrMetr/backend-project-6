import { eq } from "drizzle-orm";
import i18next from "i18next";
import { statuses } from "../db/schema.js";

export const findById = async (db, id) => {
  const [status] = await db.select().from(statuses).where(eq(statuses.id, id));
  return status;
};

export const findByName = async (db, name) => {
  const [status] = await db
    .select()
    .from(statuses)
    .where(eq(statuses.name, name));
  return status;
};

export const create = (db, { name }) =>
  db.insert(statuses).values({ name }).returning();

export const edit = (db, { name }, id) =>
  db.update(statuses).set({ name }).where(eq(statuses.id, id));

export const remove = async (db, id) =>
  await db.delete(statuses).where(eq(statuses.id, id)).returning();
/**
 * Возвращает ошибки в виде { поле: [{ message }] }, пустой объект означает валидные данные.
 */
export const validate = async (_db, data) => {
  const errors = {};
  const name = data?.name ?? "";

  if (name.length === 0) {
    errors.name = [{ message: i18next.t("validation.statuses.nameLength") }];
  }

  return errors;
};
