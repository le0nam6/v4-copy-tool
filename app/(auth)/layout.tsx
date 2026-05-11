export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-3xl font-black tracking-tight text-primary">V4</span>
          <span className="text-3xl font-black tracking-tight text-foreground"> Copy Tool</span>
        </div>
        {children}
      </div>
    </div>
  )
}
