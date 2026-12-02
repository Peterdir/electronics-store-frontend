import { useId } from "react";
import { useFormContext, type FieldPath, type FieldValues } from "react-hook-form";
import type { ProductFormValues } from "../schemas";

interface ProductFieldProps<T extends FieldValues> {
  name: FieldPath<T>;
  label: string;
  required?: boolean;
  kind?: "text" | "textarea" | "select";
  inputMode?: "decimal" | "numeric";
  options?: { value: string; label: string }[];
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  rows?: number;
}

export function ProductField<T extends FieldValues = ProductFormValues>({ name, label, required, kind = "text", inputMode, options, disabled, readOnly, placeholder, rows = 5 }: ProductFieldProps<T>) {
  const id = useId();
  const { register, getFieldState, formState } = useFormContext<T>();
  const { error } = getFieldState(name, formState);
  const props = {
    ...register(name), id, required, disabled, readOnly, placeholder,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    className: "w-full min-w-0 rounded-lg border border-input bg-background p-3 text-sm focus-visible:outline-2 focus-visible:outline-ring read-only:cursor-not-allowed read-only:bg-muted/50 read-only:text-muted-foreground",
  };
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}{required ? " *" : ""}</label>
      {kind === "textarea" ? <textarea {...props} rows={rows} /> : kind === "select" ? (
        <select {...props}>{options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
      ) : <input {...props} type="text" inputMode={inputMode} />}
      {error?.message && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error.message}</p>}
    </div>
  );
}
