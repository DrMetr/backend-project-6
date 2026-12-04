import {
  pgTable,
  text,
  timestamp,
  integer,
  primaryKey,
} from "drizzle-orm/pg-core";
import { defineRelations } from "drizzle-orm";

const timestampAndId = {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
};

export const users = pgTable("users", {
  email: text("email").notNull().unique(),
  passwordDigest: text("password_digest").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  ...timestampAndId,
});

export const tasks = pgTable("tasks", {
  name: text("name").notNull(),
  description: text("description"),
  statusId: integer("status_id").references(() => statuses.id, {
    onDelete: "restrict",
  }),
  creatorId: integer("creator_id").references(() => users.id),
  executorId: integer("executor_id").references(() => users.id),
  ...timestampAndId,
});

export const statuses = pgTable("statuses", {
  name: text("name").notNull().unique(),
  ...timestampAndId,
});

export const labels = pgTable("labels", {
  name: text("name").notNull().unique(),
  ...timestampAndId,
});

export const tasksToLabels = pgTable(
  "tasks_to_labels",
  {
    taskId: integer("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    labelId: integer("label_id")
      .notNull()
      .references(() => labels.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.taskId, t.labelId] })],
);

export const relations = defineRelations(
  { users, tasks, labels, statuses, tasksToLabels },
  (r) => ({
    tasks: {
      creator: r.one.users({
        from: r.tasks.creatorId,
        to: r.users.id,
        alias: "task_creator",
      }),
      executor: r.one.users({
        from: r.tasks.executorId,
        to: r.users.id,
        alias: "task_executor",
      }),
      labels: r.many.labels({
        from: r.tasks.id.through(r.tasksToLabels.taskId),
        to: r.labels.id.through(r.tasksToLabels.labelId),
      }),
      status: r.one.statuses({
        from: r.tasks.statusId,
        to: r.statuses.id,
      }),
    },
    users: {
      createdTasks: r.many.tasks({
        from: r.users.id,
        to: r.tasks.creatorId,
        alias: "task_creator",
      }),
      executedTasks: r.many.tasks({
        from: r.users.id,
        to: r.tasks.executorId,
        alias: "task_executor",
      }),
    },
    statuses: {
      tasks: r.many.tasks({
        from: r.statuses.id,
        to: r.tasks.statusId,
      }),
    },
    labels: {
      tasks: r.many.tasks({
        from: r.labels.id.through(r.tasksToLabels.labelId),
        to: r.tasks.id.through(r.tasksToLabels.taskId),
      }),
    },
  }),
);
