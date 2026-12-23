import _ from 'lodash';
import i18next from 'i18next';
import {
  tasks as tasksTable,
  users as usersTable,
  labels as labelsTable,
  statuses as statusesTable,
  tasksToLabels,
} from '../db/schema.js';
import { create, validate, findById as findTaskById, remove, edit, search } from '../lib/tasks.js';
import { findById as findUserById } from '../lib/users.js';
import { findById as findStatusById } from '../lib/statuses.js';
import { auth } from '../lib/auth.js';
import { eq } from 'drizzle-orm';

export default (app) => {
  app
    .get('/tasks', { name: 'tasks', preHandler: auth(app) }, async (req, reply) => {
      const [foundTasks, allUsers, allStatuses, allLabels] = await Promise.all([
        search(app.db, req.query, req.user.id),
        app.db
          .select({
            id: usersTable.id,
            firstName: usersTable.firstName,
            lastName: usersTable.lastName,
          })
          .from(usersTable),
        app.db.select({ id: statusesTable.id, name: statusesTable.name }).from(statusesTable),
        app.db.select({ id: labelsTable.id, name: labelsTable.name }).from(labelsTable),
      ]);

      const { status, label, executor, showOnlyMine } = req.query;

      reply.render('tasks/index', {
        tasks: foundTasks,
        users: allUsers,
        statuses: allStatuses,
        labels: allLabels,
        searchParams: { label, status, executor, showOnlyMine },
      });

      return reply;
    })
    .get('/tasks/new', { name: 'newTask', preHandler: auth(app) }, async (_req, reply) => {
      const [statuses, users, labels] = await Promise.all([
        app.db.select().from(statusesTable),
        app.db.select().from(usersTable),
        app.db.select().from(labelsTable),
      ]);
      reply.render('tasks/new', {
        labels: labels,
        users: users,
        statuses: statuses,
      });
      return reply;
    })
    .get('/tasks/:id', { preHandler: auth(app) }, async (req, reply) => {
      const id = Number(req.params.id);
      const task = await findTaskById(app.db, id);
      const { creatorId, executorId, statusId, name, description, createdAt } = task;
      const creator = await findUserById(app.db, creatorId);
      const executor = await findUserById(app.db, executorId);
      const status = await findStatusById(app.db, statusId);
      const labels = await app.db
        .select()
        .from(labelsTable)
        .innerJoin(tasksToLabels, eq(labelsTable.id, tasksToLabels.labelId))
        .where(eq(tasksToLabels.taskId, id));
      reply.render('tasks/show', {
        labels: labels.map((label) => label.labels),
        creator,
        executor,
        status,
        description,
        createdAt,
        name,
        id,
      });
      return reply;
    })
    .get('/tasks/:id/edit', { name: 'editTask', preHandler: auth(app) }, async (req, reply) => {
      const id = Number(req.params.id);
      const task = await findTaskById(app.db, id);
      const { creatorId, executorId, statusId, name, description, createdAt } = task;
      const currentUser = req.user.id;

      if (currentUser !== creatorId) {
        req.flash('error', i18next.t('flash.tasks.edit.authError'));
        reply.redirect(app.reverse('tasks'));
        return reply;
      }

      const labels = await app.db
        .select()
        .from(labelsTable)
        .innerJoin(tasksToLabels, eq(labelsTable.id, tasksToLabels.labelId))
        .where(eq(tasksToLabels.taskId, id));

      const [allStatuses, allUsers, allLabels] = await Promise.all([
        app.db.select().from(statusesTable),
        app.db.select().from(usersTable),
        app.db.select().from(labelsTable),
      ]);
      reply.render('tasks/edit', {
        labels: labels.map((label) => label.labels),
        allLabels: allLabels,
        creatorId,
        executorId,
        statusId,
        description,
        createdAt,
        name,
        allUsers,
        allStatuses,
      });
      return reply;
    })
    .post('/tasks', { preHandler: auth(app) }, async (req, reply) => {
      const data = { ...req.body.data, creator: req.user.id };

      const errors = validate(data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.tasks.create.error'));
        const [statuses, users, labels] = await Promise.all([
          app.db.select().from(statusesTable),
          app.db.select().from(usersTable),
          app.db.select().from(labelsTable),
        ]);
        reply.render('tasks/new', {
          task: data,
          errors,
          statuses,
          users,
          labels,
        });
        return reply;
      }

      await create(app.db, data);
      req.flash('success', i18next.t('flash.tasks.create.success'));
      reply.redirect(app.reverse('tasks'));
      return reply;
    })
    .patch('/tasks/:id/edit', { preHandler: auth(app) }, async (req, reply) => {
      const data = req.body.data;
      const errors = validate(data);
      const id = Number(req.params.id);

      const [creator] = await app.db
        .select({ id: tasksTable.creatorId })
        .from(tasksTable)
        .where(eq(tasksTable.id, id));

      if (creator.id !== req.user.id || creator === undefined) {
        req.flash('error', i18next.t('flash.tasks.edit.creatorError'));
        reply.redirect(app.reverse('tasks'));
        return reply;
      }

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.tasks.edit.error'));
        reply.render('tasks/edit', {
          task: data,
          errors,
        });

        return reply;
      }

      await edit(app.db, data, id);
      req.flash('info', i18next.t('flash.tasks.edit.success'));
      reply.redirect(app.reverse('tasks'));
      return reply;
    })
    .delete(
      '/tasks/:id/delete',
      { preHandler: auth(app), name: 'deleteTask' },
      async (req, reply) => {
        const id = Number(req.params.id);
        const [creator] = await app.db
          .select({ id: tasksTable.creatorId })
          .from(tasksTable)
          .where(eq(tasksTable.id, id));

        if (creator.id !== req.user.id || creator === undefined) {
          req.flash('error', i18next.t('flash.tasks.delete.creatorError'));
          reply.redirect(app.reverse('tasks'));
          return reply;
        }

        await remove(app.db, id);
        req.flash('success', i18next.t('flash.tasks.delete.success'));
        reply.redirect(app.reverse('tasks'));

        return reply;
      },
    );
};
