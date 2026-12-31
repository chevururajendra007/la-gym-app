export type Recipe = {
  id: string;
  nameEn: string;
  diet: "veg" | "egg" | "nonveg";
  minutes: number;
  costInr: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  steps: string[];
};

export const RECIPES: Recipe[] = [
  {
    id: "egg-bhurji",
    nameEn: "Egg bhurji",
    diet: "egg",
    minutes: 12,
    costInr: 35,
    calories: 280,
    protein: 20,
    carbs: 6,
    fat: 18,
    ingredients: ["2 eggs", "1 tsp oil", "1 small onion", "1 green chilli", "salt", "pinch of turmeric"],
    steps: ["Chop onion and chilli.", "Cook them in oil for 3 minutes.", "Beat eggs with salt and turmeric, pour in, and stir until just set."],
  },
  {
    id: "chicken-millet",
    nameEn: "Home chicken millet bowl",
    diet: "nonveg",
    minutes: 35,
    costInr: 90,
    calories: 520,
    protein: 42,
    carbs: 48,
    fat: 14,
    ingredients: ["150 g chicken breast", "60 g dry foxtail millet", "1 cup water", "1 tsp oil", "salt", "pepper", "lemon"],
    steps: ["Rinse millet and simmer in water for 15 minutes.", "Grill or pan-cook chicken with salt and pepper until cooked through.", "Slice chicken over millet and finish with lemon."],
  },
  {
    id: "dal-rice",
    nameEn: "Dal with rice",
    diet: "veg",
    minutes: 30,
    costInr: 30,
    calories: 460,
    protein: 18,
    carbs: 78,
    fat: 6,
    ingredients: ["60 g toor dal", "80 g rice", "1 tomato", "1/2 tsp oil", "1/4 tsp turmeric", "salt", "cumin"],
    steps: ["Cook rice.", "Pressure-cook dal with turmeric and tomato.", "Temper cumin in oil, mix into dal, and serve with rice."],
  },
  {
    id: "paneer-pepper",
    nameEn: "Paneer pepper fry",
    diet: "veg",
    minutes: 20,
    costInr: 70,
    calories: 340,
    protein: 22,
    carbs: 10,
    fat: 22,
    ingredients: ["120 g paneer", "1/2 capsicum", "1 tsp oil", "1/2 tsp pepper", "salt", "curry leaves"],
    steps: ["Cube paneer and capsicum.", "Toss in oil with salt, pepper and curry leaves for 8 minutes."],
  },
  {
    id: "sprouts",
    nameEn: "Moong sprout salad",
    diet: "veg",
    minutes: 10,
    costInr: 20,
    calories: 180,
    protein: 12,
    carbs: 24,
    fat: 3,
    ingredients: ["1 cup sprouted moong", "1/2 onion", "1 tomato", "lemon", "salt", "coriander"],
    steps: ["Steam sprouts for 4 minutes.", "Mix with onion, tomato, lemon, salt and coriander."],
  },
  {
    id: "fish-grill",
    nameEn: "Pepper fish",
    diet: "nonveg",
    minutes: 20,
    costInr: 110,
    calories: 260,
    protein: 34,
    carbs: 2,
    fat: 12,
    ingredients: ["150 g fish", "1 tsp oil", "1 tsp pepper", "salt", "lemon", "curry leaves"],
    steps: ["Coat fish with salt, pepper and a little oil.", "Grill or pan-cook 4 minutes a side until it flakes.", "Finish with lemon and curry leaves."],
  },
];
