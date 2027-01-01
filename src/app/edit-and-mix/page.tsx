import type { Metadata } from "next";
import { DeskPortfolio } from "@/components/desk-portfolio";

export const metadata: Metadata = {
  title: "Edit and mix — Pranjal Thakur",
  description: "Video editing and audio mixing with a before/after waveform comparison.",
};

export default function EditAndMixPage() {
  return <DeskPortfolio initialPanel="edit-and-mix" />;
}
