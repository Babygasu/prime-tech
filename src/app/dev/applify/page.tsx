import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Kit } from "@/components/applify/DevKit";

/**
 * Development-only preview of the Applify EMR demonstration building blocks.
 * Returns 404 in production builds, so it is never published.
 */
export const metadata: Metadata = {
  title: "Applify EMR kit (development preview)",
  robots: { index: false, follow: false },
};

export default function ApplifyKitPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Kit />;
}
