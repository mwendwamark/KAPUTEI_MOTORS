import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import LogoMark from "@/components/Logo/LogoMark";
import { cn } from "@/lib/cn";
import styles from "./auth.module.css";

type AuthShellProps = {
  children: ReactNode;
  image?: {
    src: string;
    alt: string;
  };
};

export default function AuthShell({ children, image }: AuthShellProps) {
  return (
    <div className={cn(styles.page, image && styles.withImage)}>
      {image ? (
        <div className={styles.panel}>
          <Image
            className={styles.image}
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 52vw, 0px"
            loading="lazy"
          />
          <div className={styles.scrim} />
          <div className={styles.panelInner}>
            <div className={styles.panelBrand}>
              <LogoMark size={56} />
              <span>Kaputei Motors</span>
            </div>
            <p className={styles.panelCopy}>Clean cars. Chosen with care.</p>
          </div>
        </div>
      ) : null}

      <main id="main" className={styles.main} tabIndex={-1}>
        <div className={styles.inner}>
          <div className={cn(styles.brand, image && styles.brandMobile)}>
            <LogoMark size={44} />
            <span>Kaputei Motors</span>
          </div>

          {children}

          <p className={styles.back}>
            <Link href="/">Back to website</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
