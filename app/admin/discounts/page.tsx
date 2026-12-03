import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Diskon" };

export default function DiscountsPage() {
  return (
    <>
      <PageHeader title="Diskon" description="Atur diskon langsung, minimal belanja, dan beli X gratis Y." />
      <ComingSoon />
    </>
  );
}
