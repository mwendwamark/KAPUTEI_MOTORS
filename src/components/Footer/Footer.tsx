import Link from "next/link";
import Container from "@/components/Container/Container";
import LogoMark from "@/components/Logo/LogoMark";
import styles from "./Footer.module.css";

const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Inventory", href: "/inventory" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer} data-surface="dark">
      <Container>
        <div className={styles.top}>
          <div className={styles.brand}>
            <div className={styles.brandLockup}>
              <LogoMark size={72} />
              <p className={styles.wordmark}>Kaputei Motors</p>
            </div>
            <p className={styles.tagline}>Dealership tagline placeholder.</p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className={styles.column}>
              <h2 className={styles.heading}>{column.title}</h2>
              <ul className={styles.list}>
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      className={styles.link}
                      href={link.href}
                      prefetch={link.href === "/" ? undefined : false}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className={styles.column}>
            <h2 className={styles.heading}>Contact</h2>
            <address className={styles.address}>
              <span>Phone: 0768201893</span>
              <span>Email: info@kaputeimotors.co.ke</span>
              <span>Location: Opposite Strathmore University</span>
            </address>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            &copy; {year} Kaputei Motors. All rights reserved.
          </p>
          <p>Kenya</p>
        </div>
      </Container>
    </footer>
  );
}
