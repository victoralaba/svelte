/** Which part of the app an event came from, so storefront and admin errors are filterable apart. */
export function areaOf(pathname: string): "admin" | "checkout" | "account" | "storefront" {
  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/"))
    return "admin";
  if (pathname === "/checkout" || pathname.startsWith("/checkout/")) return "checkout";
  if (pathname === "/account" || pathname.startsWith("/account/")) return "account";
  return "storefront";
}
