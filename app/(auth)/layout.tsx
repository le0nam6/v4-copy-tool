import { Logo } from "@/components/logo"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-v4-hero relative overflow-hidden flex items-center justify-center px-4">
      {/* Orbe de brilho no rodapé, como no hero de referência */}
      <div className="pointer-events-none absolute -bottom-[40%] left-1/2 -translate-x-1/2 w-[120vw] h-[80vh] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,80,30,0.5),rgba(180,10,16,0)_70%)] blur-2xl" />

      <div className="relative z-10 grid lg:grid-cols-2 items-center gap-16 w-full max-w-5xl">
        <div className="hidden lg:flex justify-center">
          <Logo
            iconClassName="h-16 drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
            textClassName="text-5xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
          />
        </div>

        <div className="w-full max-w-md mx-auto lg:mx-0">
          <div className="flex justify-center mb-8 lg:hidden">
            <Logo iconClassName="h-9" textClassName="text-3xl" />
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
