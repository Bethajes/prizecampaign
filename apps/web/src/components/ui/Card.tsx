import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "raised" | "bordered";
  hover?: boolean;
}

export function Card({ variant = "default", hover, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-200",
        {
          default:  "bg-surface border border-surface-border shadow-card",
          raised:   "bg-surface-raised border border-surface-border shadow-card-lg",
          bordered: "bg-transparent border border-surface-border",
        }[variant],
        hover && "hover:border-accent/30 hover:-translate-y-0.5 hover:shadow-card-lg cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6", className)} {...props}>{children}</div>;
}
