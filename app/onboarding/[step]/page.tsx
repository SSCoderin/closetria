import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import rail from "@/assets/photos/rail.webp";
import { QuestionStep } from "@/components/onboarding/question-step";
import { questionOrder, questions, stepPath } from "@/lib/onboarding";
import { requireUser } from "@/lib/server/auth";
import { getAnswers } from "@/lib/server/preferences";

type Props = PageProps<"/onboarding/[step]">;

async function findQuestion(params: Props["params"]) {
  const { step } = await params;
  return questionOrder.find((id) => questions[id].step === step) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${questions[await findQuestion(params)].title} | Closetria` };
}

export default async function QuestionPage({ params }: Props) {
  const question = await findQuestion(params);
  const user = await requireUser(stepPath(question));
  const answers = await getAnswers(user.id);

  return (
    <QuestionStep
      key={question}
      question={question}
      saved={answers[question]}
      picture={
        question === "colors" && (
          <Image
            src={rail}
            alt="Indian outfits in many bright colors on a rail"
            sizes="(min-width: 64rem) 53rem, 100vw"
            loading="eager"
            className="aspect-2/1 w-full rounded-xl object-cover object-left shadow-high lg:aspect-4/5"
          />
        )
      }
    />
  );
}
