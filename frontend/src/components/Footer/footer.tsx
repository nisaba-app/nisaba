import Link from "next/link";

export default function Footer() {
  return (
    <footer
      className="mt-auto w-full bg-foreground px-3 pt-8 pb-16"
      role="contentinfo"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-start gap-4 px-6">
        <div>
          <div className="w-25">
            <img src="/NisabaLogo.png" alt="NisabaLogo"></img>
          </div>
          <p className="text-background text-xs">
            {" "}
            42 Madrid Fundación Telefónica. Distrito Telefónica, Edificio Norte
            3, 28050 Madrid
          </p>
          <div className="flex flex-row gap-2">
            <a
              aria-label="Link to Facebook"
              rel="noopener"
              href="https://www.facebook.com"
              target="_blank"
            >
              <img
                src="/facebook.svg"
                role="presentation"
                alt=""
                width="24"
                height="24"
                className="icon-footer"
              ></img>
            </a>
            <a
              aria-label="Link to Instagram"
              rel="noopener"
              href="https://www.instagram.com"
              target="_blank"
            >
              <img
                src="/instagram.svg"
                role="presentation"
                alt=""
                width="24"
                height="24"
                className="icon-footer"
              ></img>
            </a>
            <a
              aria-label="Link to Linkedin"
              rel="noopener"
              href="https://www.linkedin.com"
              target="_blank"
            >
              <img
                src="/linkedin.svg"
                role="presentation"
                alt=""
                width="24"
                height="24"
                className="icon-footer"
              ></img>
            </a>
            <a
              aria-label="Link to Telegram"
              rel="noopener"
              href="https://www.telegram.org"
              target="_blank"
            >
              <img
                src="/telegram.svg"
                role="presentation"
                alt=""
                width="24"
                height="24"
                className="icon-footer"
              ></img>
            </a>
            <a
              aria-label="Link to Tik-tok"
              rel="noopener"
              href="https://www.tiktok.com"
              target="_blank"
            >
              <img
                src="/tik-tok.svg"
                role="presentation"
                alt=""
                width="24"
                height="24"
                className="icon-footer"
              ></img>
            </a>
            <a
              aria-label="Link to X"
              rel="noopener"
              href="https://www.x.com"
              target="_blank"
            >
              <img
                src="/x.svg"
                role="presentation"
                alt=""
                width="24"
                height="24"
                className="icon-footer"
              ></img>
            </a>
            <a
              aria-label="Link to Youtube"
              rel="noopener"
              href="https://www.youtube.com"
              target="_blank"
            >
              <img
                src="/youtube.svg"
                role="presentation"
                alt=""
                width="24"
                height="24"
                className="icon-footer"
              ></img>
            </a>
          </div>
        </div>
        <nav className="text-sm -order-1 sm:order-1">
          <p className="text-background font-bold font-serif uppercase">
            {" "}
            about us{" "}
          </p>
          <hr className="text-white-0"></hr>
          <ul className="list-disc list-inside">
            <li className="text-background font-serif">
              <Link href={"/guidelines"}>Guidelines</Link>
            </li>
            <li className="text-background font-serif">
              <Link href={"/privacy "}>Privacy</Link>
            </li>
            <li className="text-background font-serif">
              <Link href={"/copyright-policy"}>Copyright Policy</Link>
            </li>
            <li className="text-background font-serif">
              <Link href={"/terms-of-service"}>Terms of Service</Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
