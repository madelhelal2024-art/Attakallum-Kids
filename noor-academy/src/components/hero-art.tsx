/** Decorative hero composition: letter tiles and the academy star. Pure SVG/CSS, no image requests. */
export function HeroArt() {
  const tiles = [
    { ch: "ن", cls: "bg-ivory text-navy ring-2 ring-gold col-start-2 row-start-1 animate-float", delay: "0s" },
    { ch: "و", cls: "bg-copper-strong text-ivory col-start-1 row-start-2 animate-float", delay: "1.2s" },
    { ch: "ر", cls: "bg-white text-navy col-start-3 row-start-2 animate-float", delay: "2.4s" },
    { ch: "ع", cls: "bg-gold text-navy col-start-2 row-start-3 animate-float", delay: "3.6s" },
  ];
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[26rem]">
      <div className="pattern-stars absolute inset-6 rounded-[2.5rem] bg-navy-deep/95 shadow-[var(--shadow-lift)]" />
      <svg viewBox="0 0 200 200" className="absolute inset-0 m-auto h-[78%] w-[78%] opacity-90">
        <path
          d="M100 18l16.4 23.4 28-5.6-5.6 28L182 80l-23.4 16.4 5.6 28-28-5.6L100 142l-16.4-23.4-28 5.6 5.6-28L18 80l23.4-16.4-5.6-28 28 5.6z"
          fill="none"
          stroke="#D9B88C"
          strokeOpacity=".55"
          strokeWidth="1.5"
          transform="translate(0 20)"
        />
        <circle cx="100" cy="100" r="44" fill="none" stroke="#D9B88C" strokeOpacity=".35" strokeDasharray="2 6" />
      </svg>
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center p-10">
        {tiles.map((t) => (
          <span
            key={t.ch}
            style={{ animationDelay: t.delay }}
            className={`grid h-20 w-20 place-items-center rounded-2xl font-[family-name:var(--font-arabic)] text-5xl font-extrabold shadow-[var(--shadow-lift)] sm:h-24 sm:w-24 sm:text-6xl ${t.cls}`}
          >
            {t.ch}
          </span>
        ))}
      </div>
    </div>
  );
}
