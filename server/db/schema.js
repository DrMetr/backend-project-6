import {
  pgTable,
  text,
  timestamp,
  integer,
  primaryKey,
} from "drizzle-orm/pg-core";
import { defineRelations } from "drizzle-orm";

const timestamps = {
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const users = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  email: text("email").notNull().unique(),
  passwordDigest: text("password_digest").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  ...timestamps,
});

export const tasks = pgTable("tasks", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  description: text("description"),
  statusId: integer("status_id").references(() => statuses.id, {
    onDelete: "restrict",
  }),
  creatorId: integer("creator_id").references(() => users.id),
  executorId: integer("executor_id").references(() => users.id),
  ...timestamps,
});

export const statuses = pgTable("statuses", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
  ...timestamps,
});

export const labels = pgTable("labels", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
  ...timestamps,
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
