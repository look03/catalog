export default {
  toast: {
    productAdded: 'Товар добавлен',
    productUpdated: 'Товар обновлён',
    productDeleted: 'Товар удален',
    productsDeleted: 'Товары удалены',
    sectionAdded: 'Раздел добавлен',
    sectionUpdated: 'Раздел обновлён',
    sectionDeleted: 'Раздел удалён',
    sectionsDeleted: 'Разделы удалены',
    contentImported: 'Контент загружен'
  },
  auth: {
    login: 'Войти',
    signIn: 'Вход',
    register: 'Регистрация'
  },
  delete: {
    product: 'Удалить товар',
    section: 'Удалить раздел',
    products: 'Удалить выбранные товары',
    sections: 'Удалить выбранные разделы'
  },
  modal: {
    cancel: 'Отменить',
    delete: 'Удалить',
    close: 'Закрыть'
  },
  importCsv: {
    title: 'Загрузить контент',
    upload: 'Загрузить',
    cancel: 'Отменить',
    fileRequired: 'Выберите CSV файл',
    uploading: 'Загрузка файла',
    importing: 'Импорт товаров',
    reindexing: 'Переиндексация',
    processing: 'Импорт и переиндексация',
    progress: '{percent}%'
  },
  tableActions: {
    tooltipMenu: 'Открыть меню действий',
    tooltipSectionProducts: 'Показать товары этого раздела',
    tooltipEdit: 'Редактировать',
    tooltipDelete: 'Удалить',
    selectRow: 'Выбрать запись',
    selectAll: 'Выбрать все записи на странице',
    selectedCount: 'Выбрано записей: {count}',
    bulkDelete: 'Удалить',
    deleting: 'Удаление записей'
  },
  panel: {
    title: 'Административная панель',
    addProduct: 'Добавить товар',
    addSection: 'Добавить раздел',
    reindex: 'Переиндексировать',
    reindexProgress: 'Переиндексация {percent}%',
    importCsv: 'Добавить товары из файла',
    toCatalog: 'В каталог',
    admin: 'Админка',
    sectionProducts: 'Товары'
  },
  filter: {
    name: 'Наименование',
    placeholderName: 'Поиск по названию',
    code: 'Символьный код',
    placeholderCode: 'Поиск по коду',
    id: 'Ид',
    placeholderId: 'Поиск по ид',
    clear: 'Очистить',
    search: 'Найти',
    table: 'Таблица',
    active: 'Активность',
    placeholderActive: 'Все',
    products: 'Продукты',
    sections: 'Разделы',
    activeYes: 'Активные',
    activeNo: 'Неактивные'
  },
  formSection: {
    editSection: 'Редактировать раздел',
    nameSection: 'Название раздела',
    nameSectionRequired: 'Укажите название раздела',
    nameSectionMinLength: 'Название должно содержать не менее 3 символов',
    nameSectionPlaceholder: 'Введите название',
    parentSection: 'Родительский раздел',
    parentSectionPlaceholder: 'Без родителя',
    active: 'Активность раздела',
    buttonCancel: 'Отмена',
    buttonAddSection: 'Создать раздел',
    buttonUpdateSection: 'Обновить раздел'
  },
  fileUpload: {
    imageAlt: 'Изображение {id}',
    formats: 'Форматы:',
    bytes: '{size} Б',
    kilobytes: '{size} КБ',
    megabytes: '{size} МБ'
  },
  sectionTree: {
    done: 'Готово',
    placeholder: 'Выберите раздел',
    noParent: '— Без родителя'
  },
  pagination: {
    empty: 'Ничего не найдено',
    perPage: 'На странице:',
    summary: 'Записей на странице {count} из {total}'
  },
  input: {
    clear: 'Очистить',
    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль'
  },
  formProduct: {
    editProduct: 'Редактировать товар',
    active: 'Активен',
    nameProduct: 'Название товара',
    nameProductRequired: 'Укажите название товара',
    nameProductMinLength: 'Название должно содержать не менее 3 символов',
    nameProductPlaceholder: 'Введите название',
    price: 'Цена',
    priceRequired: 'Укажите цену',
    priceNegative: 'Цена не может быть отрицательной',
    sections: 'Разделы',
    sectionsRequired: 'Выберите хотя бы один раздел',
    sectionsPlaceholder: 'Выберите разделы',
    color: 'Цвет',
    colorPlaceholder: '#FFFFFF',
    brand: 'Бренд',
    brandPlaceholder: 'Выберите бренд',
    previewText: 'Краткое описание',
    previewPlaceholder: 'Необязательно',
    images: 'Изображения',
    imagesRequired: 'Добавьте хотя бы одно изображение',
    existingImages: 'Текущие изображения',
    buttonCancel: 'Отмена',
    buttonAddProduct: 'Создать товар',
    buttonUpdateProduct: 'Обновить товар'
  }
};
