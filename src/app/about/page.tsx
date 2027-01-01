import type { Metadata } from "next";
import { DeskPortfolio } from "@/components/desk-portfolio";

export const metadata: Metadata = {
  title: "About — Pranjal Thakur",
  description: "Software, PC optimization, editing and mixing — and contact details.",
};

export default function AboutPage() {
  return <DeskPortfolio initialPanel="about" />;
}
