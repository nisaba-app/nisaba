// app/guidelines/page.tsx
import type { Metadata } from "next";
import LegalPage, {
  type LegalSectionData,
} from "@/components/Legal/legal-page";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description: `The rules that keep ${process.env.NEXT_PUBLIC_PAGE_TITLE} a kind, authentic, and inclusive community.`,
};

const sections: LegalSectionData[] = [
  {
    id: "kind",
    title: "Be kind and contribute to a positive atmosphere",
    paragraphs: [
      "We want a space where everyone feels comfortable sharing ideas, opinions, and recommendations. Treat others with respect and remember that there's a person on the other end. Whenever you can, try to brighten someone's day.",
    ],
  },
  {
    id: "authentic",
    title: "Be authentic, but respectful",
    paragraphs: [
      "Didn't like a book? Perfect, tell us why. Your voice makes the community more interesting. However, please judge works on their merits: coordinated negative review campaigns and rating books you haven't read are not allowed. And remember that authors are people too.",
    ],
  },
  {
    id: "inclusive",
    title: "Everyone is welcome here",
    paragraphs: [
      "Respect people of all backgrounds, ethnicities, religions, genders, gender identities, and sexual orientations, and use inclusive language. Sexist, racist, discriminatory, or derogatory expressions toward any group are not allowed.",
    ],
  },
  {
    id: "public-content",
    title: "Appropriate content in public spaces",
    paragraphs: [
      "We love a good romance novel, but public posts, quotes, comments, and images must be appropriate for all audiences. If you want to talk about more explicit content, do so in direct messages with consenting adults over 18.",
    ],
  },
  {
    id: "give-back",
    title: "Give more than you ask for",
    paragraphs: [
      `${process.env.NEXT_PUBLIC_PAGE_TITLE} exists to build community around stories. Keep your posts focused on that goal and avoid spam and unsolicited advertising in posts, comments, and messages.`,
    ],
  },
];

const harassmentRules: string[] = [
  "Hate speech is not tolerated. Attacking a person or group based on their race, ethnicity, national origin, sex, gender, sexual orientation, religion, disability, or other characteristics will result in the removal of the content.",
  "Do not share other people's private information (phone number, address, etc.) or threaten to do so.",
  "Obscene or pornographic content is not allowed, including links to videos, images, or other media with such content.",
  "Do not promote harassment, ridicule, intimidation, or abuse of anyone. This includes repetitive negative comments that could be considered harassment.",
  "Do not threaten or incite physical violence, or encourage self-harm, suicide, or eating disorders.",
  "Do not promote extremist violence or terrorism.",
  "Do not promote or engage in illegal activities, including the buying and selling of illicit goods or services.",
];

export default function GuidelinesPage() {
  return (
    <LegalPage
      title="Community Guidelines"
      intro={`At ${process.env.NEXT_PUBLIC_PAGE_TITLE}, we believe that each person is the author of their own story. That's why we want a community of diverse voices where everyone feels included. Everything shared here should be respectful, kind, and authentic. These rules help us maintain a welcoming space for those who love stories.`}
      lastUpdated="November 15, 2016"
      sections={sections}
    >
      <section
        aria-labelledby="harassment"
        className="overflow-hidden rounded-md border border-border bg-card"
      >
        <header className="border-b border-border bg-muted/30 px-4 py-4 sm:px-6">
          <h2
            id="harassment"
            className="m-0 font-eb-garamond text-2xl font-medium leading-snug tracking-normal text-foreground"
          >
            Zero tolerance for harassment
          </h2>
        </header>
        <div className="px-4 py-5 sm:px-6">
          <div className="space-y-4 text-[0.9375rem] leading-7 text-foreground">
            <p>
              You can respectfully question ideas, but never attack a person.
              Inappropriate, rude, or aggressive content will be removed
              immediately, as will misinformation or harmful content. If you see
              something that violates these rules, report it. Serious offenders
              may be banned from the platform.
            </p>

            <h3 className="font-eb-garamond text-lg font-medium leading-snug">
              Our anti-bullying policy, in detail
            </h3>
            <p>Posts, comments, and direct or group messages:</p>

            <ul className="ml-5 list-disc space-y-2 marker:text-muted-foreground">
              {harassmentRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>

            <p>
              Failure to comply may result in the removal of the content and, in
              serious cases, the revocation of the account.
            </p>
          </div>
        </div>
      </section>
    </LegalPage>
  );
}
