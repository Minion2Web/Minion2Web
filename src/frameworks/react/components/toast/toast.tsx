import type { ReactNode } from "react";
import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";
import { cn } from "../../../../core/utilities/cn.js";
import type { ToasterProps, ToastOptions } from "./toast.types.js";

export function Toaster({
  className,
  position = "bottom-right",
  theme = "system",
  toastOptions,
  ...props
}: ToasterProps) {
  return (
    <SonnerToaster
      position={position}
      theme={theme}
      className={cn("m2w-toaster", className)}
      toastOptions={{
        ...toastOptions,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn("m2w-toast", toastOptions?.classNames?.toast),
        },
      }}
      {...props}
    />
  );
}

Toaster.displayName = "Toaster";

function createToast(message: ReactNode, options?: ToastOptions): string | number {
  return sonnerToast(message, options);
}

export const toast = Object.assign(createToast, {
  success: (message: ReactNode, options?: ToastOptions): string | number =>
    sonnerToast.success(message, options),
  error: (message: ReactNode, options?: ToastOptions): string | number =>
    sonnerToast.error(message, options),
  info: (message: ReactNode, options?: ToastOptions): string | number =>
    sonnerToast.info(message, options),
  warning: (message: ReactNode, options?: ToastOptions): string | number =>
    sonnerToast.warning(message, options),
  dismiss: (id?: string | number): string | number | undefined => sonnerToast.dismiss(id),
});
