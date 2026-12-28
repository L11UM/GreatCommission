import Link from "next/link";
import { nations } from "@/lib/nations";

/** The names of the nations as one wall of type. Each leads to its prayer page. */
export function NationsWall() {
  return (
    <ul className="nations">
      {nations.map((nation) => (
        <li key={nation.slug}><Link href={`/pray/${nation.slug}`} prefetch={false}>{nation.name}</Link> </li>
      ))}
    </ul>
  );
}
