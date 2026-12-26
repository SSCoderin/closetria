import "server-only";
import type { OnboardingAnswers, Question } from "@/lib/onboarding";
import { db } from "./db";

export async function getAnswers(userId: string): Promise<OnboardingAnswers> {
  const { rows } = await db().query<OnboardingAnswers>(
    "select styles, colors, occasions from style_preferences where user_id = $1",
    [userId],
  );
  return rows[0] ?? { styles: [], colors: [], occasions: [] };
}

const saveQueries: Record<Question, string> = {
  styles: `insert into style_preferences (user_id, styles) values ($1, $2)
    on conflict (user_id) do update set styles = excluded.styles, updated_at = now()`,
  colors: `insert into style_preferences (user_id, colors) values ($1, $2)
    on conflict (user_id) do update set colors = excluded.colors, updated_at = now()`,
  occasions: `insert into style_preferences (user_id, occasions) values ($1, $2)
    on conflict (user_id) do update set occasions = excluded.occasions, updated_at = now()`,
};

export async function saveAnswer(userId: string, question: Question, ids: string[]) {
  await db().query(saveQueries[question], [userId, ids]);
}
