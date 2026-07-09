import Image from "next/image"
import { cn } from "@/lib/utils"

/**
 * Lockup oficial: ícone V4 + wordmark "AuraCopy", no estilo do
 * "V4 Product Marketing" (ícone branco + texto bold ao lado).
 */
export function Logo({
  className,
  iconClassName,
  textClassName,
}: {
  className?: string
  iconClassName?: string
  textClassName?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <Image
        src="/v4-icon-white.svg"
        alt="V4"
        width={28}
        height={28}
        className={cn("h-7 w-auto shrink-0", iconClassName)}
        priority
      />
      <span className={cn("font-black tracking-tight leading-none text-white text-xl", textClassName)}>
        AuraCopy
      </span>
    </span>
  )
}
