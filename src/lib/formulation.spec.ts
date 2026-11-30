import { describe, expect, it } from 'vitest';
import { IngredientRecord } from '@/types';
import { calculateFormulationTotals, calculatePurchasedFeedQuantityKg } from '@/lib/formulation';

const ingredient: IngredientRecord = {
  id: 'corn',
  name: 'Milho',
  dryMatter: 88,
  protein: 8,
  energy: 3300,
  calcium: 0.1,
  phosphorusTotal: 0.3,
  phosphorusAvailable: 0.12,
  sodium: 0.01,
  potassium: 0.2,
  methionine: 0.2,
  metCis: 0.4,
  lysine: 0.3,
  threonine: 0.25,
  tryptophan: 0.08,
  fiber: 2,
  etherExtract: 4,
  price: 2,
  stock: 100,
  dataSource: 'Rótulo',
  referenceYear: 2026,
  lastUpdated: '2026-01-01T00:00:00.000Z',
  technicalNotes: '',
  userEditable: true,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('calculateFormulationTotals', () => {
  it('calculates blend values using available phosphorus', () => {
    const totals = calculateFormulationTotals(
      [ingredient],
      [{ ingredientId: 'corn', percentage: 100 }],
    );

    expect(totals).toMatchObject({
      protein: 8,
      energy: 3300,
      phosphorus: 0.12,
      costPerKg: 2,
      totalPercentage: 100,
    });
  });
});

describe('calculatePurchasedFeedQuantityKg', () => {
  it('converts sacks and tonnes into kilograms', () => {
    expect(calculatePurchasedFeedQuantityKg({ quantity: 8, unit: 'saco', feedBagWeightKg: 25 })).toBe(200);
    expect(calculatePurchasedFeedQuantityKg({ quantity: 0.5, unit: 'ton' })).toBe(500);
  });

  it('requires a bag weight to convert sacks', () => {
    expect(calculatePurchasedFeedQuantityKg({ quantity: 2, unit: 'saco' })).toBeNull();
  });
});
