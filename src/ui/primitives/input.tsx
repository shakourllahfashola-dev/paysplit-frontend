"use client";

import * as React from "react";
import { Eye, EyeOff, Search } from "lucide-react";
import { cn } from "@/lib/cn";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-sm font-medium text-gray-850", className)}
      {...props}
    />
  );
}

export interface FormFieldErrorProps {
  id?: string;
  message?: string;
  className?: string;
}

export function FormFieldError({ id, message, className }: FormFieldErrorProps) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} role="alert" className={cn("mt-1.5 text-xs font-medium text-danger-text", className)}>
      {message}
    </p>
  );
}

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
  children,
  className,
}: FieldWrapperProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <FormFieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-gray-700">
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
    const effectiveType =
      allowPasswordToggle && type === "password" ? (revealed ? "text" : "password") : type;

    if (allowPasswordToggle && type === "password") {
      return (
        <div className="relative">
          <input
            ref={ref}
            type={effectiveType}
            aria-invalid={hasError || props["aria-invalid"] || undefined}
            className={cn(
              "flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 pr-11 text-sm text-black placeholder:text-gray-500 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 aria-[invalid=true]:border-danger-accent aria-[invalid=true]:focus:ring-danger-bg",
              className
            )}
            {...props}
          />
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            aria-label={revealed ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            {revealed ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      );
    }

    return (
      <input
        ref={ref}
        type={effectiveType}
        aria-invalid={hasError || props["aria-invalid"] || undefined}
        className={cn(
          "flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 text-sm text-black placeholder:text-gray-500 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 aria-[invalid=true]:border-danger-accent aria-[invalid=true]:focus:ring-danger-bg",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, "type" | "allowPasswordToggle">
>(({ className, ...props }, ref) => (
  <Input ref={ref} type="password" allowPasswordToggle className={className} {...props} />
));
PasswordInput.displayName = "PasswordInput";

export const SearchInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">
>(({ className, placeholder = "Search", ...props }, ref) => {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500"
        aria-hidden="true"
      />
      <input
        ref={ref}
        type="search"
        placeholder={placeholder}
        className={cn(
          "flex h-9 w-full rounded-xl border border-gray-150 bg-white pr-3 pl-9 text-sm text-black placeholder:text-gray-500 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100",
          className
        )}
        {...props}
      />
    </div>
  );
});
SearchInput.displayName = "SearchInput";

export interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ className, hasError = false, children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={hasError || props["aria-invalid"] || undefined}
      className={cn(
        "flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 text-sm text-black transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 aria-[invalid=true]:border-danger-accent aria-[invalid=true]:focus:ring-danger-bg",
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
      aria-invalid={hasError || props["aria-invalid"] || undefined}
      className={cn(
        "min-h-24 w-full rounded-[10px] border border-input-border bg-white px-3.5 py-2.5 text-sm text-black placeholder:text-gray-500 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 aria-[invalid=true]:border-danger-accent aria-[invalid=true]:focus:ring-danger-bg",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
