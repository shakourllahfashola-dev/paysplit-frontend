import * as React from "react";
import Link from "next/link";

export interface BreadcrumbEntry {
  label: string;
  href?: string;
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs?: readonly BreadcrumbEntry[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-[28px] font-medium tracking-[-0.02em] text-black">{title}</h1>
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mt-1 flex items-center gap-1.5 text-xs text-gray-700">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 ? <span className="text-gray-400" aria-hidden="true">/</span> : null}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    data-figma-brand="true"
                    className="font-medium text-brand-500 hover:underline"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-normal text-gray-700">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : subtitle ? (
          <p className="mt-1 text-sm text-gray-700">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>
  );
}
