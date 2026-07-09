"use client"

import { Suspense, useState } from "react"
import { signIn } from "next-auth/react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, LogIn } from "lucide-react"

const ERROR_MESSAGES: Record<string, string> = {
  AccessDenied: "Acesso restrito a e-mails @v4company.com.",
  Default: "Não foi possível entrar. Tente novamente.",
}

function LoginError() {
  const searchParams = useSearchParams()
  const errorCode = searchParams.get("error")
  if (!errorCode) return null
  return (
    <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
      {ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.Default}
    </div>
  )
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false)

  async function handleGoogleSignIn() {
    setLoading(true)
    await signIn("google", { callbackUrl: "/dashboard" })
  }

  return (
    <Card className="bg-white shadow-2xl py-10 px-2 animate-in fade-in slide-in-from-bottom-3 duration-700">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold">Acesso Restrito</CardTitle>
        <CardDescription className="text-base leading-relaxed">
          Faça login com sua conta <span className="font-semibold text-foreground">@v4company.com</span>
          <br />
          para acessar o AuraCopy.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Suspense fallback={null}>
          <LoginError />
        </Suspense>

        <Button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full gap-2.5 h-12 text-base font-semibold"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <LogIn className="h-5 w-5" />
          )}
          Entrar com Google
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Apenas e-mails @v4company.com têm acesso ao AuraCopy.
        </p>
      </CardContent>
    </Card>
  )
}
