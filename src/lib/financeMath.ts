// =============================================================================
// Motor financiero puro: Interés simple vs. compuesto, duelo de ahorro temprano,
// hipoteca francesa con amortización extra y Regla del 72.
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export interface CompoundPoint {
  year: number;
  simple: number;
  compound: number;
  snowballBonus: number;
}

export interface DuelPoint {
  age: number;
  anaBalance: number;
  brunoBalance: number;
}

export interface MortgageYearRow {
  year: number;
  interestPaid: number;
  principalPaid: number;
  remainingBalance: number;
}

export interface MortgageScheduleResult {
  baseMonthly: number;
  actualMonths: number;
  totalPaid: number;
  totalInterest: number;
  interestPctOfTotal: number;
  yearly: MortgageYearRow[];
}

/** Capital final con interés simple: C_t = C_0 · (1 + r · t). */
export function simpleInterestAmount(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  const r = annualRatePct / 100;
  return principal * (1 + r * years);
}

/** Capital final con interés compuesto: C_t = C_0 · (1 + r/m)^(m·t). */
export function compoundInterestAmount(
  principal: number,
  annualRatePct: number,
  years: number,
  periodsPerYear = 1,
): number {
  const r = annualRatePct / 100;
  const m = Math.max(1, periodsPerYear);
  return principal * (1 + r / m) ** (m * years);
}

/** Serie año a año comparando interés simple frente a compuesto. */
export function compoundSeries(
  principal: number,
  annualRatePct: number,
  years: number,
): CompoundPoint[] {
  const totalYears = Math.max(1, Math.round(years));
  const out: CompoundPoint[] = [];
  for (let y = 0; y <= totalYears; y++) {
    const simple = simpleInterestAmount(principal, annualRatePct, y);
    const compound = compoundInterestAmount(principal, annualRatePct, y);
    out.push({
      year: y,
      simple,
      compound,
      snowballBonus: Math.max(0, compound - simple),
    });
  }
  return out;
}

/**
 * Duelo clásico de ahorro mensual:
 * - Ana aporta desde los 20 hasta `anaStopAge` y deja crecer el capital hasta `finalAge`.
 * - Bruno empieza en `anaStopAge` y aporta hasta `finalAge`.
 */
export function savingsDuelSeries(
  monthlyEur: number,
  annualRatePct: number,
  anaStopAge = 30,
  finalAge = 60,
): {
  points: DuelPoint[];
  anaContributed: number;
  brunoContributed: number;
  anaFinal: number;
  brunoFinal: number;
} {
  const startAge = 20;
  const stopAge = Math.max(startAge + 1, Math.min(finalAge - 1, Math.round(anaStopAge)));
  const monthlyRate = annualRatePct / 100 / 12;

  let anaBal = 0;
  let brunoBal = 0;
  let anaContributed = 0;
  let brunoContributed = 0;

  const points: DuelPoint[] = [{ age: startAge, anaBalance: 0, brunoBalance: 0 }];

  for (let age = startAge; age < finalAge; age++) {
    for (let m = 0; m < 12; m++) {
      if (age < stopAge) {
        anaBal = anaBal * (1 + monthlyRate) + monthlyEur;
        anaContributed += monthlyEur;
      } else {
        anaBal = anaBal * (1 + monthlyRate);
        brunoBal = brunoBal * (1 + monthlyRate) + monthlyEur;
        brunoContributed += monthlyEur;
      }
    }
    points.push({
      age: age + 1,
      anaBalance: anaBal,
      brunoBalance: brunoBal,
    });
  }

  return {
    points,
    anaContributed,
    brunoContributed,
    anaFinal: anaBal,
    brunoFinal: brunoBal,
  };
}

/** Cuota mensual exacta del sistema francés de amortización. */
export function mortgageMonthlyPayment(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  const n = Math.max(1, Math.round(years * 12));
  const i = annualRatePct / 100 / 12;
  if (i <= 0) return principal / n;
  const factor = (1 + i) ** n;
  return (principal * i * factor) / (factor - 1);
}

/**
 * Simula mes a mes una hipoteca francesa con aportación extra opcional a capital.
 */
export function mortgageSchedule(
  principal: number,
  annualRatePct: number,
  years: number,
  extraMonthly = 0,
): MortgageScheduleResult {
  const baseMonthly = mortgageMonthlyPayment(principal, annualRatePct, years);
  const i = annualRatePct / 100 / 12;
  const maxMonths = Math.max(1, Math.round(years * 12));

  let balance = Math.max(0, principal);
  let totalInterest = 0;
  let totalPaid = 0;
  let month = 0;

  const yearly: MortgageYearRow[] = [];
  let yInt = 0;
  let yPrin = 0;

  while (balance > 0.01 && month < maxMonths) {
    month++;
    const interest = balance * i;
    const plannedPrincipal = baseMonthly + Math.max(0, extraMonthly) - interest;
    const principalPaid = Math.min(balance, Math.max(0, plannedPrincipal));
    const payment = interest + principalPaid;

    balance -= principalPaid;
    totalInterest += interest;
    totalPaid += payment;
    yInt += interest;
    yPrin += principalPaid;

    if (month % 12 === 0 || balance <= 0.01 || month === maxMonths) {
      yearly.push({
        year: Math.ceil(month / 12),
        interestPaid: yInt,
        principalPaid: yPrin,
        remainingBalance: Math.max(0, balance),
      });
      yInt = 0;
      yPrin = 0;
    }
  }

  return {
    baseMonthly,
    actualMonths: month,
    totalPaid,
    totalInterest,
    interestPctOfTotal: totalPaid > 0 ? (totalInterest / totalPaid) * 100 : 0,
    yearly,
  };
}

/** Años exactos para duplicar un capital al tipo compuesto anual dado. */
export function doublingTimeExact(annualRatePct: number): number {
  const r = annualRatePct / 100;
  if (r <= 0) return Infinity;
  return Math.log(2) / Math.log(1 + r);
}

/** Regla del 72: aproximación mental rápida en años para duplicar un capital. */
export function ruleOf72Years(annualRatePct: number): number {
  if (annualRatePct <= 0) return Infinity;
  return 72 / annualRatePct;
}
