import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export function Card({ className, children, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("bg-surface border border-surface-border rounded-2xl", className)} {...p}>{children}</div>;
}
export function CardBody({ className, children, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...p}>{children}</div>;
}
