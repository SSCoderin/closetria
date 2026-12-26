import type { AuthFormState } from "@/app/(auth)/actions";

/** What happened after a form was sent: a problem, or good news. */
export function FormMessage({ state }: { state: AuthFormState }) {
  const text = state.message ?? state.done;
  if (!text) return null;
  return (
    <p
      role={state.message ? "alert" : "status"}
      className={`rounded-md px-4 py-3 text-subhead ${
        state.message ? "bg-danger/12 text-danger" : "bg-success/12 text-success"
      }`}
    >
      {text}
    </p>
  );
}
