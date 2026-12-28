import type { FC } from "react";
import type { IconType } from "react-icons";
import {
  IoLocationOutline,
  IoMailOutline,
  IoTimeOutline,
} from "react-icons/io5";

import { mono, nasalization } from "@/config/fonts";
import { selfData } from "@/config/profile";
import { ContactFormCard } from "@/features/contact/components/ContactFormCard";
import { ContactSocials } from "@/features/contact/components/ContactSocials";

export const Contact = () => {
  return (
    <section
      id="contact"
      className="relative mx-auto max-w-6xl scroll-mt-24 overflow-x-clip py-24 sm:py-28"
    >
      <div className="relative z-10 px-4 sm:px-6 lg:px-8">
        <div className="mb-14 space-y-3 text-center sm:mb-16">
          <p className={`${mono.className} section-label text-primary`}>
            {"// Direct Channel"}
          </p>
          <h2
            className={`${nasalization.className} relative text-4xl font-semibold tracking-tight text-foreground md:text-5xl lg:text-6xl`}
          >
            Open <span className="text-primary">Channel.</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Open to full-time engineering roles and focused collaborations where
            architecture quality, delivery ownership, and production reliability
            matter.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-10 px-0 sm:px-4 lg:grid-cols-2 lg:gap-14 lg:px-0">
          {/* Contact Form */}
          <ContactFormCard />

          {/* Contact Information */}
          <div className="space-y-12">
            {/* Contact List */}
            <div className="space-y-6">
              <h3
                className={`${mono.className} text-sm font-semibold uppercase tracking-[0.16em] text-foreground`}
              >
                Contact Information
              </h3>
              <ContactList />
            </div>

            {/* Social Links */}
            <div>
              <h3
                className={`${mono.className} mb-6 text-sm font-semibold uppercase tracking-[0.16em] text-foreground`}
              >
                Connect Professionally
              </h3>
              <ContactSocials />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface ContactItemProps {
  icon: IconType;
  label: string;
  value: string;
  href?: string;
}

const ContactItem: FC<ContactItemProps> = ({
  icon: Icon,
  label,
  value,
  href,
}) => {
  const isInteractive = Boolean(href);
  const content = (
    <div
      className={`rounded-xl border border-border/80 bg-card/85 p-5 text-card-foreground shadow-sm backdrop-blur-md transition-colors duration-200 ${
        isInteractive ? "group-hover:border-primary/50 group-hover:bg-card" : ""
      }`}
    >
      <div className="flex items-start space-x-4">
        <div className="mt-0.5 shrink-0 rounded-lg bg-primary/15 p-2.5 text-primary">
          <Icon aria-hidden="true" className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={`${mono.className} mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground`}
          >
            {label}
          </p>
          <p
            className={`break-words text-base text-card-foreground transition-colors duration-200 ${
              isInteractive ? "group-hover:text-primary" : ""
            }`}
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        aria-label={label}
        data-cursor="external"
        data-sound="tap"
        className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
      </a>
    );
  }

  return content;
};

const ContactList = () => {
  return (
    <div className="space-y-5">
      <ContactItem
        icon={IoMailOutline}
        label="Email"
        value={selfData.email}
        href={`mailto:${selfData.email}`}
      />
      <ContactItem
        icon={IoLocationOutline}
        label="Location"
        value={`${selfData.current_location.city}, ${selfData.current_location.state}, ${selfData.current_location.country}`}
      />
      <ContactItem
        icon={IoTimeOutline}
        label="Response Time"
        value="Typically responds within 24-48 hours"
      />
    </div>
  );
};
