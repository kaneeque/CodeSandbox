export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0.1, max: 40 },
  tenure: { min: 1, max: 360 },
};

export function validate({ amount, rate, tenure }) {
  const errors = {};

  if (amount === "" || Number.isNaN(Number(amount))) {
    errors.amount = "Enter the loan amount";
  } else if (amount < LIMITS.amount.min || amount > LIMITS.amount.max) {
    errors.amount = `Amount must be between ${LIMITS.amount.min} and ${LIMITS.amount.max}`;
  }

  if (rate === "" || Number.isNaN(Number(rate))) {
    errors.rate = "Enter the interest rate";
  } else if (rate < LIMITS.rate.min || rate > LIMITS.rate.max) {
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%`;
  }

  if (tenure === "" || Number.isNaN(Number(tenure))) {
    errors.tenure = "Enter the tenure in months";
  } else if (!Number.isInteger(Number(tenure))) {
    errors.tenure = "Tenure must be a whole number of months";
  } else if (tenure < LIMITS.tenure.min || tenure > LIMITS.tenure.max) {
    errors.tenure = `Tenure must be between ${LIMITS.tenure.min} and ${LIMITS.tenure.max} months`;
  }

  return errors;
}

export function calculateEmi(amount, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;
  const growth = Math.pow(1 + monthlyRate, months);
  const emi = (amount * monthlyRate * growth) / (growth - 1);
  const totalPayment = emi * months;

  return {
    emi,
    totalInterest: totalPayment - amount,
    totalPayment,
  };
}

export function balanceSchedule(amount, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;
  const { emi } = calculateEmi(amount, annualRate, months);
  const balances = [amount];
  let balance = amount;

  for (let i = 0; i < months; i++) {
    balance = balance * (1 + monthlyRate) - emi;
    balances.push(Math.max(balance, 0));
  }

  return balances;
}
