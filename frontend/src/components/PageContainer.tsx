import React from 'react';

export const pageContainerClass = 'max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8';

export function PageContainer({
  className = '',
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={`${pageContainerClass} ${className}`.trim()}>{children}</div>;
}
