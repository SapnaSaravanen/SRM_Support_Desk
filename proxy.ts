import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function unauthorized() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Support Desk", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}

function safeEqual(a: string, b: string) {
  let mismatch = a.length === b.length ? 0 : 1;
  const maxLength = Math.max(a.length, b.length);

  for (let i = 0; i < maxLength; i++) {
    const charA = a.charCodeAt(i) || 0;
    const charB = b.charCodeAt(i) || 0;
    mismatch |= charA ^ charB;
  }

  return mismatch === 0;
}

export function proxy(request: NextRequest) {
  const password = process.env.STAFF_PASSWORD;
  if (!password) {
    return unauthorized();
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return unauthorized();
  }

  const match = /^Basic\s+(.+)$/i.exec(authHeader);
  if (!match) {
    return unauthorized();
  }

  let decoded: string;
  try {
    decoded = atob(match[1].trim());
  } catch {
    return unauthorized();
  }

  const separator = decoded.indexOf(":");
  if (separator === -1) {
    return unauthorized();
  }

  const username = decoded.slice(0, separator);
  const suppliedPassword = decoded.slice(separator + 1);

  const usernameOk = safeEqual(username, "staff");
  const passwordOk = safeEqual(suppliedPassword, password);
  if (!usernameOk || !passwordOk) {
    return unauthorized();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
