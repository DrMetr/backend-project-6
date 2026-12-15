import _ from "lodash";
import fastify from "fastify";

import init from "../server/plugin.js";
import { runMigrations } from "../server/db/index.js";
import { findByName } from "../server/lib/statuses.js";
import { signIn, prepareData, getTestData } from "./helpers/index.js";
import { statuses, users } from "../server/db/schema.js";

describe("test statuses CRUD", () => {
  let app;
  let cookies;
  let testData = getTestData();

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      logger: { target: "pino-pretty" },
    });
    await init(app);
    await runMigrations(app.db);
    await prepareData(app, users, "users.json"); // пользователь должен быть в БД
    await prepareData(app, statuses, "statuses.json");
    cookies = await signIn(app, testData.users.existing);
  });

  it("index", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("statuses"),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("newLabel", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("newLabel"),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("create", async () => {
    const params = testData.statuses.new;
    const response = await app.inject({
      method: "POST",
      url: app.reverse("statuses"),
      payload: {
        data: params,
      },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ...params,
    };
    const status = await findByName(app.db, params.name);
    expect(status).toMatchObject(expected);
  });

  it("editStatus", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("editStatus", { id: 1 }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("edit", async () => {
    const params = testData.statuses.edit;
    const id = 1;
    const response = await app.inject({
      method: "PATCH",
      url: app.reverse("editStatus", { id }),
      payload: {
        data: params,
      },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ...params,
    };
    const status = await findByName(app.db, params.name);
    expect(status).toMatchObject(expected);
  });

  it("delete", async () => {
    const beforeDeletion = await app.db.select().from(statuses);
    const id = 1;
    const response = await app.inject({
      method: "DELETE",
      url: app.reverse("deleteStatus", { id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);

    const expected = beforeDeletion.length - 1;
    const afterDeletion = await app.db.select().from(statuses);
    expect(afterDeletion).toHaveLength(expected);
  });

  afterAll(async () => {
    await app.close();
  });
});
