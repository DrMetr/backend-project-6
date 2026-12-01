import welcome from "./welcome.js";
import users from "./users.js";
import session from "./session.js";
import labels from "./labels.js";
import tasks from "./tasks.js";
import statuses from "./statuses.js";

const controllers = [welcome, users, session, labels, tasks, statuses];

export default (app) => {
  controllers.forEach((f) => {
    f(app);
  });
};
