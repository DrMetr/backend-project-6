import _ from "lodash";
import i18next from "i18next";
import { labels, tasksToLabels } from "../db/schema.js";
import { create, validate, remove, findById, edit } from "../lib/labels.js";
import { auth } from "../lib/auth.js";
import { eq } from "drizzle-orm";

export default (app) => {
  app
    .get(
      "/labels",
      { name: "labels", preHandler: auth(app) },
      async (_req, reply) => {
        const allLabels = await app.db.select().from(labels);
        reply.render("labels/index", { labels: allLabels });
        return reply;
      },
    )
    .get(
      "/labels/new",
      { name: "newLabel", preHandler: auth(app) },
      (_req, reply) => {
        reply.render("labels/new", { label: {} });
      },
    )
    .get(
      "/labels/:id/edit",
      { name: "editLabel", preHandler: auth(app) },
      async (req, reply) => {
        const label = await findById(app.db, Number(req.params.id));
        reply.render("labels/edit", { label });
        return reply;
      },
    )
    .post("/labels", { preHandler: auth(app) }, async (req, reply) => {
      const data = req.body.data;
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        req.flash("error", i18next.t("flash.labels.create.error"));
        reply.render("labels/new", { label: data, errors });

        return reply;
      }

      await create(app.db, data);
      req.flash("info", i18next.t("flash.labels.create.success"));
      reply.redirect(app.reverse("labels"));
      return reply;
    })
    .patch(
      "/labels/:id/edit",
      { preHandler: auth(app) },
      async (req, reply) => {
        const data = req.body.data;
        const errors = await validate(app.db, data);
        const id = Number(req.params.id);

        if (!_.isEmpty(errors)) {
          req.flash("error", i18next.t("flash.labels.edit.error"));
          reply.render("labels/edit", {
            label: data,
            errors,
          });

          return reply;
        }

        await edit(app.db, data, id);
        req.flash("info", i18next.t("flash.labels.edit.success"));
        reply.redirect(app.reverse("labels"));
        return reply;
      },
    )
    .delete(
      "/labels/:id/delete",
      { name: "deleteLabel", preHandler: auth(app) },
      async (req, reply) => {
        const id = Number(req.params.id);
        const connectedTasks = await app.db
          .select({ taskId: tasksToLabels.taskId })
          .from(tasksToLabels)
          .where(eq(tasksToLabels.labelId, id));

        if (connectedTasks.length > 0) {
          req.flash("error", i18next.t("flash.labels.delete.error"));
          reply.redirect(app.reverse("labels"));
          return reply;
        }

        const label = await findById(app.db, id);

        if (!label) {
          return reply.code(404).send();
        }

        await remove(app.db, id);
        req.flash("success", i18next.t("flash.labels.delete.success"));
        reply.redirect(app.reverse("labels"));

        return reply;
      },
    );
};
