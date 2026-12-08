import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  startSlot?: ReactNode;
  endSlot?: ReactNode;
}

export function Input({
  className,
  label,
  hint,
  error,
  startSlot,
  endSlot,
  id,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? props.name ?? autoId;
  return (
    <div className="flex w-full flex-col gap-1.5 text-start">
      {label ? (
        <label htmlFor={inputId} className="text-xs font-medium text-hh-muted">
          {label}
        </label>
      ) : null}
      <div
        className={cn(
          'flex h-11 items-center gap-2 rounded-[var(--radius-sm)] border bg-hh-bg/60 px-3.5 transition focus-within:border-hh-purple',
          error ? 'border-hh-red' : 'border-hh-border',
        )}
      >
        {startSlot ? <span className="shrink-0 text-hh-muted">{startSlot}</span> : null}
        <input
          id={inputId}
          className={cn(
            'h-full w-full bg-transparent text-sm text-hh-text placeholder:text-hh-muted/60 focus:outline-none',
            className,
          )}
          {...props}
        />
        {endSlot ? <span className="shrink-0 text-hh-muted">{endSlot}</span> : null}
      </div>
      {error ? (
        <p className="text-xs text-hh-red">{error}</p>
      ) : hint ? (
        <p className="text-xs text-hh-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ className, label, error, id, ...props }: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? props.name ?? autoId;
  return (
    <div className="flex w-full flex-col gap-1.5 text-start">
      {label ? (
        <label htmlFor={fieldId} className="text-xs font-medium text-hh-muted">
          {label}
        </label>
      ) : null}
      <textarea
        id={fieldId}
        className={cn(
          'min-h-24 w-full rounded-[var(--radius-sm)] border bg-hh-bg/60 p-3.5 text-sm text-hh-text placeholder:text-hh-muted/60 focus:border-hh-purple focus:outline-none',
          error ? 'border-hh-red' : 'border-hh-border',
          className,
        )}
        {...props}
      />
      {error ? <p className="text-xs text-hh-red">{error}</p> : null}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  className,
  label,
  error,
  options,
  placeholder,
  id,
  ...props
}: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? props.name ?? autoId;
  return (
    <div className="flex w-full flex-col gap-1.5 text-start">
      {label ? (
        <label htmlFor={fieldId} className="text-xs font-medium text-hh-muted">
          {label}
        </label>
      ) : null}
      <select
        id={fieldId}
        className={cn(
          'h-11 w-full rounded-[var(--radius-sm)] border bg-hh-bg/60 px-3.5 text-sm text-hh-text focus:border-hh-purple focus:outline-none',
          error ? 'border-hh-red' : 'border-hh-border',
          className,
        )}
        {...props}
      >
        {placeholder ? (
          <option value="" className="bg-hh-surface text-hh-muted">
            {placeholder}
          </option>
        ) : null}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-hh-surface text-hh-text">
            {opt.label}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs text-hh-red">{error}</p> : null}
    </div>
  );
}

