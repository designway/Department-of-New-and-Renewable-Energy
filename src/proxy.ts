import { NextResponse, type NextRequest } from "next/server";
import { canOpen } from "@/lib/access";
import { hasPassword } from "@/lib/lock";
import { USER_COOKIE, findUser } from "@/lib/session";

/** Runs for each request, files included. There is no matcher, so that the lock has no gaps. */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const onHeroku = Boolean(process.env.DYNO);

  // The browser must not send the password on an open connection.
  if (onHeroku && req.headers.get("x-forwarded-proto") !== "https") {
    return NextResponse.redirect(`https://${req.headers.get("host")}${pathname}${search}`, 308);
  }

  // The site is not live. Without SITE_PASSWORD, Heroku stays closed and a local computer stays open.
  const password = process.env.SITE_PASSWORD;
  if (password ? !hasPassword(req.headers.get("authorization"), password) : onHeroku) {
    return new NextResponse("This website is not live. You need the password to see it.", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="DNRE preview", charset="UTF-8"', "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  }

  if (!pathname.startsWith("/portal/")) return;

  // One role check for all portal pages. The cookie is a demo sign-in: the live system needs a signed session.
  const user = findUser(req.cookies.get(USER_COOKIE)?.value);
  if (!user) {
    const login = new URL("/portal", req.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }
  if (!canOpen(user.role, pathname)) return NextResponse.rewrite(new URL("/portal/no-access", req.url));
}
