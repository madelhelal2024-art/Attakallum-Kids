"use client";

import { useId, useState } from "react";

type Props = {
  hoursMin: number;
  hoursMax: number;
  rate: number;
  intlLocale: string;
  labels: { hours: string; total: string };
};

/** P2: pick hours inside the plan's range and see the monthly price immediately. */
export function PlanCalculator({ hoursMin, hoursMax, rate, labels }: Props) {
  const [hours, setHours] = useState(hoursMin);
  const id = useId();
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  return (
    <div className="grid gap-2 rounded-xl bg-ivory p-4">
      <div className="flex items-center justify-between text-sm">
        <label htmlFor={id} className="font-bold text-navy">{labels.hours}</label>
        <output htmlFor={id} className="font-extrabold text-navy tabular-nums">{hours}</output>
      </div>
      <input
        id={id}
        type="range"
        min={hoursMin}
        max={hoursMax}
        step={1}
        value={hours}
        onChange={(e) => setHours(Number(e.target.value))}
        className="w-full accent-[var(--color-copper-strong)]"
      />
      <div className="flex items-center justify-between text-sm" aria-live="polite">
        <span className="text-muted">{labels.total}</span>
        <span className="text-lg font-extrabold text-copper-strong tabular-nums">{money.format(hours * rate)}</span>
      </div>
    </div>
  );
}
