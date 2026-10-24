import "server-only";

/**
 * Contact Service
 *
 * Orchestrates contact form submission workflow:
 * 1. Validate input
 * 2. Check rate limit
 * 3. Verify email
 * 4. Send confirmation email
 *
 * All business logic lives here — API routes are thin wrappers.
 */

import { AppError, Errors } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { isTrustedOrigin } from "@/server/security/request";
import {
  CONTACT_MAX_BODY_BYTES,
  CONTACT_RATE_LIMIT_MAX_REQUESTS,
  CONTACT_RATE_LIMIT_WINDOW_MS,
} from "@/features/contact/config";
import { validateContactForm } from "@/features/contact/schemas";
import { checkRateLimit, createRateLimitKey } from "./contact.rateLimit";
import { sendEmail } from "@/server/services/email/email.transport";
import {
  renderContactEmail,
  renderContactNotificationEmail,
} from "@/server/services/email/email.templates";
import { verifyEmailAddress } from "@/server/services/email/email.verification";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ContactServiceConfig {
  emailApiKey: string;
  emailFrom: string;
  emailPassword: string;
}

export interface ContactRequest {
  body: unknown;
  clientIdentifier: string;
  requestId: string;
}

export type ContactResult =
  { success: true; message: string } | { success: false; error: AppError };

async function runEmailVerificationBestEffort(
  email: string,
  apiKey: string,
  requestId: string,
  clientIdentifier: string,
): Promise<void> {
  try {
    const verification = await verifyEmailAddress(email, apiKey, requestId);

    if (verification.valid) {
      logger.info("Email verification completed", {
        requestId,
        clientIdentifier,
      });
    }
  } catch (error) {
    logger.warn("Email verification raised an unexpected error", {
      requestId,
      clientIdentifier,
      error: error instanceof Error ? error.message : "unknown",
    });
  }
}

// ─── Service ─────────────────────────────────────────────────────────────────

/**
 * Process a contact form submission
 */
export async function processContactSubmission(
  request: ContactRequest,
  config: ContactServiceConfig,
): Promise<ContactResult> {
  const { body, clientIdentifier, requestId } = request;

  try {
    logger.info("Processing contact submission", {
      requestId,
      clientIdentifier,
    });

    // 1. Rate limit check
    const rateLimitKey = createRateLimitKey("contact", clientIdentifier);
    const rateLimit = await checkRateLimit(
      rateLimitKey,
      CONTACT_RATE_LIMIT_MAX_REQUESTS,
      CONTACT_RATE_LIMIT_WINDOW_MS,
    );

    if (!rateLimit.allowed) {
      logger.warn("Rate limit exceeded", {
        requestId,
        clientIdentifier,
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      });
      return {
        success: false,
        error: Errors.rateLimitExceeded(rateLimit.retryAfterSeconds, {
          requestId,
        }),
      };
    }

    // 2. Validate input
    const validation = validateContactForm(body);
    if (!validation.success) {
      logger.info("Validation failed", { requestId, error: validation.error });
      return {
        success: false,
        error: Errors.validation(validation.error.message, {
          requestId,
          field: validation.error.field,
        }),
      };
    }

    const formData = validation.data;

    // 3. Honeypot check (bots fill this)
    if (formData.website && formData.website.length > 0) {
      logger.info("Honeypot triggered", { requestId, clientIdentifier });
      // Return success to not reveal detection
      return { success: true, message: "Message received" };
    }

    // 4. Start email verification as a best-effort side effect.
    // It must never block or fail submission.
    if (config.emailApiKey) {
      void runEmailVerificationBestEffort(
        formData.senderEmail,
        config.emailApiKey,
        requestId,
        clientIdentifier,
      );
    }

    // 5. Render and send emails
    const htmlContent = renderContactEmail({
      userName: formData.senderName,
      contactReason: formData.reasonToContact,
      userMessage: formData.senderMsg,
      requestId,
    });

    // Render notification email for owner
    const ownerHtmlContent = renderContactNotificationEmail({
      userName: formData.senderName,
      userEmail: formData.senderEmail,
      contactReason: formData.reasonToContact,
      userMessage: formData.senderMsg,
      requestId,
    });

    // Send both emails in parallel to reduce end-to-end response time.
    const [userEmailResult, ownerEmailResult] = await Promise.all([
      sendEmail(
        {
          to: { name: formData.senderName, address: formData.senderEmail },
          subject: "Request Received - Tushar Kanti Dey",
          html: htmlContent,
        },
        { from: config.emailFrom, password: config.emailPassword },
      ),
      sendEmail(
        {
          to: { name: "Tushar Kanti Dey", address: config.emailFrom },
          subject: `New Collaboration Request from ${formData.senderName.replace(/[\r\n\t]+/g, " ").trim()} - ${formData.reasonToContact}`,
          html: ownerHtmlContent,
          replyTo: formData.senderEmail,
        },
        { from: config.emailFrom, password: config.emailPassword },
      ),
    ]);

    if (!userEmailResult.success || !ownerEmailResult.success) {
      logger.error("Email send failed", {
        requestId,
        userError: userEmailResult.error,
        ownerError: ownerEmailResult.error,
        clientIdentifier,
      });
      return {
        success: false,
        error: Errors.internal("Failed to send email", { requestId }),
      };
    }

    logger.info("Contact submission processed successfully", {
      requestId,
      clientIdentifier,
    });
    return { success: true, message: "Message has been sent successfully" };
  } catch (error) {
    logger.exception(
      error instanceof Error
        ? error
        : new Error("Unexpected contact submission failure"),
      {
        requestId,
        clientIdentifier,
      },
    );

    return {
      success: false,
      error: Errors.internal("Failed to process contact submission", {
        requestId,
      }),
    };
  }
}

/**
 * Validate request body size
 */
export function isValidBodySize(body: string): boolean {
  return (
    body.length > 0 && Buffer.byteLength(body, "utf8") <= CONTACT_MAX_BODY_BYTES
  );
}

/**
 * Validate origin header matches host
 */
export function isOriginAllowed(headers: Headers): boolean {
  return isTrustedOrigin(headers);
}
