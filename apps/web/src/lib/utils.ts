import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, opts?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-ET", {
    year: "numeric",
    month: "long",
    day: "numeric",
    ...opts,
  }).format(new Date(date));
}

export function formatCurrency(amount: number, currency = "ETB") {
  return new Intl.NumberFormat("en-ET", {
    style: "decimal",
    minimumFractionDigits: 0,
  }).format(amount) + ` ${currency}`;
}

export function timeUntil(date: string | Date): string {
  const diff = new Date(date).getTime() - Date.now();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / 86400000);
  if (days > 0) return `${days} day${days !== 1 ? "s" : ""} remaining`;
  const hours = Math.floor(diff / 3600000);
  return `${hours} hour${hours !== 1 ? "s" : ""} remaining`;
}
