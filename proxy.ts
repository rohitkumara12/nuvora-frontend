import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "nuvora_token";

/**
 * Pengecekan cepat (optimistic): kalau tidak ada cookie login sama sekali,
 * langsung arahkan ke /login tanpa merender halaman admin atau Voucher Saya.
 * Validasi token & role yang sebenarnya dilakukan di lib/dal.ts dan di backend.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/vouchers"],
};
