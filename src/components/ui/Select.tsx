import React from "react";
import { CONTROL_CLASSES, Field, describedBy } from "./Field";

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

/** Labelled native select. The label is required and wired via htmlFor/id. */
export function Select({ id, label, hint, error, className = "", children, ...rest }: SelectProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${CONTROL_CLASSES} ${className}`}
        {...rest}
      >
        {children}
      </select>
    </Field>
  );
}
