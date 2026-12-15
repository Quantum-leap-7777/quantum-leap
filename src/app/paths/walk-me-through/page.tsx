import type { Metadata } from "next";
import { Walkthrough } from "@/components/Walkthrough";

export const metadata: Metadata = {
  title: "Walk me through it",
  description:
    "A calm, seven-step tour for a first visit. Learn what is changing, check an address without connecting a wallet, and leave knowing there is no rush.",
};

export default function WalkMeThroughPage() {
  return <Walkthrough />;
}
