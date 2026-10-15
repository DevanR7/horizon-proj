import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth";

export async function GET(request: Request) {
  await deleteSession();
  const url = new URL("/admin/login", request.url);
  return NextResponse.redirect(url);
}

export async function POST(request: Request) {
  await deleteSession();
  const url = new URL("/admin/login", request.url);
  return NextResponse.redirect(url);
}
