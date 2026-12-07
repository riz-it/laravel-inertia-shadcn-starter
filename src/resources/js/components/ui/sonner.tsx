import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4 text-green-600 dark:text-green-400" />
        ),
        info: (
          <InfoIcon className="size-4 text-sky-600 dark:text-sky-400" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4 text-yellow-600 dark:text-yellow-400" />
        ),
        error: (
          <OctagonXIcon className="size-4 text-red-600 dark:text-red-400" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast data-[type=success]:border-green-500/40 data-[type=success]:bg-green-50 data-[type=success]:text-green-950 data-[type=error]:border-red-500/40 data-[type=error]:bg-red-50 data-[type=error]:text-red-950 data-[type=warning]:border-yellow-500/50 data-[type=warning]:bg-yellow-50 data-[type=warning]:text-yellow-950 data-[type=info]:border-sky-500/40 data-[type=info]:bg-sky-50 data-[type=info]:text-sky-950 dark:data-[type=success]:bg-green-950/30 dark:data-[type=success]:text-green-50 dark:data-[type=error]:bg-red-950/30 dark:data-[type=error]:text-red-50 dark:data-[type=warning]:bg-yellow-950/30 dark:data-[type=warning]:text-yellow-50 dark:data-[type=info]:bg-sky-950/30 dark:data-[type=info]:text-sky-50",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
