import _ from "lodash";
import fastify from "fastify";

import init from "../server/plugin.js";
import encrypt from "../server/lib/secure.js";
import { runMigrations } from "../server/db/index.js";
import { findById } from "../server/lib/labels.js";
import { getTestData, prepareData } from "./helpers/index.js";

describe("test labels CRUD", () => {
  let app;
  const testData = getTestData();

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      logger: { target: "pino-pretty" },
    });
    await init(app);
    await runMigrations(app.db);
    await prepareData(app);
  });

  beforeEach(async () => {});

  it("index", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("labels"),
    });

    expect(response.statusCode).toBe(200);
  });

  it("new", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("newLabel"),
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
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ..._.omit(params, "password"),
      passwordDigest: encrypt(params.password),
    };
    const label = await findById(app.db, params.id);
    expect(label).toMatchObject(expected);
  });

  afterAll(async () => {
    await app.close();
  });
});
