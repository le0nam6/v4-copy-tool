import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Auth desativado temporariamente
export async function middleware(_req: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/copies/:path*"],
}
