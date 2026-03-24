import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges class names and handles Tailwind conflicts
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
