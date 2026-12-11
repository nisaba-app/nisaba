// app/terms-of-service/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, {
  type LegalSectionData,
} from "@/components/Legal/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The rules for using ${process.env.NEXT_PUBLIC_PAGE_TITLE}.`,
};

const linkClass = "underline hover:no-underline";

const sections: LegalSectionData[] = [
  {
    id: "acceptance",
    title: "Accepting these terms",
    paragraphs: [
      <>
        By creating an account or using {process.env.NEXT_PUBLIC_PAGE_TITLE},
        you agree to these Terms of Service, our{" "}
        <Link href="/guidelines" className={linkClass}>
          Community Guidelines
        </Link>
        , our{" "}
        <Link href="/privacy" className={linkClass}>
          Privacy Policy
        </Link>
        , and our{" "}
        <Link href="/copyright-policy" className={linkClass}>
          Copyright Policy
        </Link>
        . If you do not agree, please do not use the platform.
      </>,
    ],
  },
  {
    id: "eligibility",
    title: "Who can use the platform",
    paragraphs: [
      `You must be at least 14 years old to use ${process.env.NEXT_PUBLIC_PAGE_TITLE}. By registering, you confirm that the information you give us is accurate and that you are allowed to enter into this agreement.`,
    ],
  },
  {
    id: "account",
    title: "Your account",
    paragraphs: [
      "You are responsible for keeping your login details secure and for everything that happens under your account. Please tell us right away if you think someone has accessed your account without permission.",
      "Each account belongs to one person. Do not share your account or create accounts to get around a suspension or a ban.",
    ],
  },
  {
    id: "your-content",
    title: "Your content",
    paragraphs: [
      <>
        You are responsible for what you post. You keep ownership of your
        content and give us the license described in our{" "}
        <Link href="/copyright-policy" className={linkClass}>
          Copyright Policy
        </Link>{" "}
        so we can show it on the platform.
      </>,
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    paragraphs: [
      <>
        Everything you do on {process.env.NEXT_PUBLIC_PAGE_TITLE} must follow
        our{" "}
        <Link href="/guidelines" className={linkClass}>
          Community Guidelines
        </Link>
        . In addition, you agree not to:
      </>,
    ],
    list: [
      "Use the platform for anything illegal.",
      "Pretend to be another person or organization.",
      "Collect data from the platform with bots, scrapers, or other automated tools without our written permission.",
      "Try to access accounts, systems, or data that you are not authorized to use.",
      "Disrupt or interfere with the operation or security of the platform.",
      "Send spam or unsolicited advertising.",
    ],
  },
  {
    id: "moderation",
    title: "Moderation, suspension, and closing your account",
    paragraphs: [
      "We may remove content, restrict features, or suspend or close accounts that break these terms or our Community Guidelines. When possible, we will explain the reason.",
      "You can delete your account at any time from your account settings.",
    ],
  },
  {
    id: "our-property",
    title: "Our property",
    paragraphs: [
      `The ${process.env.NEXT_PUBLIC_PAGE_TITLE} name, logo, design, and software belong to us or our licensors. We give you a limited, revocable, non-transferable permission to use the platform for personal, non-commercial purposes. You may not copy, modify, or distribute any part of it without our permission.`,
    ],
  },
  {
    id: "third-parties",
    title: "Third-party content and links",
    paragraphs: [
      "The platform may show book information or link to websites provided by third parties. We do not control them and are not responsible for their content or practices.",
    ],
  },
  {
    id: "disclaimer",
    title: "Service availability",
    paragraphs: [
      `We work to keep ${process.env.NEXT_PUBLIC_PAGE_TITLE} running smoothly, but we provide it "as is" and "as available". We cannot promise that it will always be uninterrupted or error-free.`,
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    paragraphs: [
      "To the extent permitted by law, we are not liable for indirect or consequential losses arising from your use of the platform, or for content posted by users. Nothing in these terms limits any liability that cannot be excluded by law, nor the rights you have as a consumer.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    paragraphs: [
      "We may update these terms from time to time. If we make important changes, we will let you know through the platform or by email before they take effect. By continuing to use the platform after the changes take effect, you accept the updated terms.",
    ],
  },
  {
    id: "governing-law",
    title: "Governing law",
    paragraphs: [
      "These terms are governed by Spanish law. If you are a consumer, you keep the mandatory consumer protection rights of the country where you live.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      `Questions about these terms? Write to us at ${process.env.NEXT_PUBLIC_EMAIL_ADDRESS}.`,
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="The basic rules for using the platform, written to be easy to read."
      lastUpdated="November 15, 2016"
      sections={sections}
    />
  );
}
