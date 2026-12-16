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
          success: "Вы вошли в систему",
          error: "Неверный email или пароль",
        },
        delete: {
          success: "Вы вышли из системы",
        },
      },
      users: {
        create: {
          error: "Не удалось зарегистрировать пользователя",
          success: "Пользователь успешно зарегистрирован",
        },
        edit: {
          authError: "Нельзя редактировать другого пользователя",
          error: "Не удалось отредактировать пользователя",
          success: "Пользователь успешно отредактирован",
        },
        delete: {
          error: "Не удалось удалить пользователя",
          authError: "Нельзя удалить другого пользователя",
          relatedTasksError:
            "Нельзя удалить пользователя, пока он связан с существующими задачами",
          success: "Пользователь успешно удалён",
        },
      },
      tasks: {
        create: {
          error: "Не удалось создать задачу",
          success: "Задача успешно создана",
        },
        delete: {
          creatorError:
            "Нельзя удалить задачу, если авторизованный пользователь не является её создателем",
          success: "Задача успешно удалена",
        },
        edit: {
          error: "Не удалось отредактировать задачу",
          success: "Задача успешно отредактирована",
          authError: "Нельзя редактировать чужую задачу",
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
          error: "Не удалось отредактировать метку",
          success: "Метка успешно отредактирована",
        },
      },
      statuses: {
        create: {
          error: "Не удалось создать статус",
          success: "Статус успешно создан",
        },
        delete: {
          error: "Нельзя удалить статус, пока он связан с задачей",
          success: "Статус успешно удалён",
        },
        edit: {
          error: "Не удалось отредактировать статус",
          success: "Статус успешно отредактирован",
        },
      },
      authError: "Доступ запрещён! Пожалуйста, войдите",
    },
    layouts: {
      application: {
        users: "Пользователи",
        statuses: "Статусы",
        labels: "Метки",
        tasks: "Задачи",
        signIn: "Вход",
        signUp: "Регистрация",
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
          submit: "Зарегистрировать",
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
        name: "Название",
        actions: "Действия",
        new: {
          newStatus: "Создать статус",
          header: "Создание статуса",
          submit: "Сохранить",
          name: "Название",
        },
        edit: {
          name: "Название",
          header: "Редактирование статуса",
          submit: "Сохранить",
        },
      },
      tasks: {
        header: "Задачи",
        id: "ID",
        createdAt: "Дата создания",
        name: "Название",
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
          name: "Название",
          description: "Описание",
          executor: "Исполнитель",
          creator: "Создатель",
          status: "Статус",
          labels: "Метки",
          submit: "Сохранить",
        },
        edit: {
          name: "Название",
          header: "Редактирование задачи",
          submit: "Сохранить",
        },
      },
      labels: {
        header: "Метки",
        id: "ID",
        createdAt: "Дата создания",
        name: "Название",
        actions: "Действия",
        new: {
          newLabel: "Создать метку",
          header: "Создание метки",
          name: "Название",
          submit: "Сохранить",
        },
        edit: {
          name: "Название",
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
      edit: "Редактировать",
    },
  },
};
