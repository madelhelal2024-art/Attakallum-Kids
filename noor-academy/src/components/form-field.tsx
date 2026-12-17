import type { ReactNode } from "react";

/** Label + control + hint + error, wired with aria-describedby. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
  className = "",
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

/** Props for the control inside <Field>. */
export const controlProps = (id: string, error?: string, hint?: string) => ({
  id,
  name: id,
  "aria-invalid": error ? (true as const) : undefined,
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
});

export function FormAlert({ error, message }: { error?: string; message?: string }) {
  if (error) return <p className="alert alert-error" role="alert">{error}</p>;
  if (message) return <p className="alert alert-success" role="status">{message}</p>;
  return null;
}
