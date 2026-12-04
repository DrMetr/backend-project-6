import _ from "lodash";
import { eq } from "drizzle-orm";
import i18next from "i18next";
import { statuses, tasks } from "../db/schema.js";
import { create, validate, remove, findById, edit } from "../lib/statuses.js";
import { auth } from "../lib/auth.js";

export default (app) => {
  app
    .get(
      "/statuses",
      { name: "statuses", preHandler: auth(app) },
      async (_req, reply) => {
        const allStatuses = await app.db.select().from(statuses);
        reply.render("statuses/index", { statuses: allStatuses });
        return reply;
      },
    )
    .get(
      "/statuses/new",
      { name: "newStatus", preHandler: auth(app) },
      (_req, reply) => {
        reply.render("statuses/new", { status: {} });
      },
    )
    .get(
      "/statuses/:id/edit",
      { name: "editStatus", preHandler: auth(app) },
      async (req, reply) => {
        const status = await findById(app.db, Number(req.params.id));
        reply.render("statuses/edit", { status });
        return reply;
      },
    )
    .post("/statuses", { preHandler: auth(app) }, async (req, reply) => {
      const data = req.body.data;
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        req.flash("error", i18next.t("flash.statuses.create.error"));
        reply.render("statuses/new", { status: data, errors });

        return reply;
      }

      await create(app.db, data);
      req.flash("info", i18next.t("flash.statuses.create.success"));
      reply.redirect(app.reverse("statuses"));
      return reply;
    })
    .patch(
      "/statuses/:id/edit",
      { preHandler: auth(app) },
      async (req, reply) => {
        const data = req.body.data;
        const errors = await validate(app.db, data);
        const id = Number(req.params.id);

        if (!_.isEmpty(errors)) {
          req.flash("error", i18next.t("flash.statuses.edit.error"));
          reply.render("statuses/edit", {
            status: data,
            errors,
          });

          return reply;
        }

        await edit(app.db, data, id);
        req.flash("info", i18next.t("flash.statuses.edit.success"));
        reply.redirect(app.reverse("statuses"));
        return reply;
      },
    )
    .delete(
      "/statuses/:id/delete",
      { name: "deleteStatus", preHandler: auth(app) },
      async (req, reply) => {
        const id = Number(req.params.id);
        const connectedTasks = await app.db
          .select({ statusId: tasks.statusId })
          .from(tasks)
          .where(eq(tasks.statusId, id));
        console.log("CONNECTED TASKS: ", connectedTasks);

        if (connectedTasks.length > 0) {
          req.flash("error", i18next.t("flash.statuses.delete.error"));
          reply.redirect(app.reverse("statuses"));
          return reply;
        }

        const status = await findById(app.db, id);

        if (!status) {
          return reply.code(404).send();
        }

        await remove(app.db, id);
        req.flash("success", i18next.t("flash.statuses.delete.success"));
        reply.redirect(app.reverse("statuses"));

        return reply;
      },
    );
};
