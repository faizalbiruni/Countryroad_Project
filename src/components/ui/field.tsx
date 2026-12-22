import type { ComponentProps, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const controlBase =
  "w-full rounded-xl border bg-paper px-3.5 py-2.5 text-sm text-espresso placeholder:text-coffee/55 shadow-[inset_0_1px_2px_rgba(58,43,36,0.03)] transition-colors focus:border-coffee focus:outline-none focus:ring-2 focus:ring-coffee/15 disabled:cursor-not-allowed disabled:bg-cream disabled:text-coffee";

const controlBorder = (invalid?: boolean) =>
  invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-border";

export function FieldShell({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
  labelExtra,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
  labelExtra?: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-[0.82rem] font-semibold text-espresso">
          {label}
          {required && (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {labelExtra}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="flex items-start gap-1.5 text-[0.76rem] font-medium text-danger">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-[0.76rem] text-coffee/85">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type FieldProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
};

export function TextInput({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  required,
  ...props
}: FieldProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      <input
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn(controlBase, controlBorder(Boolean(error)), className)}
        {...props}
      />
    </FieldShell>
  );
}

type TextareaProps = ComponentProps<"textarea"> & {
  label: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
};

export function TextareaField({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  required,
  rows = 3,
  ...props
}: TextareaProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      <textarea
        id={inputId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn(controlBase, controlBorder(Boolean(error)), "resize-y leading-relaxed", className)}
        {...props}
      />
    </FieldShell>
  );
}

type CheckboxProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
};

export function CheckboxField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: CheckboxProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1">
      <label
        htmlFor={inputId}
        className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-paper px-3.5 py-2.5 transition-colors hover:border-coffee/40"
      >
        <input
          id={inputId}
          type="checkbox"
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0 rounded border-border text-espresso accent-[#3a2b24]",
            className,
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <span className="text-[0.84rem] font-medium leading-snug text-espresso">{label}</span>
      </label>
      {error ? (
        <p className="flex items-start gap-1.5 text-[0.76rem] font-medium text-danger">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p className="pl-1 text-[0.74rem] text-coffee/85">{hint}</p>
      ) : null}
    </div>
  );
}

type SelectProps = ComponentProps<"select"> & {
  label: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
};

export function SelectField({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  required,
  children,
  ...props
}: SelectProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      <select
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn(controlBase, controlBorder(Boolean(error)), "pr-8", className)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

export { controlBase };
