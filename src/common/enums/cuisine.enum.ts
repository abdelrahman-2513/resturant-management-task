/**
 * Supported cuisine types for restaurants and user preferences.
 * Keep values lowercase, hyphen-separated for stable URLs/queries.
 */
export enum Cuisine {
  FRIED = 'fried',
  ASIAN = 'asian',
  BURGERS = 'burgers',
  PIZZA = 'pizza',
  ITALIAN = 'italian',
  MEXICAN = 'mexican',
  INDIAN = 'indian',
  CHINESE = 'chinese',
  JAPANESE = 'japanese',
  AMERICAN = 'american',
  FRENCH = 'french',
  MEDITERRANEAN = 'mediterranean',
  ARABIC = 'arabic',
  SEAFOOD = 'seafood',
  VEGAN = 'vegan',
  DESSERTS = 'desserts',
}

export const CUISINES: Cuisine[] = Object.values(Cuisine);
