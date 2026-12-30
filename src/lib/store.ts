export const initialCategories = [
  { name: "Еда и продукты", type: "expense" },
  { name: "Кафе и сладости", type: "expense" },
  { name: "Транспорт", type: "expense" },
  { name: "Здоровье и аптека", type: "expense" },
  { name: "Одежда и обувь", type: "expense" },
  { name: "Красота и уход", type: "expense" },
  { name: "Дом и быт", type: "expense" },
  { name: "Коммунальные услуги", type: "expense" },
  { name: "Подписки и сервисы", type: "expense" },
  { name: "Развлечения и отдых", type: "expense" },
  { name: "Подарки", type: "expense" },
  { name: "Образование", type: "expense" },
  { name: "Прочие расходы", type: "expense" },
  { name: "Зарплата", type: "income" },
  { name: "Подработка", type: "income" },
  { name: "Подарки и переводы", type: "income" },
  { name: "Кэшбэк и бонусы", type: "income" },
  { name: "Прочие доходы", type: "income" }
];

export const getStored = (key: string, init: any) => {
  if (typeof window === "undefined") return init;
  try {
    const val = localStorage.getItem(key);
    if (!val) {
      if (key === "categories") {
        localStorage.setItem(key, JSON.stringify(initialCategories));
        return initialCategories;
      }
      return init;
    }
    return JSON.parse(val);
  } catch (e) {
    console.error(`Error reading ${key} from localStorage`, e);
    return init;
  }
};

export const setStored = (key: string, val: any) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(val));
  }
};