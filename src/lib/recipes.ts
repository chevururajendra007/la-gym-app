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
  { id: "egg-boil", nameEn: "Boiled eggs", diet: "egg", minutes: 12, costInr: 20, calories: 155, protein: 13, carbs: 1, fat: 11, ingredients: ["2 eggs", "water", "salt", "pepper"], steps: ["Boil eggs for 9 minutes.", "Cool, peel, and season."] },
  { id: "omelette", nameEn: "Masala omelette", diet: "egg", minutes: 10, costInr: 30, calories: 240, protein: 16, carbs: 5, fat: 16, ingredients: ["2 eggs", "1 tsp oil", "onion", "green chilli", "coriander", "salt"], steps: ["Beat eggs with chopped onion, chilli, salt.", "Cook in oil until set."] },
  { id: "chicken-curry", nameEn: "Light chicken curry", diet: "nonveg", minutes: 35, costInr: 100, calories: 380, protein: 38, carbs: 12, fat: 16, ingredients: ["150 g chicken", "1 onion", "1 tomato", "1 tsp oil", "ginger garlic", "chilli", "salt"], steps: ["Cook onion, ginger and tomato.", "Add chicken and spices.", "Simmer until the chicken is cooked."] },
  { id: "chicken-millet-upma", nameEn: "Chicken millet upma", diet: "nonveg", minutes: 30, costInr: 85, calories: 490, protein: 36, carbs: 50, fat: 12, ingredients: ["100 g chicken", "60 g millet rava", "1 cup water", "onion", "1 tsp oil", "salt"], steps: ["Cook onion in oil.", "Add chicken and cook through.", "Add millet and water, cover until soft."] },
  { id: "fish-pulusu", nameEn: "Light fish pulusu", diet: "nonveg", minutes: 30, costInr: 120, calories: 300, protein: 32, carbs: 10, fat: 12, ingredients: ["150 g fish", "tamarind", "1 tomato", "1 tsp oil", "chilli", "salt"], steps: ["Make a thin tamarind and tomato gravy.", "Add fish and simmer 8 minutes."] },
  { id: "paneer-bhurji", nameEn: "Paneer bhurji", diet: "veg", minutes: 15, costInr: 65, calories: 320, protein: 20, carbs: 8, fat: 22, ingredients: ["120 g paneer", "onion", "tomato", "1 tsp oil", "turmeric", "salt"], steps: ["Crumble paneer.", "Cook onion and tomato.", "Add paneer and spices for 4 minutes."] },
  { id: "dal-palak", nameEn: "Palak dal", diet: "veg", minutes: 30, costInr: 35, calories: 280, protein: 16, carbs: 36, fat: 6, ingredients: ["60 g moong dal", "1 cup palak", "1 tsp oil", "cumin", "salt", "turmeric"], steps: ["Cook dal with turmeric.", "Add chopped palak.", "Temper cumin in oil."] },
  { id: "sprout-sundal", nameEn: "Sprout sundal", diet: "veg", minutes: 15, costInr: 25, calories: 210, protein: 13, carbs: 28, fat: 4, ingredients: ["1 cup sprouts", "1 tsp oil", "mustard", "curry leaves", "salt", "lemon"], steps: ["Steam sprouts.", "Temper mustard and curry leaves.", "Mix and finish with lemon."] },
  { id: "millet-pongal", nameEn: "Millet pongal", diet: "veg", minutes: 30, costInr: 30, calories: 340, protein: 10, carbs: 58, fat: 7, ingredients: ["50 g millet", "20 g moong dal", "1 tsp ghee", "pepper", "cumin", "salt"], steps: ["Cook millet and dal until soft.", "Season with pepper, cumin and ghee."] },
  { id: "ragi-java", nameEn: "Ragi java", diet: "veg", minutes: 12, costInr: 15, calories: 160, protein: 4, carbs: 32, fat: 1, ingredients: ["30 g ragi flour", "2 cups water", "salt or a little jaggery"], steps: ["Mix ragi in cold water.", "Cook until thick, stirring.", "Season lightly."] },
  { id: "veg-millet-bowl", nameEn: "Vegetable millet bowl", diet: "veg", minutes: 25, costInr: 40, calories: 380, protein: 12, carbs: 64, fat: 6, ingredients: ["60 g millet", "1 cup vegetables", "1 tsp oil", "salt", "lemon"], steps: ["Cook millet.", "Saute vegetables.", "Serve together with lemon."] },
  { id: "chana-salad", nameEn: "Chickpea salad", diet: "veg", minutes: 15, costInr: 30, calories: 290, protein: 14, carbs: 40, fat: 6, ingredients: ["1 cup boiled chickpeas", "onion", "tomato", "lemon", "salt", "coriander"], steps: ["Mix chickpeas with onion and tomato.", "Add lemon, salt and coriander."] },
  { id: "egg-millet", nameEn: "Egg millet bowl", diet: "egg", minutes: 25, costInr: 45, calories: 430, protein: 24, carbs: 48, fat: 14, ingredients: ["60 g millet", "2 eggs", "vegetables", "salt", "pepper"], steps: ["Cook millet.", "Boil or scramble eggs.", "Serve with vegetables."] },
  { id: "curd-rice", nameEn: "Curd rice", diet: "veg", minutes: 20, costInr: 25, calories: 320, protein: 10, carbs: 52, fat: 6, ingredients: ["100 g cooked rice", "150 g curd", "salt", "curry leaves"], steps: ["Mix rice and curd.", "Season with salt and curry leaves."] },
];
