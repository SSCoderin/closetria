"use client";

import type { StaticImageData } from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useId, useState, type ReactNode } from "react";
import { saveStep } from "@/app/onboarding/actions";
import {
  BackLink,
  Button,
  buttonStyle,
  Choice,
  Logo,
  ProgressSteps,
} from "@/components/ui";
import { questionOrder, questions, stepsAround, type Question } from "@/lib/onboarding";
import { pictures } from "./pictures";

export function QuestionStep({
  question,
  saved,
  picture,
}: {
  question: Question;
  /** The answers already in the database. */
  saved: string[];
  /** Shown beside the choices on wide screens, above them on phones. */
  picture?: ReactNode;
}) {
  const { title, subtitle, submit, choices } = questions[question];
  const around = stepsAround(question);
  const [chosen, setChosen] = useState(saved);
  const [error, save, saving] = useActionState(saveStep, null);
  const titleId = useId();
  const images: Record<string, StaticImageData> | null =
    question === "colors" ? null : pictures[question];
  const inFours = Object.keys(choices).length % 4 === 0;

  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-5 pt-4 sm:px-8 sm:pt-6">
        <div className="flex items-center gap-3">
          <BackLink href={around.back} />
          <Logo className="hidden md:inline" />
        </div>
        <ProgressSteps current={around.number} total={questionOrder.length} />
        <Link
          href={around.next}
          className={`${buttonStyle({ variant: "plain" })} -mr-3 justify-self-end`}
        >
          Skip
        </Link>
      </header>

      <main
        className={`mx-auto flex w-full flex-1 flex-col px-5 pt-6 pb-8 sm:justify-center sm:px-8 ${picture ? "max-w-5xl" : inFours ? "max-w-4xl" : "max-w-3xl"}`}
      >
        <div className="sm:text-center">
          <h1 id={titleId} className="text-large-title text-balance">
            {title}
          </h1>
          <p className="mt-1 text-ink-muted">{subtitle}</p>
        </div>

        <div
          className={
            picture ? "mt-6 grid items-center gap-8 lg:grid-cols-2 lg:gap-14" : "mt-6"
          }
        >
          {picture}
          <div
            role="group"
            aria-labelledby={titleId}
            className={
              images
                ? `grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6 ${inFours ? "sm:grid-cols-4" : "sm:grid-cols-3"}`
                : "grid grid-cols-3 gap-x-4 gap-y-6"
            }
          >
            {Object.entries(choices).map(([id, label]) => (
              <Choice
                key={id}
                label={label}
                {...(images ? { image: images[id] } : { color: `var(--shade-${id})` })}
                checked={chosen.includes(id)}
                onChange={(checked) =>
                  setChosen((ids) =>
                    checked ? [...ids, id] : ids.filter((other) => other !== id),
                  )
                }
              />
            ))}
          </div>
        </div>
      </main>

      <footer className="pointer-events-none sticky bottom-0 flex bg-linear-to-t from-canvas from-60% to-canvas/0 justify-center px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] *:pointer-events-auto">
        <div className="flex w-full flex-col items-center gap-3 sm:w-auto">
          {error && (
            <p role="alert" className="text-subhead font-medium text-danger">
              {error}
            </p>
          )}
          <Button
            size="lg"
            className="w-full sm:w-auto sm:min-w-60"
            disabled={chosen.length === 0 || saving}
            onClick={() => startTransition(() => save({ question, chosen }))}
          >
            {saving ? "Saving…" : submit}
          </Button>
        </div>
      </footer>
    </div>
  );
}
