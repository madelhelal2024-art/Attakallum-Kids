import Link from "next/link";
import { getPlans, monthlyPrice } from "@/lib/data/catalog";
import { fmt, type Dictionary } from "@/dictionaries";
import { intlLocale, type Locale } from "@/lib/i18n";
import { formatUsd } from "@/lib/time";
import { PlanCalculator } from "./plan-calculator";

export async function PlansSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const plans = await getPlans();
  return (
    <section id="plans" aria-labelledby="plans-title" className="scroll-mt-24 py-20">
      <div className="container-page">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 id="plans-title" className="section-title">{dict.home.plansTitle}</h2>
          <p className="mt-3 text-muted">{dict.home.plansText}</p>
        </div>
        <div className="grid items-stretch gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const rate = Number(plan.hourly_rate_usd);
            const featured = plan.is_featured;
            return (
              <article
                key={plan.id}
                className={`card relative flex flex-col gap-5 p-7 ${featured ? "border-2 border-copper md:-translate-y-3 md:shadow-[var(--shadow-lift)]" : ""}`}
              >
                {featured && (
                  <span className="absolute -top-3.5 start-7 rounded-full bg-copper-strong px-3 py-1 text-xs font-bold text-white">
                    {dict.plans.featured}
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-extrabold text-navy">{locale === "ar" ? plan.name_ar : plan.name_en}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {fmt(dict.plans.hoursPerMonth, { min: plan.hours_min, max: plan.hours_max })}
                  </p>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-muted">{dict.plans.from}</span>
                  <span className="text-4xl font-extrabold text-navy tabular-nums">
                    {formatUsd(monthlyPrice(plan, plan.hours_min), locale)}
                  </span>
                  <span className="text-sm text-muted">{dict.plans.perMonth}</span>
                </div>
                <p className="chip w-fit">{fmt(dict.plans.perHour, { price: formatUsd(rate, locale) })}</p>
                <PlanCalculator
                  hoursMin={plan.hours_min}
                  hoursMax={plan.hours_max}
                  rate={rate}
                  intlLocale={intlLocale[locale]}
                  labels={{ hours: dict.plans.calcLabel, total: dict.plans.calcTotal }}
                />
                <Link
                  href={`/${locale}/book?plan=${plan.code}`}
                  className={`btn mt-auto ${featured ? "btn-primary" : "btn-secondary"}`}
                >
                  {dict.plans.cta}
                </Link>
              </article>
            );
          })}
        </div>
        <p className="mt-8 text-center text-sm text-muted">{dict.plans.note}</p>
      </div>
    </section>
  );
}
