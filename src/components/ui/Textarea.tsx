import React from "react";
import { CONTROL_CLASSES, Field, describedBy } from "./Field";

interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

/** Labelled multi-line input. The label is required and wired via htmlFor/id. */
export function Textarea({ id, label, hint, error, className = "", rows = 4, ...rest }: TextareaProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${CONTROL_CLASSES} ${className}`}
        {...rest}
      />
    </Field>
  );
}
