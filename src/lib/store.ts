export const initialCategories = [
  { name: "Еда", type: "expense" },
  { name: "Транспорт", type: "expense" },
  { name: "Жилье", type: "expense" },
  { name: "Здоровье", type: "expense" },
  { name: "Красота и услуги", type: "expense" },
  { name: "Развлечения", type: "expense" },
  { name: "Зарплата", type: "income" },
  { name: "Другое", type: "expense" }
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