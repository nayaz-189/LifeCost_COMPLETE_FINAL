export type ProductCategory =
  | "ac"
  | "laptop"
  | "car"
  | "refrigerator"
  | "tv"
  | "bike"
  | "appliance";

export type LifeCostInput = {
  category: ProductCategory;
  purchasePrice: number;
  years: number;
  energyCostPerUnit?: number;
  unitsPerDay?: number;
  daysPerYear?: number;
  annualMaintenance?: number;
  annualInsurance?: number;
  annualOtherCosts?: number;
  annualRepairCost?: number;
  resaleValue?: number;
  energyInflationRate?: number;
  maintenanceInflationRate?: number;
};

export type YearCost = {
  year: number;
  energy: number;
  maintenance: number;
  insurance: number;
  repairs: number;
  other: number;
  totalForYear: number;
  cumulativeCost: number;
};

export type LifeCostResult = {
  purchasePrice: number;
  operatingCost: number;
  maintenanceCost: number;
  insuranceCost: number;
  repairCost: number;
  otherCost: number;
  resaleValue: number;
  totalOwnershipCost: number;
  averageAnnualCost: number;
  yearlyCosts: YearCost[];
};

export type ForecastRange = {
  low: number;
  mid: number;
  high: number;
  confidence: number;
};

export function calculateLifeCost(input: LifeCostInput): LifeCostResult {
  const years = Math.max(1, Math.floor(input.years));
  const daysPerYear = input.daysPerYear ?? 365;
  const unitCost = Math.max(0, input.energyCostPerUnit ?? 0);
  const unitsPerDay = Math.max(0, input.unitsPerDay ?? 0);
  const annualMaintenance = Math.max(0, input.annualMaintenance ?? 0);
  const annualInsurance = Math.max(0, input.annualInsurance ?? 0);
  const annualRepairCost = Math.max(0, input.annualRepairCost ?? 0);
  const annualOtherCosts = Math.max(0, input.annualOtherCosts ?? 0);
  const energyInflation = (input.energyInflationRate ?? 0) / 100;
  const maintenanceInflation = (input.maintenanceInflationRate ?? 0) / 100;
  const yearlyCosts: YearCost[] = [];
  let cumulativeCost = input.purchasePrice;

  for (let year = 1; year <= years; year++) {
    const energy = unitCost * unitsPerDay * daysPerYear * Math.pow(1 + energyInflation, year - 1);
    const maintenance = annualMaintenance * Math.pow(1 + maintenanceInflation, year - 1);
    const insurance = annualInsurance;
    const repairs = annualRepairCost;
    const other = annualOtherCosts;
    const totalForYear = energy + maintenance + insurance + repairs + other;
    cumulativeCost += totalForYear;
    yearlyCosts.push({ year, energy, maintenance, insurance, repairs, other, totalForYear, cumulativeCost });
  }

  const operatingCost = yearlyCosts.reduce((sum, year) => sum + year.energy, 0);
  const maintenanceCost = yearlyCosts.reduce((sum, year) => sum + year.maintenance, 0);
  const insuranceCost = yearlyCosts.reduce((sum, year) => sum + year.insurance, 0);
  const repairCost = yearlyCosts.reduce((sum, year) => sum + year.repairs, 0);
  const otherCost = yearlyCosts.reduce((sum, year) => sum + year.other, 0);
  const resaleValue = Math.max(0, input.resaleValue ?? 0);
  const totalBeforeResale = input.purchasePrice + operatingCost + maintenanceCost + insuranceCost + repairCost + otherCost;
  const totalOwnershipCost = Math.max(0, totalBeforeResale - resaleValue);

  return {
    purchasePrice: input.purchasePrice,
    operatingCost,
    maintenanceCost,
    insuranceCost,
    repairCost,
    otherCost,
    resaleValue,
    totalOwnershipCost,
    averageAnnualCost: totalOwnershipCost / years,
    yearlyCosts,
  };
}

export function compareLifeCosts(first: LifeCostResult, second: LifeCostResult) {
  const difference = first.totalOwnershipCost - second.totalOwnershipCost;
  return {
    difference: Math.abs(difference),
    cheaper: difference < 0 ? "first" : difference > 0 ? "second" : "equal",
    firstIsCheaperBy: difference < 0 ? Math.abs(difference) : 0,
    secondIsCheaperBy: difference > 0 ? Math.abs(difference) : 0,
  };
}

export function buildForecast(base: LifeCostResult, uncertainty = 0.08): ForecastRange {
  const mid = base.totalOwnershipCost;
  const low = mid * (1 - uncertainty);
  const high = mid * (1 + uncertainty * 1.15);
  const confidence = Math.max(55, Math.min(90, Math.round(84 - uncertainty * 150)));
  return { low, mid, high, confidence };
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}
