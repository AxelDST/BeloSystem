import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * cn() — Funcion de utilidad para combinar clases CSS de Tailwind
 *
 * shadcn/ui usa esta convencion en todos sus componentes.
 * - clsx: combina nombres de clase condicionalmente
 * - twMerge: resuelve conflictos entre clases Tailwind
 *   (ej: "px-2 px-4" → "px-4")
 *
 * Uso:
 *   cn("base-class", isActive && "active-class", "another-class")
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
