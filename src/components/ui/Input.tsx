import React from "react";
import { CONTROL_CLASSES, Field, describedBy } from "./Field";

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

/** Labelled text input. The label is required and wired via htmlFor/id. */
export function Input({ id, label, hint, error, className = "", ...rest }: InputProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${CONTROL_CLASSES} ${className}`}
        {...rest}
      />
    </Field>
  );
}
