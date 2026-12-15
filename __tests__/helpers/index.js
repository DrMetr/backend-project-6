import { URL } from "node:url";
import fs from "node:fs";
import path from "node:path";
import * as _ from "lodash";
import { tasks, tasksToLabels } from "../../server/db/schema.js";

const getFixturePath = (filename) =>
  path.join("..", "..", "__fixtures__", filename);
const readFixture = (filename) =>
  fs
    .readFileSync(new URL(getFixturePath(filename), import.meta.url), "utf-8")
    .trim();
const getFixtureData = (filename) => JSON.parse(readFixture(filename));

export const getTestData = () => getFixtureData("testData.json");

export const prepareData = async (app, table, fileName) => {
  await app.db.insert(table).values(getFixtureData(fileName));
};

export const prepareTaskData = async (app) => {
  const [data] = getFixtureData("tasks.json");
  const values = { ..._.omit(data, "labelIds") };
  const { labelIds } = data;

  return app.db.transaction(async (tx) => {
    const [insertedTask] = await tx
      .insert(tasks)
      .values(values)
      .returning({ taskId: tasks.id });
    const { taskId } = insertedTask;
    if (labelIds.length > 0) {
      await tx
        .insert(tasksToLabels)
        .values(labelIds.map((labelId) => ({ taskId, labelId })));
    }
  });
};

export const signIn = async (app, user) => {
  const response = await app.inject({
    method: "POST",
    url: app.reverse("session"),
    payload: { data: user },
  });

  if (response.statusCode !== 302) {
    throw new Error(`Sign in failed: ${response.statusCode}`);
  }

  const [sessionCookie] = response.cookies;
  const { name, value } = sessionCookie;
  return { [name]: value };
};
