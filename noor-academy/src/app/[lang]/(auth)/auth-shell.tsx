import type { ReactNode } from "react";

/** Shared layout for the authentication pages. */
export function AuthShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <section className="pattern-stars-light">
      <div className="container-page grid min-h-[70vh] place-items-center py-14">
        <div className="card reveal w-full max-w-md p-7 md:p-9">
          <h1 className="text-2xl font-extrabold text-navy">{title}</h1>
          <p className="mb-6 mt-2 text-muted">{intro}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
