/**
 * Rule definitions for the password game.
 *
 * Each Rule:
 * - Has a unique `id`, `title`, and `description`.
 * - Has a `validate(password, context)` function that returns { passed, message? }.
 * - May assume all logic is pure, synchronous, and deterministic.
 *
 * Notes:
 * - Do NOT copy rule text or implementation from any existing game.
 *   Instead, create original rules inspired by categories like:
 *   length constraints, character variety, forbidden substrings,
 *   numeric properties (digit sums, primes), and time/date-based quirks.
 */

export interface Rule {
  id: string;
  title: string;
  description: string;
  validate(password: string, context: GameContext): RuleResult;
}

export interface RuleResult {
  passed: boolean;
  message?: string;
}

export interface GameContext {
  now: Date;
  allRules: Rule[];
  visibleRuleIds: string[];
}

// Basic rules to get started - you can add more later
export const rules: Rule[] = [
  {
    id: "length",
    title: "Minimum Length",
    description: "Password must be at least 8 characters long",
    validate: (password: string) => ({
      passed: password.length >= 8,
      message: password.length < 8 ? `Password is ${password.length} characters, needs at least 8` : undefined
    })
  },
  {
    id: "uppercase",
    title: "Contains Uppercase",
    description: "Password must contain at least one uppercase letter",
    validate: (password: string) => ({
      passed: /[A-Z]/.test(password),
      message: !/[A-Z]/.test(password) ? "Password needs at least one uppercase letter" : undefined
    })
  },
  {
    id: "number",
    title: "Contains Number",
    description: "Password must contain at least one number",
    validate: (password: string) => ({
      passed: /\d/.test(password),
      message: !/\d/.test(password) ? "Password needs at least one number" : undefined
    })
  }
];