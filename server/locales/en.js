// @ts-check

export default {
  translation: {
    appName: "Task Manager",
    validation: {
      required: "Must not be empty",
      users: {
        emailTaken: "This email is already registered",
        passwordLength: "Must be at least 3 characters",
        nameLength: "Must be at least 1 character long",
      },
      labels: {
        nameLength: "Must be at least 1 character long",
      },
      statuses: {
        nameLength: "Must be at least 1 character long",
      },
      tasks: {
        nameLength: "Must be at least 1 character long",
      },
    },
    flash: {
      session: {
        create: {
          success: "You are logged in",
          error: "Wrong email or password",
        },
        delete: {
          success: "You are logged out",
        },
      },
      users: {
        create: {
          error: "Failed to register",
          success: "User registered successfully",
        },
        edit: {
          authError: "Can't edit another user",
          error: "Failed to edit a user",
          success: "User edited successfully",
        },
        delete: {
          error: "Can't delete a user",
          authError: "Can't delete another user",
          relatedTasksError:
            "Can't delete a user while the user is connected to existing tasks",
          success: "User deleted successfully",
        },
      },
      tasks: {
        create: {
          error: "Failed to create a task",
          success: "Task created successfully",
        },
        delete: {
          creatorError:
            "Can't delete a task if the user authorized is not it's creator",
          success: "Task deleted successfully",
        },
        edit: {
          error: "Failed to edit a task",
          success: "Task edited successfully",
          authError: "Can't edit another user's task",
        },
      },
      labels: {
        create: {
          error: "Failed to create a label",
          success: "Label created successfully",
        },
        delete: {
          error: "Can't delete a label while it's connected to a task",
          success: "Label deleted successfully",
        },
        edit: {
          error: "Failed to edit a label",
          success: "Label edited successfully",
        },
      },
      statuses: {
        create: {
          error: "Failed to create a status",
          success: "Status created successfully",
        },
        delete: {
          error: "Can't delete a status while it's connected to a task",
          success: "Status deleted successfully",
        },
        edit: {
          error: "Failed to edit a status",
          success: "Status edited successfully",
        },
      },
      authError: "Access denied! Please login",
    },
    layouts: {
      application: {
        users: "Users",
        statuses: "Statuses",
        labels: "Labels",
        tasks: "Tasks",
        signIn: "Login",
        signUp: "Register",
        signOut: "Logout",
      },
    },
    views: {
      session: {
        new: {
          signIn: "Login",
          submit: "Login",
        },
      },
      users: {
        header: "Users",
        id: "ID",
        email: "Email",
        fullName: "Full name",
        firstName: "First name",
        lastName: "Last name",
        createdAt: "Created at",
        password: "Password",
        new: {
          submit: "Register",
          signUp: "Register",
        },
        edit: {
          name: "Title",
          header: "Edit user",
          submit: "Submit",
        },
        actions: "Actions",
      },
      statuses: {
        header: "Statuses",
        id: "ID",
        createdAt: "Created at",
        name: "Title",
        actions: "Actions",
        new: {
          newStatus: "Create a status",
          header: "Status creation",
          submit: "Submit",
          name: "Title",
        },
        edit: {
          name: "Title",
          header: "Edit status",
          submit: "Submit",
        },
      },
      tasks: {
        header: "Tasks",
        id: "ID",
        createdAt: "Created at",
        name: "Title",
        description: "Description",
        executor: "Executor",
        creator: "Creator",
        status: "Status",
        actions: "Actions",
        search: {
          status: "Status",
          creator: "Creator",
          label: "Label",
          search: "Search",
          myTasks: "Show only my tasks",
          show: "Show",
        },
        new: {
          newTask: "Create a task",
          header: "Task creation",
          name: "Title",
          description: "Description",
          executor: "Executor",
          creator: "Creator",
          status: "Status",
          labels: "Labels",
          submit: "Submit",
        },
        edit: {
          name: "Title",
          header: "Edit task",
          submit: "Submit",
        },
      },
      labels: {
        header: "Labels",
        id: "ID",
        createdAt: "Created at",
        name: "Title",
        actions: "Actions",
        new: {
          newLabel: "Create a label",
          header: "Label creation",
          name: "Title",
          submit: "Submit",
        },
        edit: {
          name: "Title",
          header: "Edit label",
          submit: "Submit",
        },
      },
      welcome: {
        index: {
          hello: "Hello from Hexlet!",
          description: "Online programming school",
          more: "Learn more",
        },
      },
    },
    actions: {
      delete: "Delete",
      edit: "Edit",
    },
  },
};
