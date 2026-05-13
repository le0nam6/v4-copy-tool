"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { LayoutDashboard, FolderOpen, CheckSquare, ChevronRight } from "lucide-react"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projetos", icon: FolderOpen },
  { href: "/approvals", label: "Aprovações", icon: CheckSquare },
]

export function Sidebar({ pendingApprovals = 0 }: { pendingApprovals?: number }) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="flex items-center gap-2 px-6 py-5">
        <span className="text-2xl font-black text-primary">V4</span>
        <span className="text-lg font-bold text-sidebar-foreground">Copy Tool</span>
      </div>

      <Separator className="bg-sidebar-border" />

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
          const isApprovals = href === "/approvals"
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
              {isApprovals && pendingApprovals > 0 && !active && (
                <span className="ml-auto text-xs font-bold bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 leading-none">
                  {pendingApprovals}
                </span>
              )}
              {active && !isApprovals && <ChevronRight className="h-3 w-3 ml-auto" />}
              {active && isApprovals && pendingApprovals > 0 && (
                <span className="ml-auto text-xs font-bold bg-primary-foreground/20 text-primary-foreground rounded-full px-1.5 py-0.5 leading-none">
                  {pendingApprovals}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <Separator className="bg-sidebar-border" />

      <div className="px-3 py-4">
        <div className="flex items-center gap-3 px-3 py-2 rounded-md">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
            V4
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground">V4 Company</p>
            <p className="text-xs text-sidebar-foreground/60">Copy Tool</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
