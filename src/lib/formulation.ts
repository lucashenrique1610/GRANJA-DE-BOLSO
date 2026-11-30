import { FormulationIngredient, IngredientRecord, PurchaseRecord } from '@/types';

export interface FormulationTotals {
  protein: number;
  energy: number;
  calcium: number;
  phosphorus: number;
  methionine: number;
  metCis: number;
  lysine: number;
  threonine: number;
  tryptophan: number;
  fiber: number;
  costPerKg: number;
  totalPercentage: number;
}

export function calculateFormulationTotals(
  ingredients: IngredientRecord[],
  formulaIngredients: FormulationIngredient[],
): FormulationTotals {
  const totals: FormulationTotals = {
    protein: 0,
    energy: 0,
    calcium: 0,
    phosphorus: 0,
    methionine: 0,
    metCis: 0,
    lysine: 0,
    threonine: 0,
    tryptophan: 0,
    fiber: 0,
    costPerKg: 0,
    totalPercentage: 0,
  };
  const ingredientById = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));

  formulaIngredients.forEach(({ ingredientId, percentage }) => {
    const ingredient = ingredientById.get(ingredientId);
    if (!ingredient) return;

    totals.protein += (ingredient.protein * percentage) / 100;
    totals.energy += (ingredient.energy * percentage) / 100;
    totals.calcium += (ingredient.calcium * percentage) / 100;
    totals.phosphorus += (ingredient.phosphorusAvailable * percentage) / 100;
    totals.methionine += (ingredient.methionine * percentage) / 100;
    totals.metCis += (ingredient.metCis * percentage) / 100;
    totals.lysine += (ingredient.lysine * percentage) / 100;
    totals.threonine += (ingredient.threonine * percentage) / 100;
    totals.tryptophan += (ingredient.tryptophan * percentage) / 100;
    totals.fiber += (ingredient.fiber * percentage) / 100;
    totals.costPerKg += (ingredient.price * percentage) / 100;
    totals.totalPercentage += percentage;
  });

  return totals;
}

export function calculatePurchasedFeedQuantityKg(purchase: Pick<PurchaseRecord, 'quantity' | 'unit' | 'feedBagWeightKg'>): number | null {
  if (!Number.isFinite(purchase.quantity) || purchase.quantity <= 0) return null;
  if (purchase.unit === 'kg') return purchase.quantity;
  if (purchase.unit === 'ton') return purchase.quantity * 1000;
  if (purchase.unit === 'saco' || purchase.unit === 'fardo') {
    if (!Number.isFinite(purchase.feedBagWeightKg) || (purchase.feedBagWeightKg ?? 0) <= 0) return null;
    return purchase.quantity * (purchase.feedBagWeightKg ?? 0);
  }
  return null;
}
