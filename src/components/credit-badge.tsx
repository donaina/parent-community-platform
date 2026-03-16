import { Coins } from "lucide-react"
import { cn } from "@/lib/utils"

interface CreditBadgeProps {
  credits: number
  className?: string
  size?: "sm" | "md" | "lg"
}

export function CreditBadge({ credits, className, size = "md" }: CreditBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-3 py-1 text-sm",
        size === "lg" && "px-4 py-2 text-base",
        credits > 0
          ? "bg-amber-50 text-amber-700 border border-amber-200"
          : "bg-red-50 text-red-700 border border-red-200",
        className
      )}
    >
      <Coins className={cn(size === "sm" ? "h-3 w-3" : size === "lg" ? "h-5 w-5" : "h-4 w-4")} />
      <span>{credits} credits</span>
    </div>
  )
}
