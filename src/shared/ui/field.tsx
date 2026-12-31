import { type ComponentProps, type ReactNode, useId } from "react";

interface FieldProps {
  label: string;
  /** Helps before something goes wrong, such as "At least 12 characters". */
  hint?: ReactNode;
  /** Says what is wrong, and how to repair it. */
  error?: string | undefined;
}

type InputProps = FieldProps & Omit<ComponentProps<"input">, "id">;

export function TextField({ label, hint, error, className, ...rest }: InputProps) {
  const field = useField({ hint, error });
  return (
    <Frame label={label} hint={hint} error={error} field={field} className={className}>
      <input {...field.control} {...rest} />
    </Frame>
  );
}

interface NumberFieldProps extends Omit<InputProps, "type" | "onChange"> {
  /** Receives `undefined` while the field is empty, or contains something like "-". */
  onNumberChange?: (value: number | undefined) => void;
}

export function NumberField({ onNumberChange, ...rest }: NumberFieldProps) {
  return (
    <TextField
      type="number"
      onChange={
        onNumberChange &&
        ((event) => {
          const { valueAsNumber } = event.target;
          onNumberChange(Number.isNaN(valueAsNumber) ? undefined : valueAsNumber);
        })
      }
      {...rest}
    />
  );
}

type SelectProps = FieldProps & Omit<ComponentProps<"select">, "id">;

export function SelectField({ label, hint, error, className, ...rest }: SelectProps) {
  const field = useField({ hint, error });
  return (
    <Frame label={label} hint={hint} error={error} field={field} className={className}>
      <select {...field.control} {...rest} />
    </Frame>
  );
}

/** Connects a control with its label, its hint and its error, also for screen readers. */
function useField({ hint, error }: Pick<FieldProps, "hint" | "error">) {
  // Unique in the page, and the same on the server and in the browser.
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const descriptions = [hint && hintId, error && errorId].filter(Boolean).join(" ");

  return {
    hintId,
    errorId,
    control: {
      id,
      "aria-describedby": descriptions || undefined,
      "aria-invalid": error ? true : undefined,
      className:
        "mt-1 block h-11 w-full rounded border border-muted bg-surface px-3 aria-invalid:border-danger",
    },
  };
}

interface FrameProps extends FieldProps {
  field: ReturnType<typeof useField>;
  className: string | undefined;
  children: ReactNode;
}

function Frame({ label, hint, error, field, className, children }: FrameProps) {
  return (
    <div className={className}>
      <label htmlFor={field.control.id}>{label}</label>
      {children}
      {hint && (
        <p id={field.hintId} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={field.errorId} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
