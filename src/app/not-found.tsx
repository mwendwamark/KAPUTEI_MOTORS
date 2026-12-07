import type { Metadata } from "next";
import Button from "@/components/Button/Button";
import Container from "@/components/Container/Container";
import Footer from "@/components/Footer/Footer";
import Navbar from "@/components/Navbar/Navbar";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: {
    absolute: "Page not found | Kaputei Motors",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <>
      <Navbar variant="dark-links" pathname="" />
      <main id="main" tabIndex={-1} className={styles.main} data-surface="light">
        <Container>
          <div className={styles.inner}>
            <p className={styles.eyebrow}>404</p>
            <h1 className={styles.title}>Page not found</h1>
            <p className={styles.text}>
              The page you are looking for does not exist or has moved.
            </p>
            <div className={styles.actions}>
              <Button href="/" variant="solid" tone="black">
                Back to home
              </Button>
              <Button href="/cars" variant="outline" tone="black">
                Browse cars
              </Button>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
