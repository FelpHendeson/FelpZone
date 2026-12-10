import { brandIcon } from "@/lib/brand-icon";

export async function GET(_: Request, ctx: RouteContext<"/pwa-icon/[size]">) {
  const { size } = await ctx.params;
  const px = size === "512" ? 512 : 192;
  return brandIcon(px);
}
