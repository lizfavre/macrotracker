export interface SeedFood {
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// A small starter food database. Macros are per the listed serving.
export const SEED_FOODS: SeedFood[] = [
  { name: "Chicken breast (cooked)", serving: "100 g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: "White rice (cooked)", serving: "1 cup", calories: 205, protein: 4.3, carbs: 45, fat: 0.4 },
  { name: "Brown rice (cooked)", serving: "1 cup", calories: 218, protein: 4.5, carbs: 46, fat: 1.6 },
  { name: "Large egg", serving: "1 egg", calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  { name: "Rolled oats (dry)", serving: "1/2 cup", calories: 150, protein: 5, carbs: 27, fat: 3 },
  { name: "Banana", serving: "1 medium", calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { name: "Apple", serving: "1 medium", calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { name: "Whole milk", serving: "1 cup", calories: 149, protein: 7.7, carbs: 12, fat: 8 },
  { name: "Greek yogurt (plain, nonfat)", serving: "170 g", calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { name: "Almonds", serving: "28 g", calories: 164, protein: 6, carbs: 6, fat: 14 },
  { name: "Peanut butter", serving: "2 tbsp", calories: 188, protein: 8, carbs: 6, fat: 16 },
  { name: "Salmon (cooked)", serving: "100 g", calories: 206, protein: 22, carbs: 0, fat: 12 },
  { name: "Broccoli (cooked)", serving: "1 cup", calories: 55, protein: 3.7, carbs: 11, fat: 0.6 },
  { name: "Sweet potato (baked)", serving: "1 medium", calories: 112, protein: 2, carbs: 26, fat: 0.1 },
  { name: "Avocado", serving: "1/2 fruit", calories: 120, protein: 1.5, carbs: 6, fat: 11 },
  { name: "Whole wheat bread", serving: "1 slice", calories: 80, protein: 4, carbs: 14, fat: 1.1 },
  { name: "Cheddar cheese", serving: "28 g", calories: 113, protein: 7, carbs: 0.4, fat: 9 },
  { name: "Ground beef (90/10, cooked)", serving: "100 g", calories: 217, protein: 26, carbs: 0, fat: 12 },
  { name: "Black beans (cooked)", serving: "1 cup", calories: 227, protein: 15, carbs: 41, fat: 0.9 },
  { name: "Olive oil", serving: "1 tbsp", calories: 119, protein: 0, carbs: 0, fat: 14 },
];
