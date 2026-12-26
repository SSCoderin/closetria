/* The onboarding questions, in one place: the pages, the account screen and
   the server all read this. The server accepts only the choices listed here. */

export const questions = {
  styles: {
    step: "style",
    name: "Style",
    title: "What’s your style?",
    subtitle: "Choose as many as you like.",
    submit: "Continue",
    choices: {
      casual: "Casual",
      minimal: "Minimal",
      streetwear: "Streetwear",
      classic: "Classic",
      sporty: "Sporty",
      boho: "Boho",
    },
  },
  colors: {
    step: "colors",
    name: "Colors",
    title: "Pick your colors",
    subtitle: "Which shades do you love wearing?",
    submit: "Continue",
    choices: {
      ivory: "Ivory",
      black: "Black",
      brown: "Brown",
      blue: "Blue",
      sage: "Sage",
      pink: "Pink",
      lilac: "Lilac",
      red: "Red",
      gray: "Gray",
    },
  },
  occasions: {
    step: "occasions",
    name: "Occasions",
    title: "What do you dress for?",
    subtitle: "Closetria will suggest outfits for each one.",
    submit: "Build my wardrobe",
    choices: {
      breakfast: "Breakfast",
      lunch: "Lunch",
      dinner: "Dinner",
      work: "Work",
      "date-night": "Date night",
      parties: "Parties",
      travel: "Travel",
      active: "Active",
    },
  },
} as const;

export type Question = keyof typeof questions;
export type OnboardingAnswers = Record<Question, string[]>;

/** The order people see them in. */
export const questionOrder = Object.keys(questions) as Question[];

export const firstStep = `/onboarding/${questions[questionOrder[0]].step}`;
export const photoStep = "/onboarding/photos";

export const stepPath = (question: Question) => `/onboarding/${questions[question].step}`;

/** The pages before and after a question. */
export function stepsAround(question: Question) {
  const index = questionOrder.indexOf(question);
  const previous = questionOrder[index - 1];
  const next = questionOrder[index + 1];
  return {
    number: index + 1,
    back: previous ? stepPath(previous) : "/",
    next: next ? stepPath(next) : photoStep,
  };
}

export const lastQuestionPath = stepPath(questionOrder[questionOrder.length - 1]);
