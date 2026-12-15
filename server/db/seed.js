import encrypt from "./secure.js";
import { fakerRU as faker } from "@faker-js/faker";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/pglite/migrator";
import { db, client } from "./index.js";
import { users, tasks, statuses, labels, tasksToLabels } from "./schema.js";

const USERS_COUNT = 3;
const TASKS_COUNT = 5;

const STATUS_NAMES = ["Новая", "В работе", "На тестировании", "Завершена"];
const LABEL_NAMES = [
  "bug",
  "feature",
  "documentation",
  "refactoring",
  "urgent",
  "question",
];

faker.seed(42);
const REF_DATE = new Date("2026-01-01T00:00:00Z");

const DEFAULT_PASSWORD = "password";

async function main() {
  // применяем миграции
  await migrate(db, { migrationsFolder: "./drizzle" });

  await db.execute(
    sql`TRUNCATE TABLE tasks_to_labels, tasks, labels, statuses, users RESTART IDENTITY CASCADE`,
  );

  // --- statuses ---
  const insertedStatuses = await db
    .insert(statuses)
    .values(STATUS_NAMES.map((name) => ({ name })))
    .returning({ id: statuses.id });

  // --- labels ---
  const insertedLabels = await db
    .insert(labels)
    .values(LABEL_NAMES.map((name) => ({ name })))
    .returning({ id: labels.id });

  // --- users ---
  const usersData = Array.from({ length: USERS_COUNT }, (_, i) => ({
    email: `${i}_${faker.internet.email().toLowerCase()}`,
    passwordDigest: encrypt(DEFAULT_PASSWORD),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    createdAt: faker.date.past({ years: 2, refDate: REF_DATE }),
  }));

  const insertedUsers = await db
    .insert(users)
    .values(usersData)
    .returning({ id: users.id });

  // --- tasks ---
  const tasksData = Array.from({ length: TASKS_COUNT }, () => ({
    name: faker.lorem.sentence({ min: 2, max: 5 }),
    description:
      faker.helpers.maybe(() => faker.lorem.paragraph(), {
        probability: 0.8,
      }) ?? null,
    statusId: faker.helpers.arrayElement(insertedStatuses).id,
    creatorId: faker.helpers.arrayElement(insertedUsers).id,
    executorId:
      faker.helpers.maybe(() => faker.helpers.arrayElement(insertedUsers).id, {
        probability: 0.7,
      }) ?? null,
    createdAt: faker.date.recent({ days: 365, refDate: REF_DATE }),
  }));

  const insertedTasks = await db
    .insert(tasks)
    .values(tasksData)
    .returning({ id: tasks.id });

  // --- tasks_to_labels ---
  const tasksToLabelsData = insertedTasks.flatMap((task) => {
    const count = faker.number.int({ min: 0, max: 3 });
    return faker.helpers
      .arrayElements(insertedLabels, count)
      .map((label) => ({ taskId: task.id, labelId: label.id }));
  });

  if (tasksToLabelsData.length > 0) {
    await db.insert(tasksToLabels).values(tasksToLabelsData);
  }

  console.log(
    `Готово: ${insertedUsers.length} пользователей, ${insertedStatuses.length} статусов, ` +
      `${insertedLabels.length} меток, ${insertedTasks.length} задач, ` +
      `${tasksToLabelsData.length} связей задача-метка`,
  );
  console.log(`Пароль у всех пользователей: ${DEFAULT_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => client.close());
