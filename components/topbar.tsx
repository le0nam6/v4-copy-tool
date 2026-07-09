"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { cn } from "@/lib/utils"
import { LayoutDashboard, FolderOpen, CheckSquare, ChevronDown, User, Sparkles, LogOut } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { AIPreferencesDialog } from "@/components/ai-preferences-dialog"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projetos", icon: FolderOpen },
  { href: "/approvals", label: "Aprovações", icon: CheckSquare },
]

export function Topbar({ pendingApprovals = 0 }: { pendingApprovals?: number }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [profileOpen, setProfileOpen] = useState(false)
  const [preferencesOpen, setPreferencesOpen] = useState(false)

  const userName = session?.user?.name ?? "V4"
  const userEmail = session?.user?.email ?? ""
  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center h-16 px-6 gap-6 bg-sidebar text-sidebar-foreground border-b border-sidebar-border animate-in fade-in slide-in-from-top-4 duration-500">
        <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
          <Image
            src="/v4-logo.svg"
            alt="AuraCopy"
            width={28}
            height={28}
            className="h-6 w-auto shrink-0 drop-shadow-[0_0_10px_rgba(229,9,20,0.35)] transition-transform duration-300 group-hover:scale-110"
            priority
          />
          <span className="text-lg font-bold text-sidebar-foreground tracking-tight">AuraCopy</span>
        </Link>

        <div className="h-6 w-px bg-sidebar-border shrink-0" />

        <nav className="flex items-center gap-1 flex-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
            const isApprovals = href === "/approvals"
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group relative flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-primary text-primary-foreground shadow-[0_2px_12px_rgba(229,9,20,0.35)]"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:-translate-y-0.5"
                )}
              >
                <Icon className={cn("h-4 w-4 transition-transform duration-200", !active && "group-hover:scale-110")} />
                {label}
                {isApprovals && pendingApprovals > 0 && (
                  <span
                    className={cn(
                      "ml-0.5 text-xs font-bold rounded-full px-1.5 py-0.5 leading-none",
                      active
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-primary text-primary-foreground animate-pulse"
                    )}
                  >
                    {pendingApprovals}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 shrink-0 px-2 py-1.5 rounded-md transition-colors hover:bg-sidebar-accent/50 outline-none">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {initials}
            </div>
            <div className="min-w-0 hidden sm:block text-left">
              <p className="text-sm font-medium text-sidebar-foreground leading-tight truncate max-w-[140px]">{userName}</p>
              <p className="text-xs text-sidebar-foreground/60 leading-tight truncate max-w-[140px]">{userEmail}</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-sidebar-foreground/60 shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Minha conta</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setProfileOpen(true)}>
                <User className="h-4 w-4" />
                Perfil
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPreferencesOpen(true)}>
                <Sparkles className="h-4 w-4" />
                Preferências de IA
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => signOut({ callbackUrl: "/login" })}>
              <LogOut className="h-4 w-4" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Perfil</DialogTitle>
            <DialogDescription>Informações da conta usada nesta instância do AuraCopy.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 py-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold shrink-0">
              {initials}
            </div>
            <div>
              <p className="font-medium">{userName}</p>
              <p className="text-sm text-muted-foreground">{userEmail}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AIPreferencesDialog open={preferencesOpen} onOpenChange={setPreferencesOpen} />
    </>
  )
}
