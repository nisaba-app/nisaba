type Section = {
  id: string;
  title: string;
  body: string;
};

const sections: Section[] = [
  {
    id: "kind",
    title: "Be kind and contribute to a positive atmosphere",

    body: "We want a space where everyone feels comfortable sharing ideas, opinions, and recommendations. Treat others with respect and remember that there's a person on the other end. Whenever you can, try to brighten someone's day.",
  },
  {
    id: "authentic",
    title: "Be authentic, but respectful",
    body: "Didn't like a book? Perfect, tell us why. Your voice makes the community more interesting. However, please judge works on their merits: coordinated negative review campaigns and rating books you haven't read are not allowed. And remember that authors are people too.",
  },
  {
    id: "inclusive",
    title: "Everyone is welcome here",
    body: "Respect people of all backgrounds, ethnicities, religions, genders, gender identities, and sexual orientations, and use inclusive language. Sexist, racist, discriminatory, or derogatory expressions toward any group are not allowed.",
  },
  {
    id: "public-content",
    title: "Appropriate content in public spaces",
    body: "We love a good romance novel, but public posts, quotes, comments, and images must be appropriate for all audiences. If you want to talk about For more explicit content, do so in private clubs or direct messages with consenting adults over 18.",
  },
  {
    id: "give-back",
    title: "Give more than you ask for",
    body: "Trascnedence exists to build community around stories. Keep your posts focused on that goal and avoid spam and unsolicited advertising in posts, comments, and messages.",
  },
];

const harrasementRules: string[] = [
  "Hate speech is not tolerated. Attacking a person or group based on their race, ethnicity, national origin, sex, gender, sexual orientation, religion, disability, or other characteristics will result in the removal of the content.",
  "Do not share other people's private information (phone number, address, etc.) or threaten to do so.",
  "Obscene or pornographic content is not allowed, including links to videos, images, or other media with such content.",
  "Do not promote harassment, ridicule, intimidation, or abuse of anyone. This includes repetitive negative comments that could be considered harassment.",
  "Do not threaten or incite physical violence, or encourage self-harm, suicide, or eating disorders.",
  "Do not promote extremist violence or terrorism.",
  "Do not promote or engage in illegal activities, including the buying and selling of illicit goods or services.",
];

export default async function Guidelines() {
  return (
    <main>
      <header className="container-xxl flex flex-col items-center justify-center h-[200px] gap-4 mb-12 bg-chart-3 w-full">
        <h1 className="uppercase font-serif text-4xl font-bold">
          {" "}
          Community Guidelines
        </h1>
        <div className="items-center justify-between text-center">
          <p className="mt-6 font-serif text-lg leading-relaxed">
            At Transcendence, we believe that each person is the author of their
            own story. That's why we want a community of diverse voices where
            everyone feels included. Everything shared here should be
            respectful, kind, and authentic.
          </p>
          <p className="mt-4 font-serif text-lg leading-relaxed text-center">
            These rules help us maintain a welcoming space for those who love
            stories.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-10 mb-10">
        {sections.map(({ id, title, body }) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id} className="font-serif text-2xl font-bold">
              {title}
            </h2>
            <p className="mt-3 font-serif leading-relaxed">{body}</p>
          </section>
        ))}
      </div>

      <section aria-labelledby="harrasement">
        <h2 id="harrasement" className="font-serif text-2xl font-bold">
          Zero tolerance for harassment
        </h2>
        <p className="mt-3 font-serif leading-relaxed mb-6">
          You can respectfully question ideas, but never attack a person.
          Inappropriate, rude, or aggressive content will be removed
          immediately, as will misinformation or harmful content. If you see
          something that violates these rules, report it. Serious offenders may
          be banned from the platform.
        </p>

        <h3 className="mt-8 font-serif text-lg font-bold">
          Our anti-bullying policy, in detail
        </h3>
        <p className="mt-2 font-serif leading-relaxed">
          Posts, comments, and direct or group messages:
        </p>

        <ul className="mt-4 flex list-disc flex-col gap-3 pl-6 font-serif leading-relaxed">
          {harrasementRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="mt-4 font-serif leading-relaxed mb-20">
          Failure to comply may result in the removal of the content and, in
          serious cases, the revocation of the account.
        </p>
      </section>
    </main>
  );
}
