export function generateRecipe(ingredients, options = {}) {
  const names = ingredients.map((item) => item.trim());
  const has = (pattern) => names.some((name) => pattern.test(name));

  let type = 'Mixed Bowl';
  let time = 20;
  let cookingStep = 'Combine the prepared ingredients and season to taste.';

  if (has(/chicken|beef|pork|turkey/i)) {
    type = 'Skillet';
    time = 30;
    cookingStep = 'Cook the meat thoroughly, then add the remaining ingredients.';
  } else if (has(/pasta|spaghetti|noodles/i)) {
    type = 'Pasta';
    time = 25;
    cookingStep = 'Cook the pasta according to the package instructions and combine with the remaining ingredients.';
  } else if (has(/rice/i)) {
    type = 'Rice Bowl';
    time = 25;
    cookingStep = 'Cook the rice according to the package instructions and combine with the prepared ingredients.';
  } else if (has(/egg/i)) {
    type = 'Omelette';
    time = 15;
    cookingStep = 'Beat the eggs and cook with the prepared ingredients until fully set.';
  } else if (has(/banana|apple|strawberry|berries/i)) {
    type = 'Fruit Bowl';
    time = 10;
    cookingStep = 'Wash and slice the fruit, then gently combine the ingredients.';
  } else if (has(/tomato|cucumber|lettuce|avocado/i)) {
    type = 'Salad';
    time = 15;
    cookingStep = 'Wash and chop the vegetables, then toss them together.';
  }

  return {
    title: `${names.join(' & ')} ${type}`,
    description: `A homemade recipe prepared with ${names.join(', ')}.`,
    time,
    difficulty: 'Easy',
    servings: 2,
    popularity: 0,
    likes: 0,
    generated: true,
    diets: [],
    ingredients: names.map((name) => ({
      name,
      amount: /chicken|beef|pork/i.test(name)
        ? '300 g'
        : /egg/i.test(name)
          ? '2 pcs'
          : '100 g',
    })),
    steps: [
      'Prepare and measure all the ingredients.',
      'Wash fresh produce and chop as needed.',
      cookingStep,
      'Check that all ingredients are safe to eat and fully cooked where required.',
      'Serve and enjoy!',
    ],
    createdAt: new Date().toISOString(),
    requestedDiet: options.diet || null,
  };
}