import _ from "lodash";
import fastify from "fastify";

import init from "../server/plugin.js";
import { runMigrations } from "../server/db/index.js";
import { findByName } from "../server/lib/labels.js";
import { signIn, prepareData, getTestData } from "./helpers/index.js";
import { labels, users } from "../server/db/schema.js";

describe("test labels CRUD", () => {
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
    await prepareData(app, labels, "labels.json");
    cookies = await signIn(app, testData.users.existing);
  });

  it("index", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("labels"),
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
    const params = testData.labels.new;
    const response = await app.inject({
      method: "POST",
      url: app.reverse("labels"),
      payload: {
        data: params,
      },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ...params,
    };
    const label = await findByName(app.db, params.name);
    expect(label).toMatchObject(expected);
  });

  it("editLabel", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("editLabel", { id: 1 }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("edit", async () => {
    const params = testData.labels.edit;
    const id = 1;
    const response = await app.inject({
      method: "PATCH",
      url: app.reverse("editLabel", { id }),
      payload: {
        data: params,
      },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ...params,
    };
    const label = await findByName(app.db, params.name);
    expect(label).toMatchObject(expected);
  });

  it("delete", async () => {
    const beforeDeletion = await app.db.select().from(labels);
    const id = 1;
    const response = await app.inject({
      method: "DELETE",
      url: app.reverse("deleteLabel", { id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);

    const expected = beforeDeletion.length - 1;
    const afterDeletion = await app.db.select().from(labels);
    expect(afterDeletion).toHaveLength(expected);
  });

  afterAll(async () => {
    await app.close();
  });
});
