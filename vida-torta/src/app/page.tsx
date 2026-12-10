import Jogo from "@/ui/Jogo";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <Jogo />
    </main>
  );
}
