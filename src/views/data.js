import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Build-time data for the EJS templates comes from the same api/db.json that json-server serves.
const db = JSON.parse(readFileSync(resolve(process.cwd(), 'api/db.json'), 'utf8'));
const all = db.t10_recipes;

const ingredientText = (item) => [item.qty, item.unit, item.name]
  .filter((part) => part !== null && part !== undefined && part !== '')
  .join(' ');

export const site = {
  name: 'Recipe Finder',
  year: 2026,
  nav: [
    { id: 'home', href: './index.html', label: 'Home', i18n: 'nav.home' },
    { id: 'recipes', href: './recipes.html', label: 'Recipes', i18n: 'nav.recipes' },
    { id: 'favorites', href: './favorites.html', label: 'Favorites', i18n: 'nav.favorites' },
  ],
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/', icon: 'camera' },
    { label: 'Pinterest', href: 'https://www.pinterest.com/', icon: 'pin' },
    { label: 'YouTube', href: 'https://www.youtube.com/', icon: 'play' },
  ],
};

export const categories = [
  { id: 'breakfast', label: 'Breakfast', image: 'category-breakfast' },
  { id: 'lunch', label: 'Lunch', image: 'category-lunch' },
  { id: 'dinner', label: 'Dinner', image: 'category-dinner' },
  { id: 'desserts', label: 'Desserts', image: 'category-desserts' },
];

export const recipes = all;

const first = all.find((recipe) => recipe.id === 1) || all[0];

export const recipeDetails = {
  ...first,
  ingredients: first.ingredients.map(ingredientText),
};

export const favoriteIds = all.filter((recipe) => recipe.favorite).map((recipe) => recipe.id);
export const recentIds = [...all].sort((a, b) => b.popularity - a.popularity).slice(0, 3).map((recipe) => recipe.id);
export const featuredId = first.id;
export const kitchenIngredients = ['Tomatoes', 'Pasta', 'Cheese'];
