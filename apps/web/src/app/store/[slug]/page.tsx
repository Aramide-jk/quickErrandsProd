import { notFound } from "next/navigation";
import { Storefront } from "@/features/commerce/storefront";
import { findVendor } from "@/features/commerce/catalog";

export const instant = false;

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { slug } = await params;
  const { from } = await searchParams;
  const vendor = findVendor(slug);
  if (!vendor) notFound();
  return <Storefront vendor={vendor} origin={from} />;
}
