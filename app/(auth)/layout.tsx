export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 flex flex-col items-center gap-2">
          <img src="/v4-logo.svg" alt="V4" className="h-8 w-auto" />
          <span className="text-3xl font-black tracking-tight text-foreground">AuraCopy</span>
        </div>
        {children}
      </div>
    </div>
  )
}
