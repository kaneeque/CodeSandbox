# Loan EMI Calculator

A small React app that calculates the monthly EMI and total interest for a loan.

## Features

- Inputs for loan amount, yearly interest rate and tenure in months
- Validation with an error message under each field
- Results update as you type: monthly EMI, total interest and total payment

## Formula

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P` is the loan amount
- `r` is the monthly rate (yearly rate ÷ 12 ÷ 100)
- `n` is the tenure in months

Total payment is `EMI × n` and total interest is `total payment − P`.

## Validation rules

| Field | Allowed |
| --- | --- |
| Amount | 1,000 to 10,00,00,000 |
| Interest rate | 0.1% to 40% |
| Tenure | Whole months, 1 to 360 |

Results are hidden until every field is valid.

## Run it

```
npm install
npm run dev
```

Other commands:

```
npm test
npm run build
```

## Project structure

```
src/
  main.jsx           app entry
  EmiCalculator.jsx  the component
  emi.js             EMI calculation and validation
  emi.test.js        tests for emi.js
  styles.css         styles
```
