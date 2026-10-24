import { z } from "zod";

const webUrl = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        ["https:", "http:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Expected an HTTP(S) URL without credentials");
const storageKey = z
  .string()
  .regex(
    /^credentials\/[A-Za-z0-9_-]+\/[A-Za-z0-9_.-]+$/,
    "Invalid storage key",
  );
const slug = z
  .string()
  .trim()
  .min(2)
  .max(255)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug");

/* =========================================================================
   2. RUNTIME VALIDATION SCHEMAS (ZOD)
   ========================================================================= */

/**
 * Credential Creation JSON Schema
 */
export const CredentialJsonSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(255),
  slug: slug.optional().nullable(),
  issuer: z.string().trim().min(2, "Issuer is required").max(255),
  issueDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Valid issue date is required",
  }),
  objectLink: z.union([webUrl, storageKey]),
  credentialLink: webUrl.optional().nullable().or(z.literal("")),
  description: z.string().optional().nullable(),
});

export type CredentialJsonInput = z.infer<typeof CredentialJsonSchema>;

/**
 * Credential Update JSON Schema
 */
export const UpdateCredentialJsonSchema = CredentialJsonSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required",
);

export const UpdateJsonSchema = UpdateCredentialJsonSchema;
export type UpdateCredentialJsonInput = z.infer<
  typeof UpdateCredentialJsonSchema
>;
