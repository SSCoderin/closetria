"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { questionOrder, questions, stepsAround } from "@/lib/onboarding";
import { requireUser } from "@/lib/server/auth";
import { logError } from "@/lib/server/log";
import { saveAnswer } from "@/lib/server/preferences";

const answerSchema = z
  .object({
    question: z.enum(questionOrder),
    chosen: z.array(z.string()).min(1).max(20),
  })
  .refine(({ question, chosen }) =>
    chosen.every((id) => Object.hasOwn(questions[question].choices, id)),
  );

/** Saves one step for the signed-in person. Returns a message if it fails. */
export async function saveStep(_previous: string | null, input: unknown) {
  const user = await requireUser();
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) return "Please choose from the options shown.";

  const { question, chosen } = parsed.data;
  try {
    await saveAnswer(user.id, question, [...new Set(chosen)]);
  } catch (error) {
    logError("Could not save an onboarding answer", error);
    return "We couldn’t save that. Please try again.";
  }
  revalidatePath("/", "layout");
  redirect(stepsAround(question).next);
}
