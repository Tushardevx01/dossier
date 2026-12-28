import type { IconType } from "react-icons";
import {
  FaDiscord,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa6";

import { LinkPreview } from "@/components/ui/LinkPreview";
import { selfData } from "@/config/profile";
import {
  buildContactSocialLinks,
  type ContactSocialLink,
} from "@/features/contact/config";

const SOCIAL_ICONS: Record<ContactSocialLink["key"], IconType> = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
  twitter: FaTwitter,
  discord: FaDiscord,
  whatsapp: FaWhatsapp,
};

function getSocialSubtitle(key: ContactSocialLink["key"]): string {
  const handles = selfData.socials_username;
  switch (key) {
    case "github":
      return `@${handles.github} — repositories & open source`;
    case "linkedin":
      return `in/${handles.linkedin} — engineering experience`;
    case "instagram":
      return `@${handles.instagram}`;
    case "twitter":
      return `@${handles.twitter}`;
    case "discord":
      return `@${handles.discord}`;
    case "whatsapp":
      return "Direct message";
  }
}

export const ContactSocials = () => {
  const socialLinks = buildContactSocialLinks(selfData.socials_username);

  return (
    <ul className="flex flex-wrap gap-3">
      {socialLinks.map((social) => (
        <ContactSocialItem
          key={social.key}
          Icon={SOCIAL_ICONS[social.key]}
          link={social}
        />
      ))}
    </ul>
  );
};

const ContactSocialItem = ({
  Icon,
  link,
}: {
  Icon: IconType;
  link: ContactSocialLink;
}) => {
  return (
    <li className="flex items-center justify-center">
      <LinkPreview
        href={link.href}
        title={link.label}
        subtitle={getSocialSubtitle(link.key)}
        meta="External"
        external
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground no-underline shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
      >
        <span className="sr-only">Visit {link.label}</span>
        <Icon aria-hidden="true" className="h-5 w-5" />
      </LinkPreview>
    </li>
  );
};
