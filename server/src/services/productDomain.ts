import {
  Category,
  PackagingConfig,
  PackagingLevel,
  Product,
  ProductType,
  ProductVariant,
  SellingPolicyConfig
} from '../types/index.js';

export const INDIVISIBLE_UNITS = new Set([
  'tablet',
  'tablets',
  'capsule',
  'capsules',
  'piece',
  'pieces',
  'sachet',
  'sachets',
  'strip',
  'strips',
  'box',
  'boxes',
  'carton',
  'cartons',
  'bottle',
  'bottles',
  'pack',
  'packs',
  'tube',
  'tubes',
  'diaper',
  'diapers'
]);

/** Convert INR rupees to integer minor units (paise) to avoid binary floating-point drift. */
export function toPaise(amount: number): number {
  return Math.round((Number(amount) || 0) * 100);
}

/** Convert integer paise back to 2-decimal INR rupees. */
export function fromPaise(paise: number): number {
  return Math.round(paise) / 100;
}

/** Infer productType from category metadata or category name for backward compatibility. */
export function inferProductType(categoryName: string, categories: Category[] = []): ProductType {
  const lower = (categoryName || '').toLowerCase();
  const matched = categories.find(c => c.name.toLowerCase() === lower);
  if (matched?.productType) return matched.productType;

  if (
    lower.includes('medicine') ||
    lower.includes('prescription') ||
    lower.includes('otc') ||
    lower.includes('tablet') ||
    lower.includes('capsule') ||
    lower.includes('syrup') ||
    lower.includes('pain') ||
    lower.includes('cardiac') ||
    lower.includes('diabetes') ||
    lower.includes('antibiotic') ||
    lower.includes('vitamin')
  ) {
    return 'medicine';
  }
  if (lower.includes('baby')) return 'baby_care';
  if (lower.includes('personal') || lower.includes('skin') || lower.includes('hair') || lower.includes('hygiene')) {
    return 'personal_care';
  }
  if (lower.includes('device') || lower.includes('equipment') || lower.includes('monitor') || lower.includes('surgical')) {
    return 'healthcare_device';
  }
  if (lower.includes('essential') || lower.includes('daily') || lower.includes('household')) {
    return 'daily_essential';
  }
  return 'other';
}

export function isIndivisibleUnit(unitName: string): boolean {
  return INDIVISIBLE_UNITS.has((unitName || '').trim().toLowerCase());
}

/**
 * Validates packaging hierarchy and computes exact baseUnitMultiplier for each level.
 * Level 0 must reference baseUnit (or previous level's unitName).
 */
export function validateAndComputePackaging(
  packaging?: PackagingConfig
): { valid: boolean; error?: string; normalized?: PackagingConfig } {
  if (!packaging) return { valid: true };

  const baseUnit = (packaging.baseUnit || '').trim();
  if (!baseUnit) {
    return { valid: false, error: 'Base unit of measurement is required when packaging is configured.' };
  }

  const levels = Array.isArray(packaging.levels) ? packaging.levels : [];
  const seenUnits = new Set<string>([baseUnit.toLowerCase()]);
  const computedLevels: PackagingLevel[] = [];

  for (let i = 0; i < levels.length; i++) {
    const lvl = levels[i];
    const unitName = (lvl.unitName || '').trim();
    const childUnitName = (lvl.childUnitName || (i === 0 ? baseUnit : computedLevels[i - 1].unitName)).trim();
    const containsQty = Number(lvl.containsQty);

    if (!unitName) {
      return { valid: false, error: `Packaging level ${i + 1} must define a unit name.` };
    }
    if (seenUnits.has(unitName.toLowerCase())) {
      return { valid: false, error: `Duplicate packaging unit "${unitName}" in hierarchy.` };
    }
    if (!Number.isFinite(containsQty) || containsQty <= 0) {
      return { valid: false, error: `Conversion factor for "${unitName}" must be greater than 0.` };
    }
    if (isIndivisibleUnit(childUnitName) && !Number.isInteger(containsQty)) {
      return {
        valid: false,
        error: `Conversion factor for "${unitName}" -> "${childUnitName}" must be a whole number.`
      };
    }

    const parentMultiplier =
      childUnitName.toLowerCase() === baseUnit.toLowerCase()
        ? 1
        : computedLevels.find(l => l.unitName.toLowerCase() === childUnitName.toLowerCase())?.baseUnitMultiplier;

    if (!parentMultiplier) {
      return {
        valid: false,
        error: `Packaging level "${unitName}" references unknown child unit "${childUnitName}".`
      };
    }

    seenUnits.add(unitName.toLowerCase());
    computedLevels.push({
      unitName,
      containsQty,
      childUnitName,
      baseUnitMultiplier: containsQty * parentMultiplier
    });
  }

  const packSize = Number(packaging.packSize) || (computedLevels[0]?.containsQty ?? 1);
  const packUnit = (packaging.packUnit || computedLevels[0]?.unitName || baseUnit).trim();

  return {
    valid: true,
    normalized: {
      baseUnit,
      packType: packaging.packType?.trim() || undefined,
      packSize,
      packUnit,
      levels: computedLevels
    }
  };
}

/**
 * Validates selling policy rules and derives unit prices in integer paise.
 */
export function validateAndComputeSellingPolicy(
  policyInput: SellingPolicyConfig | undefined,
  packaging: PackagingConfig | undefined,
  packSellingPrice: number,
  packMrp: number
): { valid: boolean; error?: string; normalized?: SellingPolicyConfig } {
  const baseUnit = packaging?.baseUnit || 'Piece';
  const packUnit = packaging?.packUnit || baseUnit;
  const packSize = Math.max(1, Number(packaging?.packSize) || 1);

  const policy: SellingPolicyConfig = {
    policy: policyInput?.policy || 'full_pack_only',
    allowedUnits:
      Array.isArray(policyInput?.allowedUnits) && policyInput.allowedUnits.length > 0
        ? Array.from(new Set(policyInput.allowedUnits.map(u => u.trim()).filter(Boolean)))
        : [packUnit],
    minSellingQty: Math.max(1, Number(policyInput?.minSellingQty) || 1),
    qtyIncrement: Math.max(1, Number(policyInput?.qtyIncrement) || 1),
    allowFractional: Boolean(policyInput?.allowFractional),
    unitPrices: { ...(policyInput?.unitPrices || {}) }
  };

  if (policy.allowFractional && policy.allowedUnits.some(u => isIndivisibleUnit(u))) {
    return {
      valid: false,
      error: 'Fractional selling is not permitted for indivisible units (e.g. Tablet, Capsule, Piece, Sachet).'
    };
  }

  if (policy.policy === 'full_pack_only' && policy.allowedUnits.length === 0) {
    policy.allowedUnits = [packUnit];
  }

  // Derive unit prices safely using integer paise arithmetic
  const packPricePaise = toPaise(packSellingPrice);
  const packMrpPaise = toPaise(packMrp);
  if (packPricePaise > packMrpPaise && packMrpPaise > 0) {
    return { valid: false, error: 'Selling price cannot exceed MRP.' };
  }

  const derivedUnitPrices: Record<string, number> = {};
  const availableMultipliers: Record<string, number> = {
    [baseUnit]: 1,
    [packUnit]: packSize
  };
  for (const lvl of packaging?.levels || []) {
    availableMultipliers[lvl.unitName] = lvl.baseUnitMultiplier;
  }

  const perBaseUnitPaise = Math.round(packPricePaise / packSize);

  for (const unitName of policy.allowedUnits) {
    const explicit = policy.unitPrices?.[unitName];
    if (typeof explicit === 'number' && explicit > 0) {
      derivedUnitPrices[unitName] = fromPaise(toPaise(explicit));
    } else if (unitName.toLowerCase() === packUnit.toLowerCase()) {
      derivedUnitPrices[unitName] = fromPaise(packPricePaise);
    } else {
      const mult = availableMultipliers[unitName] || 1;
      derivedUnitPrices[unitName] = fromPaise(perBaseUnitPaise * mult);
    }
  }

  policy.unitPrices = derivedUnitPrices;
  return { valid: true, normalized: policy };
}

/** Compute authoritative pricing summary in integer paise. */
export function computePricingSummary(mrp: number, sellingPrice: number, gstRate: number, taxInclusive = true) {
  const mrpPaise = toPaise(mrp);
  const spPaise = toPaise(sellingPrice);
  const discountPaise = Math.max(0, mrpPaise - spPaise);
  const discountPercent = mrpPaise > 0 ? Number(((discountPaise / mrpPaise) * 100).toFixed(2)) : 0;

  const rate = Math.max(0, Number(gstRate) || 0);
  const taxPaise = taxInclusive
    ? Math.round((spPaise * rate) / (100 + rate))
    : Math.round((spPaise * rate) / 100);

  return {
    mrp: fromPaise(mrpPaise),
    sellingPrice: fromPaise(spPaise),
    discountAmount: fromPaise(discountPaise),
    discountPercent,
    taxAmount: fromPaise(taxPaise)
  };
}

/** Generate a guaranteed-unique SKU across all products and variants. */
export function generateUniqueSku(prefix: string, existingProducts: Product[]): string {
  const cleanPrefix = (prefix || 'MED')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 5) || 'MED';

  const used = new Set<string>();
  for (const p of existingProducts) {
    if (p.sku) used.add(p.sku.trim().toUpperCase());
    for (const v of p.variants || []) {
      if (v.sku) used.add(v.sku.trim().toUpperCase());
    }
  }

  for (let i = 0; i < 20; i++) {
    const candidate = `${cleanPrefix}-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 90)}`;
    if (!used.has(candidate)) return candidate;
  }
  return `${cleanPrefix}-${Date.now()}`;
}

/** Validate SKU and barcode uniqueness across all products and variants. */
export function validateUniqueIdentifiers(
  sku: string,
  barcode: string,
  variants: ProductVariant[] = [],
  existingProducts: Product[],
  ignoreProductId?: string
): { valid: boolean; error?: string } {
  const normSku = (sku || '').trim().toUpperCase();
  const normBarcode = (barcode || '').trim();

  if (!normSku) return { valid: false, error: 'SKU is required.' };
  if (normBarcode && !/^[A-Za-z0-9-]{4,32}$/.test(normBarcode)) {
    return { valid: false, error: 'Barcode must be 4–32 alphanumeric characters (EAN/UPC/Code128).' };
  }

  const usedSkus = new Set<string>();
  const usedBarcodes = new Set<string>();

  for (const p of existingProducts) {
    if (ignoreProductId && p.id === ignoreProductId) continue;
    if (p.sku) usedSkus.add(p.sku.trim().toUpperCase());
    if (p.barcode) usedBarcodes.add(p.barcode.trim());
    for (const v of p.variants || []) {
      if (v.sku) usedSkus.add(v.sku.trim().toUpperCase());
      if (v.barcode) usedBarcodes.add(v.barcode.trim());
    }
  }

  if (usedSkus.has(normSku)) {
    return { valid: false, error: `Duplicate SKU "${sku}". Each product must have a unique SKU.` };
  }
  if (normBarcode && usedBarcodes.has(normBarcode)) {
    return { valid: false, error: `Duplicate Barcode "${barcode}". Each product must have a unique barcode.` };
  }

  const localVariantSkus = new Set<string>([normSku]);
  const localVariantBarcodes = new Set<string>(normBarcode ? [normBarcode] : []);

  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    const vSku = (v.sku || '').trim().toUpperCase();
    const vBar = (v.barcode || '').trim();
    if (!vSku) {
      return { valid: false, error: `Variant #${i + 1} ("${v.name || 'Unnamed'}") requires a unique SKU.` };
    }
    if (usedSkus.has(vSku) || localVariantSkus.has(vSku)) {
      return { valid: false, error: `Duplicate variant SKU "${v.sku}".` };
    }
    localVariantSkus.add(vSku);

    if (vBar) {
      if (!/^[A-Za-z0-9-]{4,32}$/.test(vBar)) {
        return { valid: false, error: `Variant "${v.name}" has an invalid barcode format.` };
      }
      if (usedBarcodes.has(vBar) || localVariantBarcodes.has(vBar)) {
        return { valid: false, error: `Duplicate variant barcode "${v.barcode}".` };
      }
      localVariantBarcodes.add(vBar);
    }
  }

  return { valid: true };
}

/** Validate variant pricing & stock integrity. */
export function validateVariants(variants: ProductVariant[] = []): { valid: boolean; error?: string; normalized: ProductVariant[] } {
  const normalized: ProductVariant[] = [];
  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    if (!v.name || !v.name.trim()) {
      return { valid: false, error: `Variant #${i + 1} requires a variant name.`, normalized: [] };
    }
    const mrp = Number(v.mrp || v.sellingPrice || 0);
    const sp = Number(v.sellingPrice || 0);
    const stock = Number(v.stock ?? 0);
    if (sp <= 0) {
      return { valid: false, error: `Variant "${v.name}" must have a selling price > 0.`, normalized: [] };
    }
    if (mrp > 0 && sp > mrp) {
      return { valid: false, error: `Variant "${v.name}" selling price cannot exceed MRP.`, normalized: [] };
    }
    if (stock < 0) {
      return { valid: false, error: `Variant "${v.name}" stock cannot be negative.`, normalized: [] };
    }
    const pricing = computePricingSummary(mrp || sp, sp, Number(v.gstRate ?? 12));
    normalized.push({
      ...v,
      id: v.id || `var-${Date.now()}-${i}`,
      name: v.name.trim(),
      mrp: pricing.mrp,
      sellingPrice: pricing.sellingPrice,
      discountPercent: pricing.discountPercent,
      stock,
      status: v.status || 'Active',
      isDefault: i === 0 ? (v.isDefault ?? true) : Boolean(v.isDefault)
    });
  }
  return { valid: true, normalized };
}

/**
 * Full server-side product validation & normalization for Create / Update.
 */
export function validateAndPrepareProduct(
  payload: Partial<Product>,
  existingProducts: Product[],
  categories: Category[],
  editingProductId?: string
): { valid: boolean; error?: string; productData?: Partial<Product> } {
  const name = (payload.name || '').trim();
  const category = (payload.category || '').trim();
  if (!name) return { valid: false, error: 'Product name is required.' };
  if (!category) return { valid: false, error: 'Product category is required.' };

  const productType = payload.productType || inferProductType(category, categories);
  const mrp = Number(payload.mrp ?? payload.sellingPrice ?? 0);
  const sellingPrice = Number(payload.sellingPrice ?? 0);
  const purchasePrice = Number(payload.purchasePrice ?? 0);
  const gstRate = Number(payload.taxConfig?.gstRate ?? payload.gstRate ?? 12);

  if (sellingPrice <= 0) {
    return { valid: false, error: 'Selling price must be greater than 0.' };
  }
  if (mrp > 0 && sellingPrice > mrp) {
    return { valid: false, error: 'Selling price cannot exceed MRP.' };
  }
  if (purchasePrice < 0) {
    return { valid: false, error: 'Purchase cost cannot be negative.' };
  }

  // Validate packaging
  const pkgCheck = validateAndComputePackaging(payload.packaging);
  if (!pkgCheck.valid) return { valid: false, error: pkgCheck.error };

  // Validate selling policy
  const policyCheck = validateAndComputeSellingPolicy(
    payload.sellingPolicy,
    pkgCheck.normalized,
    sellingPrice,
    mrp || sellingPrice
  );
  if (!policyCheck.valid) return { valid: false, error: policyCheck.error };

  // Validate variants if provided
  const varCheck = validateVariants(payload.variants || []);
  if (!varCheck.valid) return { valid: false, error: varCheck.error };

  // Validate SKU & barcode uniqueness
  const sku = (payload.sku || '').trim() || generateUniqueSku(productType.slice(0, 3), existingProducts);
  const barcode = (payload.barcode || '').trim();
  const idCheck = validateUniqueIdentifiers(sku, barcode, varCheck.normalized, existingProducts, editingProductId);
  if (!idCheck.valid) return { valid: false, error: idCheck.error };

  const pricing = computePricingSummary(mrp || sellingPrice, sellingPrice, gstRate, payload.taxConfig?.taxInclusive ?? true);

  // If variants exist, parent stock reflects sum of active variant stocks
  const activeVariants = varCheck.normalized.filter(v => v.status !== 'Archived');
  const computedStock =
    activeVariants.length > 0
      ? activeVariants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)
      : Math.max(0, Number(payload.stock ?? 0));

  const minStock = Math.max(0, Number(payload.minStockLevel ?? 10));
  let status = payload.status;
  if (!status || status === 'In Stock' || status === 'Low Stock' || status === 'Out of Stock') {
    status = computedStock > minStock ? 'In Stock' : computedStock > 0 ? 'Low Stock' : 'Out of Stock';
  }
  const isArchived = status === 'Archived' || Boolean(payload.isArchived);
  const saleable =
    typeof payload.saleable === 'boolean'
      ? payload.saleable
      : status !== 'Coming Soon' && status !== 'Discontinued' && status !== 'Archived' && status !== 'Inactive' && computedStock > 0;

  return {
    valid: true,
    productData: {
      ...payload,
      name,
      category,
      productType,
      sku,
      barcode: barcode || `890${Date.now().toString().slice(-10)}`,
      mrp: pricing.mrp,
      sellingPrice: pricing.sellingPrice,
      discountPercent: pricing.discountPercent,
      purchasePrice: fromPaise(toPaise(purchasePrice)),
      gstRate,
      stock: computedStock,
      minStockLevel: minStock,
      status,
      isArchived,
      saleable,
      packaging: pkgCheck.normalized,
      sellingPolicy: policyCheck.normalized,
      taxConfig: {
        hsnCode: payload.taxConfig?.hsnCode?.trim() || '',
        gstRate,
        taxInclusive: payload.taxConfig?.taxInclusive ?? true,
        taxExempt: Boolean(payload.taxConfig?.taxExempt)
      }
    }
  };
}

/**
 * Validates POS checkout quantity & selling unit against product sellingPolicy & packaging.
 */
export function validatePosLineItem(
  product: Product,
  requestedQty: number,
  selectedUnit?: string,
  variantId?: string
): { valid: boolean; error?: string; baseUnitsToDeduct: number; authoritativeUnitPrice: number } {
  if (product.isArchived || product.status === 'Archived' || product.status === 'Discontinued' || product.status === 'Coming Soon' || product.status === 'Inactive') {
    return {
      valid: false,
      error: `${product.name} is currently ${product.status} and cannot be sold.`,
      baseUnitsToDeduct: 0,
      authoritativeUnitPrice: 0
    };
  }

  let basePrice = product.sellingPrice;
  let availableStock = product.stock;

  if (variantId && Array.isArray(product.variants) && product.variants.length > 0) {
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant || variant.status === 'Archived') {
      return { valid: false, error: `Selected variant for ${product.name} is unavailable.`, baseUnitsToDeduct: 0, authoritativeUnitPrice: 0 };
    }
    basePrice = variant.sellingPrice;
    availableStock = variant.stock;
  }

  const policy = product.sellingPolicy;
  const unitName = (selectedUnit || product.packaging?.packUnit || product.unit || 'Piece').trim();

  if (policy) {
    if (policy.allowedUnits.length > 0 && !policy.allowedUnits.some(u => u.toLowerCase() === unitName.toLowerCase())) {
      return {
        valid: false,
        error: `Selling unit "${unitName}" is not permitted for ${product.name}. Allowed: ${policy.allowedUnits.join(', ')}.`,
        baseUnitsToDeduct: 0,
        authoritativeUnitPrice: 0
      };
    }

    if (!policy.allowFractional && !Number.isInteger(requestedQty)) {
      return {
        valid: false,
        error: `Fractional quantity (${requestedQty}) is not allowed for ${product.name} (${unitName}).`,
        baseUnitsToDeduct: 0,
        authoritativeUnitPrice: 0
      };
    }

    if (requestedQty < policy.minSellingQty) {
      return {
        valid: false,
        error: `Minimum selling quantity for ${product.name} is ${policy.minSellingQty} ${unitName}.`,
        baseUnitsToDeduct: 0,
        authoritativeUnitPrice: 0
      };
    }

    if (policy.qtyIncrement > 1 && (requestedQty - policy.minSellingQty) % policy.qtyIncrement !== 0) {
      return {
        valid: false,
        error: `Quantity for ${product.name} must be in increments of ${policy.qtyIncrement}.`,
        baseUnitsToDeduct: 0,
        authoritativeUnitPrice: 0
      };
    }
  } else if (isIndivisibleUnit(unitName) && !Number.isInteger(requestedQty)) {
    return {
      valid: false,
      error: `Fractional quantity (${requestedQty}) is not allowed for ${unitName}.`,
      baseUnitsToDeduct: 0,
      authoritativeUnitPrice: 0
    };
  }

  // Compute baseUnit multiplier
  let multiplier = 1;
  if (product.packaging) {
    if (unitName.toLowerCase() === product.packaging.baseUnit.toLowerCase()) {
      multiplier = 1;
    } else {
      const lvl = product.packaging.levels.find(l => l.unitName.toLowerCase() === unitName.toLowerCase());
      if (lvl) multiplier = lvl.baseUnitMultiplier;
      else if (product.packaging.packUnit?.toLowerCase() === unitName.toLowerCase()) {
        multiplier = product.packaging.packSize || 1;
      }
    }
  }

  const baseUnitsToDeduct = requestedQty * multiplier;
  if (availableStock < baseUnitsToDeduct) {
    return {
      valid: false,
      error: `Insufficient stock for ${product.name}. Available: ${availableStock}, required: ${baseUnitsToDeduct}.`,
      baseUnitsToDeduct: 0,
      authoritativeUnitPrice: 0
    };
  }

  const unitPriceFromPolicy = policy?.unitPrices?.[unitName];
  const authoritativeUnitPrice = typeof unitPriceFromPolicy === 'number' && unitPriceFromPolicy > 0
    ? unitPriceFromPolicy
    : basePrice;

  return {
    valid: true,
    baseUnitsToDeduct,
    authoritativeUnitPrice
  };
}
