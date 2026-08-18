import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Unique id for checkbox/input `id`/`htmlFor` pairs and toast ids. */
export function getUniqIdValue(): string {
  return crypto.randomUUID();
}
