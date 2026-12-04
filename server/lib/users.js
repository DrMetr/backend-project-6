import { eq } from "drizzle-orm";
import i18next from "i18next";
import { users } from "../db/schema.js";
import encrypt from "./secure.js";

const minPasswordLength = 3;

export const findByEmail = async (db, email) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
};

export const findById = async (db, id) => {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
};

export const edit = (db, { email, firstName, lastName, password }, id) =>
  db
    .update(users)
    .set({ email, firstName, lastName, passwordDigest: encrypt(password) })
    .where(eq(users.id, id));

export const verifyPassword = (user, password) =>
  encrypt(password) === user.passwordDigest;

export const create = (db, { email, firstName, lastName, password }) =>
  db
    .insert(users)
    .values({ email, firstName, lastName, passwordDigest: encrypt(password) })
    .returning();

export const remove = async (db, id) => {
  return await db.delete(users).where(eq(users.id, id)).returning();
};

/**
 * Возвращает ошибки в виде { поле: [{ message }] }, пустой объект означает валидные данные.
 */
export const validate = async (db, data, isEdit = false) => {
  const errors = {};
  const email = data?.email ?? "";
  const password = data?.password ?? "";
  const firstName = data?.firstName ?? "";
  const lastName = data?.lastName ?? "";

  if (firstName.trim().length === 0) {
    errors.firstName = [{ message: i18next.t("validation.users.nameLength") }];
  }

  if (lastName.trim().length === 0) {
    errors.lastName = [{ message: i18next.t("validation.users.nameLength") }];
  }

  if (email.length === 0) {
    errors.email = [{ message: i18next.t("validation.required") }];
  } else if ((await findByEmail(db, email)) && !isEdit) {
    errors.email = [{ message: i18next.t("validation.users.emailTaken") }];
  }

  if (password.length < minPasswordLength) {
    errors.password = [
      { message: i18next.t("validation.users.passwordLength") },
    ];
  }

  return errors;
};
