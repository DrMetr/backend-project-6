import _ from 'lodash';
import i18next from 'i18next';
import { users, tasks } from '../db/schema.js';
import { create, validate, remove, edit, findById } from '../lib/users.js';
import { auth } from '../lib/auth.js';
import { eq, or } from 'drizzle-orm';

export default (app) => {
  app
    .get('/users', { name: 'users' }, async (_req, reply) => {
      const allUsers = await app.db.select().from(users);
      reply.render('users/index', { users: allUsers });
      return reply;
    })
    .get('/users/new', { name: 'newUser' }, (_req, reply) => {
      reply.render('users/new', { user: {} });
    })
    .get('/users/:id/edit', { name: 'editUser', preHandler: auth(app) }, async (req, reply) => {
      const id = Number(req.params.id);
      const user = await findById(app.db, id);
      const currentUser = req.user.id;

      if (currentUser !== id) {
        req.flash('error', i18next.t('flash.users.edit.authError'));
        reply.redirect(app.reverse('users'));
        return reply;
      }

      reply.render('users/edit', { user });
      return reply;
    })
    .post('/users', async (req, reply) => {
      const data = req.body.data;
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.users.create.error'));
        reply.render('users/new', { user: data, errors });

        return reply;
      }

      await create(app.db, data);
      req.flash('info', i18next.t('flash.users.create.success'));
      reply.redirect(app.reverse('root')); //OVER HERE
      return reply;
    })
    .patch('/users/:id/edit', { preHandler: auth(app) }, async (req, reply) => {
      const data = req.body.data;
      const errors = await validate(app.db, data, true);
      const id = Number(req.params.id);

      if (id !== req.user.id) {
        req.flash('error', i18next.t('flash.users.edit.authError'));
        reply.redirect(app.reverse('users'));
        return reply;
      }

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.users.edit.error'));
        reply.render('users/edit', {
          user: data,
          errors,
        });
        return reply;
      }

      await edit(app.db, data, id);
      req.flash('info', i18next.t('flash.users.edit.success'));
      reply.redirect(app.reverse('users'));
      return reply;
    })
    .delete(
      '/users/:id/delete',
      { name: 'deleteUser', preHandler: auth(app) },
      async (req, reply) => {
        const id = Number(req.params.id);

        if (id !== req.user.id) {
          req.flash('error', i18next.t('flash.users.delete.authError'));
          reply.redirect(app.reverse('users'));
          return reply;
        }

        const connectedTasks = await app.db
          .select()
          .from(tasks)
          .where(or(eq(tasks.creatorId, id), eq(tasks.executorId, id)));
        if (connectedTasks.length > 0) {
          req.flash('error', i18next.t('flash.users.delete.relatedTasksError'));
          reply.redirect(app.reverse('users'));
          return reply;
        }
        req.logOut();
        req.flash('info', i18next.t('flash.session.delete.success'));
        await remove(app.db, id);
        req.flash('success', i18next.t('flash.users.delete.success'));
        reply.redirect(app.reverse('users'));

        return reply;
      },
    );
};
