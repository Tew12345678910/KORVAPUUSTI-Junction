// Re-export sonner toast functionality for backward compatibility
import { toast as sonnerToast } from "sonner";

export const toast = sonnerToast;

// Dummy useToast hook for compatibility
export function useToast() {
  return {
    toast: sonnerToast,
    dismiss: () => {},
    toasts: [],
  };
}
