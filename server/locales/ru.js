// @ts-check

export default {
  translation: {
    appName: "Менеджер задач",
    validation: {
      required: "Не должно быть пустым",
      users: {
        emailTaken: "Этот email уже зарегистрирован",
        passwordLength: "Должно быть не менее 3 символов",
        nameLength: "Должно быть не менее 1 символа",
      },
      labels: {
        nameLength: "Должно быть не менее 1 символа",
      },
      statuses: {
        nameLength: "Должно быть не менее 1 символа",
      },
      tasks: {
        nameLength: "Должно быть не менее 1 символа",
      },
    },
    flash: {
      session: {
        create: {
          success: "Вы залогинены",
          error: "Неправильный емейл или пароль",
        },
        delete: {
          success: "Вы вышли из системы",
        },
      },
      users: {
        create: {
          error: "Не удалось зарегистрировать",
          success: "Пользователь успешно зарегистрирован",
        },
        edit: {
          authError:
            "Вы не можете редактировать или удалять другого пользователя",
          error: "Не удалось изменить пользователя",
          success: "Пользователь успешно отредактирован",
        },
        delete: {
          error: "Не удалось удалить пользователя",
          authError:
            "Вы не можете редактировать или удалять другого пользователя",
          relatedTasksError:
            "Не удалось удалить пользователя: он используется в задачах",
          success: "Пользователь успешно удалён",
        },
      },
      tasks: {
        create: {
          error: "Не удалось создать задачу",
          success: "Задача успешно создана",
        },
        delete: {
          creatorError: "Задачу может удалить только её автор",
          success: "Задача успешно удалена",
        },
        edit: {
          error: "Не удалось изменить задачу",
          success: "Задача успешноизменена",
          authError: "Задачу может изменить только её автор",
        },
      },
      labels: {
        create: {
          error: "Не удалось создать метку",
          success: "Метка успешно создана",
        },
        delete: {
          error: "Нельзя удалить метку, пока она связана с задачей",
          success: "Метка успешно удалена",
        },
        edit: {
          error: "Не удалось изменить метку",
          success: "Метка успешно изменена",
        },
      },
      statuses: {
        create: {
          error: "Не удалось создать статус",
          success: "Статус успешно создан",
        },
        delete: {
          error: "Не удалось удалить статус: он используется в задачах",
          success: "Статус успешно удалён",
        },
        edit: {
          error: "Не удалось изменить статус",
          success: "Статус успешно изменён",
        },
      },
      authError: "Доступ запрещён! Пожалуйста, авторизируйтесь.",
    },
    layouts: {
      application: {
        users: "Пользователи",
        statuses: "Статусы",
        labels: "Метки",
        tasks: "Задачи",
        signIn: "Вход",
        signUp: "Сохранить",
        signOut: "Выход",
      },
    },
    views: {
      session: {
        new: {
          signIn: "Вход",
          submit: "Войти",
        },
      },
      users: {
        header: "Пользователи",
        id: "ID",
        email: "Email",
        fullName: "Полное имя",
        firstName: "Имя",
        lastName: "Фамилия",
        createdAt: "Дата создания",
        password: "Пароль",
        new: {
          submit: "Сохранить",
          signUp: "Регистрация",
        },
        edit: {
          name: "Заголовок",
          header: "Редактирование пользователя",
          submit: "Сохранить",
        },
        actions: "Действия",
      },
      statuses: {
        header: "Статусы",
        id: "ID",
        createdAt: "Дата создания",
        name: "Наименование",
        actions: "Действия",
        new: {
          newStatus: "Создать статус",
          header: "Создание статуса",
          submit: "Сохранить",
          name: "Наименование",
        },
        edit: {
          name: "Наименование",
          header: "Редактирование статуса",
          submit: "Сохранить",
        },
      },
      tasks: {
        header: "Задачи",
        id: "ID",
        createdAt: "Дата создания",
        name: "Наименование",
        decription: "Описание",
        executor: "Исполнитель",
        creator: "Создатель",
        status: "Статус",
        actions: "Действия",
        search: {
          status: "Статус",
          creator: "Создатель",
          label: "Метка",
          search: "Поиск",
          myTasks: "Показать только мои задачи",
          show: "Показать",
        },
        new: {
          newTask: "Создать задачу",
          header: "Создание задачи",
          name: "Наименование",
          description: "Описание",
          executor: "Исполнитель",
          creator: "Создатель",
          status: "Статус",
          labels: "Метки",
          submit: "Сохранить",
        },
        edit: {
          name: "Наименование",
          header: "Редактирование задачи",
          submit: "Сохранить",
        },
      },
      labels: {
        header: "Метки",
        id: "ID",
        createdAt: "Дата создания",
        name: "Наименование",
        actions: "Действия",
        new: {
          newLabel: "Создать метку",
          header: "Создание метки",
          name: "Наименование",
          submit: "Сохранить",
        },
        edit: {
          name: "Наименование",
          header: "Редактирование метки",
          submit: "Сохранить",
        },
      },
      welcome: {
        index: {
          hello: "Привет от Hexlet!",
          description: "Онлайн-школа программирования",
          more: "Узнать больше",
        },
      },
    },
    actions: {
      delete: "Удалить",
      edit: "Изменить",
    },
  },
};
