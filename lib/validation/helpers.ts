import { z } from "zod";

/** Parses a string or number input into a required integer without turning "" into 0. */
export function parseRequiredInt(fieldLabel: string) {
  return z.preprocess((val) => {
    if (typeof val === "string") {
      const trimmed = val.trim();
      return trimmed === "" ? undefined : Number(trimmed);
    }
    return val;
  }, z.number({ error: `${fieldLabel} is required.` }).int(`${fieldLabel} must be a whole number.`));
}

/** Parses a string or number input into a required finite number without turning "" into 0. */
export function parseRequiredNumber(fieldLabel: string) {
  return z.preprocess((val) => {
    if (typeof val === "string") {
      const trimmed = val.trim();
      return trimmed === "" ? undefined : Number(trimmed);
    }
    return val;
  }, z.number({ error: `${fieldLabel} is required.` }).finite(`${fieldLabel} must be a valid number.`));
}

/** Maps Zod issues to a field -> error-messages dictionary. */
export function collectFieldErrors(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return fieldErrors;
}
