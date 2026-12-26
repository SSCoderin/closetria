import { redirect } from "next/navigation";
import { firstStep } from "@/lib/onboarding";

export default function Page() {
  redirect(firstStep);
}
