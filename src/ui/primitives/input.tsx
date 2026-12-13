"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FieldWrapperProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FieldWrapper({
  id,
  label,
  hint,
  error,
  required,
  children,
  className,
}: FieldWrapperProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-xs font-medium text-gray-850">
        {label}
        {required ? <span className="ml-0.5 text-danger-text">*</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger-text">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-gray-700">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  allowPasswordToggle?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", hasError = false, allowPasswordToggle = false, ...props }, ref) => {
    const [revealed, setRevealed] = React.useState(false);
    const effectiveType = allowPasswordToggle && type === "password" ? (revealed ? "text" : "password") : type;

    return (
      <div className="relative">
        <input
          ref={ref}
          type={effectiveType}
          aria-invalid={hasError || undefined}
          className={cn(
            "h-11 w-full rounded-[10px] border bg-white px-3.5 text-sm text-black placeholder:text-gray-500 transition-colors focus:outline-none focus:ring-2",
            hasError
              ? "border-danger-accent focus:border-danger-accent focus:ring-danger-accent/20"
              : "border-input-border focus:border-brand-500 focus:ring-brand-500/20",
            allowPasswordToggle && type === "password" && "pr-10",
            className
          )}
          {...props}
        />
        {allowPasswordToggle && type === "password" ? (
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            aria-label={revealed ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-gray-700 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            {revealed ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          </button>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ className, hasError = false, children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        "h-11 w-full rounded-[10px] border bg-white px-3.5 text-sm text-black transition-colors focus:outline-none focus:ring-2",
        hasError
          ? "border-danger-accent focus:border-danger-accent focus:ring-danger-accent/20"
          : "border-input-border focus:border-brand-500 focus:ring-brand-500/20",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
SelectField.displayName = "SelectField";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        "min-h-24 w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-black placeholder:text-gray-500 transition-colors focus:outline-none focus:ring-2",
        hasError
          ? "border-danger-accent focus:border-danger-accent focus:ring-danger-accent/20"
          : "border-input-border focus:border-brand-500 focus:ring-brand-500/20",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
