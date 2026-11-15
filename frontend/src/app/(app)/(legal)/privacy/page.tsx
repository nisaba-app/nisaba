import type { Metadata } from "next";
import LegalPage, { type LegalSectionData } from "@/components/Legal/Legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How Transcendence collects, uses, and protects your personal data.`,
};

const sections: LegalSectionData[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    paragraphs: [
      `Transcendence is a social platform for readers. This policy explains what personal data we collect, why we collect it, how we use it, and what rights you have over it.`,
      `The data controller is {LEGAL_ENTITY}. You can contact us at {our.web.page@xxxxx.com}.`,
    ],
  },
  {
    id: "data-we-collect",
    title: "Data we collect",
    list: [
      "Account data: your name or username, email address, password (stored in hashed form), and date of birth to verify your age.",
      "Profile and activity: your profile information, reviews, ratings, reading lists, posts, comments, and the clubs you join.",
      "Messages: the direct and group messages you send through the platform.",
      "Technical data: IP address, browser and device type, pages visited, and cookie identifiers.",
      "Communications with us: anything you send us when you contact support or report content.",
    ],
  },
  {
    id: "how-we-use",
    title: "How we use your data",
    list: [
      "To provide the platform, including your account, profile, clubs, and messaging.",
      "To personalize your experience, such as the content you see in your For You feed.",
      "To keep the community safe by moderating content in line with our Community Guidelines.",
      "To send you service emails, such as account confirmations and security notices.",
      "To understand how the platform is used and to improve it.",
      "To comply with our legal obligations.",
    ],
  },
  {
    id: "legal-basis",
    title: "Why we are allowed to use your data",
    paragraphs: [
      "We process your data on the following legal bases under the General Data Protection Regulation (GDPR):",
    ],
    list: [
      "Contract: to provide the service you signed up for.",
      "Legitimate interests: to keep the platform secure, prevent abuse, and improve our service.",
      "Consent: for optional features such as marketing emails or non-essential cookies. You can withdraw your consent at any time.",
      "Legal obligation: when the law requires us to process or keep certain data.",
    ],
  },
  {
    id: "sharing",
    title: "Who we share your data with",
    paragraphs: [
      "We do not sell your personal data.",
      "Public content, such as your profile, posts, reviews, and comments, can be seen by other people. Content shared in private clubs is visible to the members of that club.",
      "We share data with trusted service providers, such as hosting, email delivery, and analytics, who process it on our behalf under contract. We may also disclose data to public authorities when we are legally required to do so.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies",
    paragraphs: [
      "We use essential cookies to keep you logged in and make the platform work. Analytics or other non-essential cookies are only used if you give your consent, and you can change your choice at any time.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep your data",
    paragraphs: [
      "We keep your data while your account is active. When you close your account, we delete or anonymize your personal data, except where we need to keep it to comply with legal obligations or to resolve disputes.",
    ],
  },
  {
    id: "transfers",
    title: "International transfers",
    paragraphs: [
      "If a service provider processes your data outside the European Economic Area, we make sure appropriate safeguards are in place, such as the European Commission's Standard Contractual Clauses.",
    ],
  },
  {
    id: "your-rights",
    title: "Your rights",
    paragraphs: ["You have the right to:"],
    list: [
      "Access the personal data we hold about you.",
      "Correct data that is inaccurate or incomplete.",
      "Request the deletion of your data.",
      "Restrict or object to certain uses of your data.",
      "Receive your data in a portable format.",
      "Withdraw your consent at any time, where processing is based on consent.",
    ],
  },
  {
    id: "exercise-rights",
    title: "How to exercise your rights",
    paragraphs: [
      `Send us an email at {our.web.page@xxxxx.com} and we will reply as soon as possible. If you believe we have not handled your data properly, you can lodge a complaint with the Spanish Data Protection Agency (Agencia Española de Protección de Datos, aepd.es) or with the supervisory authority in your country.`,
    ],
  },
  {
    id: "security",
    title: "Security",
    paragraphs: [
      "We apply technical and organizational measures to protect your data. However, no system is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    id: "children",
    title: "Children",
    paragraphs: [
      `Transcendence is not intended for people under 14 years old. If we learn that we have collected data from someone under that age, we will delete it.`,
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    paragraphs: [
      "We may update this policy from time to time. When we make important changes, we will let you know through the platform or by email. The date at the top of this page shows when it was last updated.",
    ],
  },
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="Your data is yours. Here is how we collect it, use it, and protect it."
      lastUpdated="November 15, 2016"
      sections={sections}
    />
  );
}
