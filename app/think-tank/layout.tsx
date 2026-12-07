import type { ReactNode } from "react";
import { ThinkTankFeedbackProvider } from "@/components/ThinkTankFeedback";

export default function ThinkTankLayout({ children }: { children: ReactNode }) {
  return <ThinkTankFeedbackProvider>{children}</ThinkTankFeedbackProvider>;
}
