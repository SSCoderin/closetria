import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { randomToken } from "./tokens";

/* Argon2id (the library default), above OWASP's minimum cost. */
const cost = { memoryCost: 47_104, timeCost: 2, parallelism: 1 };

export const hashPassword = (password: string) => hash(password, cost);

let decoy: Promise<string> | undefined;

/** Takes as long when there is no such account, so timing reveals nothing. */
export async function checkPassword(savedHash: string | null | undefined, password: string) {
  decoy ??= hashPassword(randomToken());
  const matches = await verify(savedHash ?? (await decoy), password);
  return Boolean(savedHash) && matches;
}
