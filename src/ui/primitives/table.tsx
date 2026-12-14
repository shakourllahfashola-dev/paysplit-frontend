import * as React from "react";
import { cn } from "@/lib/cn";

export function Table({ className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-gray-100 bg-white">
      <table className={cn("w-full caption-bottom text-sm", className)} {...props} />
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn("border-b border-gray-100 bg-surface-subtle [&_tr]:border-b-0", className)}
      {...props}
    />
  );
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody className={cn("divide-y divide-gray-100 [&_tr:last-child]:border-0", className)} {...props} />
  );
}

export function TableRow({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn("transition-colors hover:bg-surface-subtle/70", className)}
      {...props}
    />
  );
}

export function TableHead({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "h-11 px-4 text-left align-middle text-xs font-medium text-gray-700 whitespace-nowrap",
        className
      )}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("px-4 py-3.5 align-middle text-sm text-gray-850", className)} {...props} />
  );
}

export const DataTable = Table;
export const DataTableHead = TableHeader;
export const DataTableBody = TableBody;
export const DataTableRow = TableRow;
export const DataTableHeaderCell = TableHead;
export const DataTableCell = TableCell;

interface ResponsiveDataViewProps {
  desktopTable: React.ReactNode;
  mobileCards: React.ReactNode;
}

export function ResponsiveDataView({ desktopTable, mobileCards }: ResponsiveDataViewProps) {
  return (
    <>
      <div className="hidden md:block">{desktopTable}</div>
      <div className="space-y-3 md:hidden">{mobileCards}</div>
    </>
  );
}
