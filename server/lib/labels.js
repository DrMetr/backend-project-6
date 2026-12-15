import { eq } from "drizzle-orm";
import i18next from "i18next";
import { labels } from "../db/schema.js";

export const findById = async (db, id) => {
  const [label] = await db.select().from(labels).where(eq(labels.id, id));
  return label;
};

export const findByName = async (db, name) => {
  const [label] = await db.select().from(labels).where(eq(labels.name, name));
  return label;
};

export const create = (db, { name }) => db.insert(labels).values({ name });

export const edit = (db, { name }, id) =>
  db.update(labels).set({ name }).where(eq(labels.id, id));

export const remove = async (db, id) =>
  await db.delete(labels).where(eq(labels.id, id)).returning();
/**
 * Возвращает ошибки в виде { поле: [{ message }] }, пустой объект означает валидные данные.
 */
export const validate = async (_db, data) => {
  const errors = {};
  const name = data?.name ?? "";

  if (name.length === 0) {
    errors.name = [{ message: i18next.t("validation.labels.nameLength") }];
  }

  return errors;
};
