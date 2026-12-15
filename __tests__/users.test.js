import _ from "lodash";
import fastify from "fastify";

import init from "../server/plugin.js";
import encrypt from "../server/lib/secure.js";
import { runMigrations } from "../server/db/index.js";
import { findByEmail } from "../server/lib/users.js";
import { getTestData, prepareData, signIn } from "./helpers/index.js";
import { users } from "../server/db/schema.js";

describe("test users CRUD", () => {
  let app;
  let cookies;
  const testData = getTestData();

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      logger: { target: "pino-pretty" },
    });
    await init(app);

    // TODO: пока один раз перед тестами
    // тесты не должны зависеть друг от друга
    // перед каждым тестом выполняем миграции
    // и заполняем БД тестовыми данными
    await runMigrations(app.db);
    await prepareData(app, users, "users.json");
  });

  it("shows index of users", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("users"),
    });

    expect(response.statusCode).toBe(200);
  });

  it("shows create a user page", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("newUser"),
    });

    expect(response.statusCode).toBe(200);
  });

  it("creates a user", async () => {
    const params = testData.users.new;
    const response = await app.inject({
      method: "POST",
      url: app.reverse("users"),
      payload: {
        data: params,
      },
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ..._.omit(params, "password"),
      passwordDigest: encrypt(params.password),
    };
    const user = await findByEmail(app.db, params.email);
    expect(user).toMatchObject(expected);
  });

  it("shows user edit page", async () => {
    cookies = await signIn(app, testData.users.existing);
    const existing = await findByEmail(app.db, testData.users.existing.email);
    const id = existing.id;
    const response = await app.inject({
      method: "GET",
      url: app.reverse("editUser", { id }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("edits a user without changing password", async () => {
    cookies = await signIn(app, testData.users.existing);
    const params = testData.users.edit;
    const before = await findByEmail(app.db, testData.users.existing.email);

    const response = await app.inject({
      method: "PATCH",
      url: app.reverse("editUser", { id: before.id }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    const user = await findByEmail(app.db, params.email);
    const expected = {
      ..._.omit(params, "password"),
      passwordDigest: encrypt(params.password),
    };
    expect(user).toMatchObject(expected);
  });

  it("deletes a user", async () => {
    cookies = await signIn(app, testData.users.existing);
    const beforeDeletion = await app.db.select().from(users);
    const existing = await findByEmail(app.db, testData.users.existing.email);
    const id = existing.id;
    const response = await app.inject({
      method: "DELETE",
      url: app.reverse("deleteUser", { id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);

    const expected = beforeDeletion.length - 1;
    const afterDeletion = await app.db.select().from(users);
    expect(afterDeletion).toHaveLength(expected);
  });

  afterAll(async () => {
    await app.close();
  });
});
