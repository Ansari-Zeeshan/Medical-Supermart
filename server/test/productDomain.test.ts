import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computePricingSummary,
  generateUniqueSku,
  validateAndComputePackaging,
  validateAndComputeSellingPolicy,
  validateAndPrepareProduct,
  validatePosLineItem
} from '../src/services/productDomain.js';
import { Category, Product } from '../src/types/index.js';

const mockCategories: Category[] = [
  {
    id: 'cat-med',
    name: 'Medicines',
    slug: 'medicines',
    description: 'Pharmaceuticals',
    productCount: 0,
    productType: 'medicine',
    requiresBatchTracking: true,
    requiresExpiryTracking: true
  },
  {
    id: 'cat-pc',
    name: 'Personal Care',
    slug: 'personal-care',
    description: 'Shampoos & Soaps',
    productCount: 0,
    productType: 'personal_care',
    requiresBatchTracking: false,
    requiresExpiryTracking: false
  }
];

const baseMedicine: Product = {
  id: 'prod-test-1',
  name: 'Paracetamol 500mg',
  genericName: 'Paracetamol',
  brand: 'Mediseba',
  category: 'Medicines',
  productType: 'medicine',
  description: 'Analgesic & antipyretic',
  image: '',
  sku: 'MED-1001',
  barcode: '890100000001',
  manufacturer: 'Micro Labs',
  supplierId: 'sup-1',
  purchasePrice: 70,
  sellingPrice: 108,
  mrp: 120,
  discountPercent: 10,
  gstRate: 12,
  stock: 120,
  minStockLevel: 20,
  unit: 'Strip',
  batchNumber: 'BTH-01',
  mfgDate: '2026-01-01',
  expiryDate: '2028-12-31',
  status: 'In Stock',
  requiresPrescription: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  packaging: {
    baseUnit: 'Tablet',
    packType: 'Blister Strip',
    packSize: 12,
    packUnit: 'Strip',
    levels: [
      { unitName: 'Strip', containsQty: 12, childUnitName: 'Tablet', baseUnitMultiplier: 12 },
      { unitName: 'Carton', containsQty: 10, childUnitName: 'Strip', baseUnitMultiplier: 120 }
    ]
  },
  sellingPolicy: {
    policy: 'partial_allowed',
    allowedUnits: ['Tablet', 'Strip'],
    minSellingQty: 1,
    qtyIncrement: 1,
    allowFractional: false,
    unitPrices: { Tablet: 9, Strip: 108 }
  }
};

describe('Product Catalog & Configuration Domain Suite', () => {
  describe('Pricing & Paise Precision', () => {
    it('should derive exact unit prices and reject selling price above MRP', () => {
      const summary = computePricingSummary(120, 108, 12, true);
      assert.equal(summary.discountAmount, 12);
      assert.equal(summary.discountPercent, 10);

      const policyRes = validateAndComputeSellingPolicy(
        {
          policy: 'partial_allowed',
          allowedUnits: ['Tablet', 'Strip', 'Carton'],
          minSellingQty: 1,
          qtyIncrement: 1,
          allowFractional: false
        },
        baseMedicine.packaging,
        108,
        120
      );
      assert.equal(policyRes.valid, true);
      assert.equal(policyRes.normalized?.unitPrices?.Tablet, 9);
      assert.equal(policyRes.normalized?.unitPrices?.Strip, 108);
      assert.equal(policyRes.normalized?.unitPrices?.Carton, 1080);

      const invalidPrice = validateAndPrepareProduct(
        { ...baseMedicine, sellingPrice: 150, mrp: 120 },
        [],
        mockCategories
      );
      assert.equal(invalidPrice.valid, false);
    });
  });

  describe('Packaging Hierarchy & Conversion Validation', () => {
    it('should compute multi-level multipliers and reject invalid/duplicate units', () => {
      const pkg = validateAndComputePackaging({
        baseUnit: 'Tablet',
        packSize: 12,
        packUnit: 'Strip',
        levels: [
          { unitName: 'Strip', containsQty: 12, childUnitName: 'Tablet', baseUnitMultiplier: 0 },
          { unitName: 'Carton', containsQty: 10, childUnitName: 'Strip', baseUnitMultiplier: 0 }
        ]
      });
      assert.equal(pkg.valid, true);
      assert.equal(pkg.normalized?.levels[0].baseUnitMultiplier, 12);
      assert.equal(pkg.normalized?.levels[1].baseUnitMultiplier, 120);

      const dupPkg = validateAndComputePackaging({
        baseUnit: 'Tablet',
        levels: [
          { unitName: 'Tablet', containsQty: 10, childUnitName: 'Tablet', baseUnitMultiplier: 10 }
        ]
      });
      assert.equal(dupPkg.valid, false);
    });

    it('should reject fractional selling on indivisible base units', () => {
      const policy = validateAndComputeSellingPolicy(
        {
          policy: 'partial_allowed',
          allowedUnits: ['Tablet'],
          minSellingQty: 1,
          qtyIncrement: 1,
          allowFractional: true
        },
        baseMedicine.packaging,
        108,
        120
      );
      assert.equal(policy.valid, false);
    });
  });

  describe('Variants & Uniqueness', () => {
    it('should enforce unique SKU/barcode across products and variants and sum variant stock', () => {
      const shampoo = validateAndPrepareProduct(
        {
          name: 'Herbal Shampoo',
          brand: 'Mediseba Care',
          category: 'Personal Care',
          productType: 'personal_care',
          sku: 'PC-SHMP-01',
          barcode: '890200000001',
          mrp: 200,
          sellingPrice: 180,
          variants: [
            { id: 'v1', name: '100ml', sku: 'PC-SHMP-100', barcode: '890200000100', mrp: 120, sellingPrice: 110, stock: 15 },
            { id: 'v2', name: '200ml', sku: 'PC-SHMP-200', barcode: '890200000200', mrp: 220, sellingPrice: 199, stock: 25 }
          ]
        },
        [baseMedicine],
        mockCategories
      );
      assert.equal(shampoo.valid, true);
      assert.equal(shampoo.productData?.stock, 40);

      const dupSku = validateAndPrepareProduct(
        {
          name: 'Duplicate SKU Item',
          brand: 'Brand',
          category: 'Personal Care',
          sku: 'MED-1001',
          mrp: 100,
          sellingPrice: 90
        },
        [baseMedicine],
        mockCategories
      );
      assert.equal(dupSku.valid, false);
      assert.ok(generateUniqueSku('PC', [baseMedicine]).startsWith('PC-'));
    });
  });

  describe('POS Selling Policy & Stock Enforcement', () => {
    it('should enforce partial selling unit prices, full-pack-only, increments, and Coming Soon blocks', () => {
      // Partial: 3 tablets = 3 * ₹9 = ₹27
      const partialCheck = validatePosLineItem(baseMedicine, 3, 'Tablet');
      assert.equal(partialCheck.valid, true);
      assert.equal(partialCheck.baseUnitsToDeduct, 3);
      assert.equal(partialCheck.authoritativeUnitPrice, 9);

      // Invalid unit rejected
      const badUnit = validatePosLineItem(baseMedicine, 1, 'Box');
      assert.equal(badUnit.valid, false);

      // Fractional tablet rejected
      const fracCheck = validatePosLineItem(baseMedicine, 0.5, 'Tablet');
      assert.equal(fracCheck.valid, false);

      // Full pack only blocks loose tablet
      const fullPackOnly: Product = {
        ...baseMedicine,
        sellingPolicy: {
          policy: 'full_pack_only',
          allowedUnits: ['Strip'],
          minSellingQty: 1,
          qtyIncrement: 1,
          allowFractional: false,
          unitPrices: { Strip: 108 }
        }
      };
      assert.equal(validatePosLineItem(fullPackOnly, 2, 'Tablet').valid, false);
      assert.equal(validatePosLineItem(fullPackOnly, 2, 'Strip').baseUnitsToDeduct, 24);

      // Coming Soon product cannot be sold
      const comingSoon: Product = { ...baseMedicine, status: 'Coming Soon' };
      assert.equal(validatePosLineItem(comingSoon, 1, 'Strip').valid, false);
    });
  });
});
