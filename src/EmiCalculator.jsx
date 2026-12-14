import { useState } from "react";
import { balanceSchedule, calculateEmi, LIMITS, validate } from "./emi.js";

const SLIDERS = {
  amount: { min: 10000, max: 10000000, step: 10000 },
  rate: { min: 0.1, max: 30, step: 0.1 },
  tenure: { min: 1, max: 360, step: 1 },
};

const formatMoney = (value) =>
  value.toLocaleString("en-IN", { maximumFractionDigits: 0 });

const formatTenure = (months) => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? "month" : "months"}`);
  return parts.join(" ");
};

function Field({ label, name, value, error, onChange, prefix, suffix, hint }) {
  const { min, max, step } = SLIDERS[name];
  const numeric = Number(value);
  const sliderValue = Math.min(Math.max(numeric || min, min), max);
  const fill = ((sliderValue - min) / (max - min)) * 100;

  return (
    <div className="field">
      <div className="field-head">
        <label htmlFor={name}>{label}</label>
        {hint && !error && <span className="field-hint">{hint}</span>}
      </div>

      <div className={error ? "input-wrap invalid" : "input-wrap"}>
        {prefix && <span className="affix">{prefix}</span>}
        <input
          id={name}
          name={name}
          type="number"
          inputMode="decimal"
          min={LIMITS[name].min}
          max={LIMITS[name].max}
          step={step}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        {suffix && <span className="affix">{suffix}</span>}
      </div>

      <input
        className="slider"
        type="range"
        name={name}
        min={min}
        max={max}
        step={step}
        value={sliderValue}
        onChange={onChange}
        aria-label={`${label} slider`}
        style={{ "--fill": `${fill}%` }}
      />

      {error && (
        <p className="error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function BalanceChart({ balances }) {
  const width = 400;
  const height = 110;
  const top = balances[0];
  const last = balances.length - 1;

  const points = balances.map((balance, i) => {
    const x = (i / last) * width;
    const y = height - (balance / top) * (height - 6) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const line = `M${points.join(" L")}`;
  const area = `${line} L${width},${height} L0,${height} Z`;

  return (
    <svg
      className="chart"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Balance left on the loan, falling to zero by the last month"
    >
      <path d={area} className="chart-area" />
      <path d={line} className="chart-line" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function EmiCalculator() {
  const [values, setValues] = useState({
    amount: "2500000",
    rate: "9.5",
    tenure: "120",
  });

  const errors = validate(values);
  const isValid = Object.keys(errors).length === 0;

  const amount = Number(values.amount);
  const rate = Number(values.rate);
  const tenure = Number(values.tenure);

  const result = isValid ? calculateEmi(amount, rate, tenure) : null;
  const balances = isValid ? balanceSchedule(amount, rate, tenure) : null;
  const interestShare = result ? (result.totalInterest / result.totalPayment) * 100 : 0;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  return (
    <main className="shell">
      <section className="panel inputs">
        <h1>Loan EMI calculator</h1>
        <p className="lead">See what you will pay each month before you borrow.</p>

        <form onSubmit={(event) => event.preventDefault()} noValidate>
          <Field
            label="Loan amount"
            name="amount"
            value={values.amount}
            error={errors.amount}
            onChange={handleChange}
            prefix="₹"
          />
          <Field
            label="Interest rate (per year)"
            name="rate"
            value={values.rate}
            error={errors.rate}
            onChange={handleChange}
            suffix="%"
          />
          <Field
            label="Tenure"
            name="tenure"
            value={values.tenure}
            error={errors.tenure}
            onChange={handleChange}
            suffix="months"
            hint={isValid ? formatTenure(tenure) : ""}
          />
        </form>
      </section>

      <section className="panel results" aria-live="polite">
        {result ? (
          <>
            <p className="emi-label">Monthly EMI</p>
            <p className="emi">
              <span className="emi-currency">₹</span>
              {formatMoney(result.emi)}
            </p>

            <div className="split" role="img" aria-label={`${interestShare.toFixed(0)} percent of what you repay is interest`}>
              <span className="split-interest" style={{ width: `${interestShare}%` }} />
            </div>

            <dl className="breakdown">
              <div>
                <dt>
                  <i className="dot principal" />
                  Principal
                </dt>
                <dd>₹ {formatMoney(amount)}</dd>
              </div>
              <div>
                <dt>
                  <i className="dot interest" />
                  Total interest
                </dt>
                <dd>₹ {formatMoney(result.totalInterest)}</dd>
              </div>
              <div className="total">
                <dt>Total payment</dt>
                <dd>₹ {formatMoney(result.totalPayment)}</dd>
              </div>
            </dl>

            <div className="chart-block">
              <p className="chart-title">Balance left over time</p>
              <BalanceChart balances={balances} />
              <div className="chart-axis">
                <span>Today</span>
                <span>{formatTenure(tenure)}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="empty">
            <p className="emi-label">Monthly EMI</p>
            <p className="emi muted">₹ --</p>
            <p className="hint">Fix the fields marked in red to see your EMI.</p>
          </div>
        )}
      </section>
    </main>
  );
}
