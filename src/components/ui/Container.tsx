import React from "react";

interface ContainerProps {
  children: React.ReactNode;
  /** "page" is the standard wide column, "prose" a narrow reading column. */
  size?: "page" | "prose";
  className?: string;
}

/** Centred page column with responsive horizontal padding. */
export function Container({ children, size = "page", className = "" }: ContainerProps) {
  const width = size === "prose" ? "max-w-3xl" : "max-w-7xl";
  return <div className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${width} ${className}`}>{children}</div>;
}
