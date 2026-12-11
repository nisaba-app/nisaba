import LegalPage, {
  type LegalSectionData,
} from "@/components/Legal/legal-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Copyright Policy",
  description: `How ${process.env.NEXT_PUBLIC_PAGE_TITLE} protects the rights of authors and creators`,
};

const sections: LegalSectionData[] = [
  {
    id: "commitment",
    title: "Our commitment to creators",
    paragraphs: [
      `${process.env.NEXT_PUBLIC_PAGE_TITLE} is built around stories, and stories come from people. We respect the intellectual property rights of authors, publishers, and other creators, and we expect our community to do the same.`,
    ],
  },
  {
    id: "your-content",
    title: "Your content",
    paragraphs: [
      `You keep ownership of everything you post on ${process.env.NEXT_PUBLIC_PAGE_TITLE}. By posting, you give us a non-exclusive, worldwide, royalty-free license to host, display, reproduce, and distribute your content on the platform, only as needed to operate and promote the service. This license ends when you delete your content or your account, except for copies that other users have legitimately shared or that we must keep by law.`,
      "Only post content that you created or that you have the right to share.",
    ],
  },
  {
    id: "what-you-can-share",
    title: "What you can share",
    list: [
      "Your own reviews, ratings, discussions, and original writing.",
      "Short quotes from books, used to comment on or discuss them, with credit to the author and the work.",
      "Fan content that you created yourself, as long as it does not copy protected text.",
    ],
  },
  {
    id: "what-you-cannot-share",
    title: "What you cannot share",
    list: [
      "Full chapters, full books, or large excerpts of copyrighted works.",
      "Pirated copies of books or links to places where they can be downloaded.",
      "Scans or photographs of copyrighted pages shared in a way that replaces buying or borrowing the book.",
      "Reviews, posts, or images created by someone else, without their permission.",
    ],
  },
  {
    id: "report",
    title: "How to report copyright infringement",
    paragraphs: [
      `If you believe that something on ${process.env.NEXT_PUBLIC_PAGE_TITLE} infringes your copyright, send a notice to ${process.env.NEXT_PUBLIC_PAGE_TITLE} that includes:`,
    ],
    list: [
      "Your name and contact details.",
      "A description of the copyrighted work you believe has been infringed.",
      "The link (URL) to the content you want us to review.",
      "A statement that you are the rights holder or are authorized to act on their behalf.",
      "A statement that you believe in good faith that the use is not authorized.",
      "A statement that the information in your notice is accurate.",
    ],
  },
  {
    id: "our-response",
    title: "What happens next",
    paragraphs: [
      "When we receive a complete notice, we review it and, if appropriate, remove the content or disable access to it as soon as possible. We will let the person who posted the content know about the removal and the reason for it.",
    ],
  },
  {
    id: "counter-notice",
    title: "If your content was removed by mistake",
    paragraphs: [
      `If you think your content was removed by mistake or that you have the right to use it, you can reply to the removal message or write to ${process.env.NEXT_PUBLIC_EMAIL_ADDRESS}. Tell us which content was removed, why you believe the removal was a mistake, and how we can contact you. We may share your reply with the person who reported the content and, where appropriate, restore the content.`,
    ],
  },
  {
    id: "repeat-infringers",
    title: "Repeat infringers",
    paragraphs: [
      "Accounts that repeatedly infringe the copyright of others may be suspended or permanently closed.",
    ],
  },
  {
    id: "false-claims",
    title: "False reports",
    paragraphs: [
      "Submitting a copyright notice you know to be false or misleading may have legal consequences. If you are unsure whether something infringes your rights, consider getting legal advice first.",
    ],
  },
];

export default function CopyrightPolicyPage() {
  return (
    <LegalPage
      title="Copyright Policy"
      intro="Great stories deserve to be protected. Here is how we respect the work of authors and creators."
      lastUpdated="November 15, 2016"
      sections={sections}
    />
  );
}
