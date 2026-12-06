import Link from "next/link";
import Button from "@/components/Button/Button";
import Container from "@/components/Container/Container";
import LogoMark from "@/components/Logo/LogoMark";
import { cn } from "@/lib/cn";
import MobileMenu from "./MobileMenu";
import styles from "./Navbar.module.css";

type NavbarVariant = "light-links" | "dark-links";

type NavbarProps = {
  variant?: NavbarVariant;
  pathname: string;
  className?: string;
};

export const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Inventory", href: "/inventory" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export default function Navbar({
  variant = "dark-links",
  pathname,
  className,
}: NavbarProps) {
  const isLightLinks = variant === "light-links";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        styles.navbar,
        isLightLinks ? styles.lightLinks : styles.darkLinks,
        className,
      )}
      data-surface={isLightLinks ? "dark" : undefined}
    >
      <Container className={styles.inner}>
        <Link
          className={styles.wordmark}
          href="/"
          aria-label="Kaputei Motors home"
        >
          <LogoMark size={44} />
          <span>Kaputei Motors</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary">
          <ul className={styles.links}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  className={styles.link}
                  href={item.href}
                  prefetch={item.href === "/" ? undefined : false}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <div className={styles.desktopCall}>
            <Button
              href="/contact"
              prefetch={false}
              variant="solid"
              tone={isLightLinks ? "white" : "black"}
            >
              Call us
            </Button>
          </div>

          <MobileMenu items={NAV_ITEMS} brandMark={<LogoMark size={44} />} />
        </div>
      </Container>
    </header>
  );
}
