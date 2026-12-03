import HeroSlider from "./HeroSlider";
import { HERO_SLIDES } from "@/data/heroSlides";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section
      className={styles.hero}
      data-surface="dark"
      aria-labelledby="hero-title"
    >
      <HeroSlider slides={HERO_SLIDES}>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowLine} aria-hidden="true" />
          Featured inventory
        </p>
        <h1 id="hero-title" className={styles.title}>
          Clean cars.{" "}
          <br />
          Chosen with care.
        </h1>
      </HeroSlider>
    </section>
  );
}
