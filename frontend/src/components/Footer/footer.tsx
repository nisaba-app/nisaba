import Link from "next/link";

export default function Footer() {
  return (
    <footer
      className="w-full bg-foreground px-3 pa-t-80 pa-b-32"
      role="contentinfo"
    >
      <div className="container-xxl max-w-6xl mx-auto flex-row flex justify-between place-items-stretch gap-16 px-6">
        <div className="col-12 col-lg-3 d-flex flex-column gap-16 ma-b-64">
          <div className="w-25">
            <img src="/NisabaLogo.png" alt="NisabaLogo"></img>
          </div>
          <p className="text-background text-[8px]">
            {" "}
            42 Madrid Fundación Telefónica. Distrito Telefónica, Edificio Norte
            3, 28050 Madrid
          </p>
          <div className="flex flex-row gap-2">
            <a
              aria-label="Enlace a Facebook"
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
              aria-label="Enlace a Instagram"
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
              aria-label="Enlace a Linkedin"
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
              aria-label="Enlace a Telegram"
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
              aria-label="Enlace a Tik-tok"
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
              aria-label="Enlace a X"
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
              aria-label="Enlace a Youtube"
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
        <nav className="col-20 col-md-10 col-lg-16 d-flex flex-col gap-16 ma-b-32 pa-e-100 ">
          <p className="text-background font-bold font-serif body-sm-sbold uppercase text-[12px]">
            {" "}
            about us{" "}
          </p>
          <hr className="text-white-0"></hr>

          <div className="text-background font-serif body-sm-sbold text-[12px] gap-20">
            <Link href={"/guidelines"}> - Guidelines </Link>
          </div>
          <div className=""></div>
          <div className="text-background font-serif body-sm-sbold text-[12px] gap-20">
            <Link href={"/privacy "}> - Privacy </Link>
          </div>
          <div className=""></div>
          <div className="text-background font-serif body-sm-sbold text-[12px] gap-20">
            <Link href={"/copyright-policy"}> - Copyright Policy </Link>
          </div>
          <div className=""></div>
          <div className="text-background font-serif body-sm-sbold text-[12px] gap-20">
            <Link href={"/terms-of-service"}> - Terms of Service </Link>
          </div>
          <div className=""></div>
        </nav>
      </div>
    </footer>
  );
}
