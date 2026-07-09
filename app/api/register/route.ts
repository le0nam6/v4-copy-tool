import { NextResponse } from "next/server"

export async function POST() {
  return NextResponse.json(
    { error: "Cadastro por senha desativado. Entre com sua conta Google @v4company.com." },
    { status: 410 }
  )
}
