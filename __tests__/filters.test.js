import fastify from "fastify";

import init from "../server/plugin.js";
import { runMigrations } from "../server/db/index.js";
import {
  signIn,
  prepareData,
  prepareTaskData,
  getTestData,
} from "./helpers/index.js";
import { users, labels, statuses } from "../server/db/schema.js";

describe("test tasks filters", () => {
  let app;
  let cookies;
  const testData = getTestData();

  // Ключи из фикстур -> query-параметры, которые читает роут
  const toQuery = ({ creator, onlyShowMine, ...rest }) => ({
    ...rest,
    ...(creator !== undefined && { user: creator }),
    ...(onlyShowMine !== undefined && { showOnlyMine: onlyShowMine }),
  });

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      logger: { target: "pino-pretty" },
    });
    await init(app);
    await runMigrations(app.db);
    await prepareData(app, users, "users.json");
    await prepareData(app, labels, "labels.json");
    await prepareData(app, statuses, "statuses.json");
    await prepareTaskData(app);
    cookies = await signIn(app, testData.users.existing);
  });

  it("index", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("filters by label", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      query: toQuery(testData.filters.byLabel),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("filters by status", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      query: toQuery(testData.filters.byStatus),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("filters by creator", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      query: toQuery(testData.filters.byCreator),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("filters by the onlyShowMine checkbox", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      query: toQuery(testData.filters.byOnlyShowMine),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("shows none when no such task exists", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      query: toQuery(testData.filters.byNonexistantCreator),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("handles multiple filters at once", async () => {
    const params = Object.assign({}, ...testData.filters.byMultipleFilters);
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      query: toQuery(params),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  afterAll(async () => {
    await app.close();
  });
});
