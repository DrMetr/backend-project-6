import _ from "lodash";
import fastify from "fastify";
import init from "../server/plugin.js";
import { runMigrations } from "../server/db/index.js";
import { findByName } from "../server/lib/tasks.js";
import {
  signIn,
  prepareData,
  prepareTaskData,
  getTestData,
} from "./helpers/index.js";
import {
  tasks,
  users,
  labels,
  statuses,
  tasksToLabels,
} from "../server/db/schema.js";
import { eq } from "drizzle-orm";

describe("test tasks CRUD", () => {
  let app;
  let cookies;
  const testData = getTestData();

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

  it("show task index", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("tasks"),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("shows new task form", async () => {
    const response = await app.inject({
      method: "GET",
      url: app.reverse("newTask"),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("creates a task", async () => {
    const params = testData.tasks.new;
    const response = await app.inject({
      method: "POST",
      url: app.reverse("tasks"),
      payload: {
        data: {
          name: params.name,
          description: params.description,
          status: String(params.statusId),
          executor: String(params.executorId),
          labels: params.labelIds.map(String),
        },
      },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ..._.omit(params, "labelIds"),
    };
    const task = await findByName(app.db, params.name);
    expect(task).toMatchObject(expected);
  });

  it("shows task editor", async () => {
    const existing = await findByName(app.db, testData.tasks.existing.name);
    const { id } = existing;
    const response = await app.inject({
      method: "GET",
      url: app.reverse("editTask", { id }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it("edits a task", async () => {
    const existing = await findByName(app.db, testData.tasks.existing.name);
    const { id } = existing;
    const params = testData.tasks.edit;
    const response = await app.inject({
      method: "PATCH",
      url: app.reverse("editTask", { id }),
      payload: {
        data: {
          name: params.name,
          description: params.description,
          status: String(params.statusId),
          executor: String(params.executorId),
          labels: params.labelIds.map(String),
        },
      },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    const task = await findByName(app.db, params.name);
    const labelIds = await app.db
      .select({ id: tasksToLabels.labelId })
      .from(tasksToLabels)
      .where(eq(tasksToLabels.taskId, task.id));

    const expected = {
      ..._.omit(params, "labelIds"),
    };
    expect(task).toMatchObject(expected);
    expect(labelIds.map((label) => label.id)).toEqual(params.labelIds);
  });

  it("deletes a task", async () => {
    const beforeDeletion = await app.db.select().from(tasks);
    const [existing] = await app.db.select().from(tasks);
    const { id } = existing;
    const response = await app.inject({
      method: "DELETE",
      url: app.reverse("deleteTask", { id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);

    const expected = beforeDeletion.length - 1;
    const afterDeletion = await app.db.select().from(tasks);
    expect(afterDeletion).toHaveLength(expected);
  });

  afterAll(async () => {
    await app.close();
  });
});
