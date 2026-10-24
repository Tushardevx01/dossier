"use client";

import Link from "next/link";

import { IconType } from "react-icons";
import { useRef } from "react";

import { IoLocationOutline, IoMailOutline } from "react-icons/io5";

import { selfData } from "@/config/profile";
import { nasalization } from "@/config/fonts";
import { ContactFormCard } from "@/features/contact/components/ContactFormCard";
import { ContactSocials } from "@/features/contact/components/ContactSocials";

export const Contact = () => {
  const ref = useRef(null);

  return (
    <section
      ref={ref}
      id="contact"
      className="py-24 sm:py-28 max-w-6xl mx-auto relative overflow-hidden scroll-mt-24"
    >
      <div className="px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-14 sm:mb-16">
          <h2
            className={`text-4xl md:text-5xl lg:text-6xl font-semibold mb-5 relative tracking-tight ${nasalization.className}`}
            style={{ color: "hsl(var(--primary))" }}
          >
            Open{" "}
            <span style={{ color: "hsl(var(--foreground) / 0.5)" }}>
              Channel.
            </span>
          </h2>
          <p className="text-base md:text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Open to full-time engineering roles and focused collaborations where
            architecture quality, delivery ownership, and production reliability
            matter.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start px-0 sm:px-4 lg:px-0">
          {/* Contact Form */}
          <ContactFormCard />

          {/* Contact Information */}
          <div className="space-y-12">
            {/* Contact List */}
            <div className="space-y-6">
              <h3
                className="text-base font-semibold tracking-[0.16em] uppercase"
                style={{ color: "hsl(var(--foreground))" }}
              >
                Contact Information
              </h3>
              <ContactList />
            </div>

            {/* Social Links */}
            <div>
              <h3
                className="text-base font-semibold tracking-[0.16em] uppercase mb-6"
                style={{ color: "hsl(var(--foreground))" }}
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

const ContactItem: React.FC<ContactItemProps> = ({
  icon: Icon,
  label,
  value,
  href,
}) => {
  const content = (
    <div className="p-5 rounded-xl transition-all duration-300 hover:bg-white/5 group cursor-pointer border border-white/10 bg-white/[0.02] hover:border-white/20">
      <div className="flex items-start space-x-4">
        <div
          className="p-2.5 rounded-lg mt-0.5 flex-shrink-0"
          style={{ backgroundColor: "hsl(var(--primary) / 0.15)" }}
        >
          <Icon className="w-5 h-5" style={{ color: "hsl(var(--primary))" }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs uppercase tracking-wider text-white/40 mb-2 font-medium">
            {label}
          </p>
          <p className="text-base text-white/85 group-hover:text-primary transition-colors duration-300 break-words">
            {value}
          </p>
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block" aria-label={label}>
        {content}
      </Link>
    );
  }

  return content;
};

const ContactList = () => {
  return (
    <div className="space-y-6">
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
        icon={IoMailOutline}
        label="Response Time"
        value="Typically responds within 24-48 hours"
      />
    </div>
  );
};
