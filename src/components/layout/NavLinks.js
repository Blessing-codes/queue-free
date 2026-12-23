"use client";

// "use client" is needed because usePathname() is a React hook that
// reads the URL in the browser.

import { usePathname } from "next/navigation";
import NavList from "./NavList";

// Reads the current page's path and passes it to NavList so the
// active link is highlighted.
//
// Why this is split from NavList: our next.config has
// cacheComponents turned on. With that setting, usePathname() can
// pause ("suspend") on pages whose URL isn't known at build time,
// such as the place-details page we add in Stage 4. Sidebar and
// BottomNav therefore wrap this component in <Suspense> and show a
// plain NavList (no highlight) until the path is known.
export default function NavLinks({ variant }) {
  const pathname = usePathname();
  return <NavList variant={variant} activePath={pathname} />;
}
