import styles from "./StatTile.module.css";

type StatTileProps = {
  label: string;
  value: string | number;
  note: string;
};

export default function StatTile({ label, value, note }: StatTileProps) {
  return (
    <div className={styles.stat}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      <p className={styles.note}>{note}</p>
    </div>
  );
}
