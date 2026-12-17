import type { Metadata } from "next";
import { BigScreen } from "@/features/big-screen/BigScreen";

export const metadata: Metadata = { title: "Winners" };

export default function WinnersPage() {
  return <BigScreen />;
}
