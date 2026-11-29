import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <div className="mt-auto">
      <footer
        className="m-(--page-edge-gap) rounded-sm border border-border bg-card py-12 text-card-foreground shadow-xs sm:py-16"
        role="contentinfo"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 sm:flex-row sm:items-start sm:justify-between">
          {/* Brand and social links */}
          <div className="flex max-w-sm flex-col items-start">
            <Link href="/" aria-label="Home">
              <Image
                src="/logo.png"
                width={112}
                height={80}
                alt={`${process.env.NEXT_PUBLIC_PAGE_TITLE} logo`}
                className="w-28 object-contain"
                unoptimized
              />
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              42 Madrid Fundación Telefónica. Distrito Telefónica, Edificio
              Norte 3, 28050 Madrid
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${process.env.NEXT_PUBLIC_PAGE_TITLE} on Facebook`}
                className="flex size-10 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src="/social/facebook.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="icon-footer"
                />
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${process.env.NEXT_PUBLIC_PAGE_TITLE} on Instagram`}
                className="flex size-10 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src="/social/instagram.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="icon-footer"
                />
              </a>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${process.env.NEXT_PUBLIC_PAGE_TITLE} on LinkedIn`}
                className="flex size-10 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src="/social/linkedin.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="icon-footer"
                />
              </a>
              <a
                href="https://www.telegram.org"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${process.env.NEXT_PUBLIC_PAGE_TITLE} on Telegram`}
                className="flex size-10 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src="/social/telegram.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="icon-footer"
                />
              </a>
              <a
                href="https://www.tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${process.env.NEXT_PUBLIC_PAGE_TITLE} on TikTok`}
                className="flex size-10 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src="/social/tik-tok.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="icon-footer"
                />
              </a>
              <a
                href="https://www.x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${process.env.NEXT_PUBLIC_PAGE_TITLE} on X`}
                className="flex size-10 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src="/social/x.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="icon-footer"
                />
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${process.env.NEXT_PUBLIC_PAGE_TITLE} on YouTube`}
                className="flex size-10 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src="/social/youtube.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="icon-footer"
                />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <nav
            className="w-full max-w-xs sm:w-56"
            aria-label="Footer navigation"
          >
            <h2 className="mb-4 text-xl font-serif font-semibold tracking-wider text-card-foreground">
              About us
            </h2>

            <div className="mb-4 h-px w-full bg-border" />

            <ul className="flex list-none flex-col gap-1 p-0">
              <li className="m-0 p-0">
                <Link
                  href="/guidelines"
                  className="flex min-h-10 items-center rounded-md text-sm font-medium text-card-foreground/90 transition-colors hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Guidelines
                </Link>
              </li>
              <li className="m-0 p-0">
                <Link
                  href="/privacy"
                  className="flex min-h-10 items-center rounded-md text-sm font-medium text-card-foreground/90 transition-colors hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Privacy
                </Link>
              </li>
              <li className="m-0 p-0">
                <Link
                  href="/copyright-policy"
                  className="flex min-h-10 items-center rounded-md text-sm font-medium text-card-foreground/90 transition-colors hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Copyright Policy
                </Link>
              </li>
              <li className="m-0 p-0">
                <Link
                  href="/terms-of-service"
                  className="flex min-h-10 items-center rounded-md text-sm font-medium text-card-foreground/90 transition-colors hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
