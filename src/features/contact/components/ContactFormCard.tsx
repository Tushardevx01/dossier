"use client";

import { useId } from "react";
import { BsSend, BsSendCheck } from "react-icons/bs";

import { Card } from "@/components/ui/card";
import { useContactForm } from "@/features/contact/hooks/useContactForm";

export const ContactFormCard = () => {
  const { formValues, isSending, isSent, handleChange, handleSubmit } =
    useContactForm();
  const baseId = useId();
  const nameId = `${baseId}-name`;
  const emailId = `${baseId}-email`;
  const reasonId = `${baseId}-reason`;
  const messageId = `${baseId}-message`;

  const fieldClassName =
    "w-full rounded-xl border border-border bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/75 transition-colors duration-200 hover:border-primary/45 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="h-full">
      <Card className="relative flex h-full flex-col overflow-hidden border-border/80 bg-card/85 py-0 text-card-foreground shadow-sm backdrop-blur-md transition-colors duration-300">
        <div className="relative z-10 flex flex-grow flex-col p-5 sm:p-8 md:p-10">
          <form
            onSubmit={handleSubmit}
            className="flex flex-grow flex-col space-y-6"
          >
            <input
              type="text"
              name="website"
              value={formValues.website}
              onChange={handleChange}
              autoComplete="off"
              tabIndex={-1}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={nameId}
                  className="mb-2 block font-mono text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Name
                </label>
                <input
                  id={nameId}
                  required
                  type="text"
                  placeholder="Your name"
                  name="senderName"
                  onChange={handleChange}
                  value={formValues.senderName}
                  className={fieldClassName}
                />
              </div>

              <div>
                <label
                  htmlFor={emailId}
                  className="mb-2 block font-mono text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Email
                </label>
                <input
                  id={emailId}
                  required
                  type="email"
                  placeholder="your@email.com"
                  name="senderEmail"
                  onChange={handleChange}
                  value={formValues.senderEmail}
                  className={fieldClassName}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={reasonId}
                className="mb-2 block font-mono text-xs uppercase tracking-wider text-muted-foreground"
              >
                Type of Inquiry
              </label>
              <select
                id={reasonId}
                required
                name="reasonToContact"
                onChange={handleChange}
                value={formValues.reasonToContact}
                className={fieldClassName}
              >
                <option
                  className="bg-popover text-popover-foreground"
                  value="Collaboration"
                >
                  Collaboration
                </option>
                <option
                  className="bg-popover text-popover-foreground"
                  value="Project Discussion"
                >
                  Project Discussion
                </option>
                <option
                  className="bg-popover text-popover-foreground"
                  value="Hiring Opportunity"
                >
                  Hiring Opportunity
                </option>
                <option
                  className="bg-popover text-popover-foreground"
                  value="Technical Conversation"
                >
                  Technical Conversation
                </option>
              </select>
            </div>

            <div className="flex flex-grow flex-col">
              <label
                htmlFor={messageId}
                className="mb-2 block font-mono text-xs uppercase tracking-wider text-muted-foreground"
              >
                Message
              </label>
              <textarea
                id={messageId}
                placeholder="Share your thoughts, project ideas, or how we might work together."
                rows={5}
                name="senderMsg"
                onChange={handleChange}
                value={formValues.senderMsg}
                required
                className={`${fieldClassName} flex-grow resize-none`}
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSending}
                data-cursor="button"
                data-sound="tap"
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-medium text-primary-foreground transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <div
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    />
                    <span>Sending...</span>
                  </>
                ) : isSent ? (
                  <>
                    <BsSendCheck aria-hidden="true" className="h-4 w-4" />
                    <span>Sent! Thanks for reaching out.</span>
                  </>
                ) : (
                  <>
                    <BsSend aria-hidden="true" className="h-4 w-4" />
                    <span>Start a Conversation</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};
