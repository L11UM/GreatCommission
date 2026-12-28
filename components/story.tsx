import NextImage from "next/image";
import Link from "next/link";
import type { ArticleCard, Image as Photo, ReportCard } from "@/lib/content";
import { articleTypes, type ArticleType, formatDate, reportFormats } from "@/lib/labels";

/** Each kind of article has its own mark, so the difference shows without relying on color. */
const marks: Record<ArticleType, React.ReactNode> = {
  verified_reporting: <path d="M1 1h10v10H1z" fill="currentColor" />,
  organizational_announcement: <path d="M2 2h8v8H2z" fill="none" stroke="currentColor" strokeWidth="2" />,
  opinion: <path d="M6 1l5 5-5 5-5-5z" fill="none" stroke="currentColor" strokeWidth="1.6" />,
  firsthand_account: <circle cx="6" cy="6" r="5" fill="currentColor" />,
};

export function TypeLabel({ type }: { type: ArticleType }) {
  return (
    <span className="inline-flex items-center gap-2 text-[0.93rem] font-semibold text-forest">
      <svg viewBox="0 0 12 12" className="size-2.5 shrink-0" aria-hidden="true">{marks[type]}</svg>
      {articleTypes[type].label}
    </span>
  );
}

export function DemoLabel() {
  return <span className="inline-block bg-ochre px-2 py-0.5 text-[0.85rem] font-semibold text-paper">Demonstration content</span>;
}

export function Labels({ type, demo }: { type: ArticleType; demo: boolean }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <TypeLabel type={type} />
      {demo && <DemoLabel />}
    </p>
  );
}

export function Photograph({ image, sizes, priority, className = "" }: { image: Photo; sizes: string; priority?: boolean; className?: string }) {
  return (
    <figure className={className}>
      <NextImage src={`/media/${image.id}`} alt={image.alt} width={image.width} height={image.height} sizes={sizes} preload={priority} className="h-auto w-full" />
      <figcaption className="mt-2 text-[0.88rem] leading-snug text-soft">
        {image.caption && <>{image.caption} </>}Photo: {image.credit}
      </figcaption>
    </figure>
  );
}

export function ArticleMeta({ article }: { article: ArticleCard }) {
  return (
    <p className="text-[0.93rem] text-soft">
      By {article.author.name}, <time dateTime={article.publish_at}>{formatDate(article.publish_at)}</time>
    </p>
  );
}

/** Where a report comes from, only as precisely as consent allows. */
export const placeOf = (report: { region: string }) => report.region || "Location withheld";

/** One line in the running list of field reports: place first, then the story. */
export function DispatchRow({ report }: { report: ReportCard }) {
  return (
    <li className="grid gap-x-8 gap-y-1 border-t border-rule py-5 md:grid-cols-12">
      <p className="font-serif text-[1.65rem] leading-tight text-forest md:col-span-4">{placeOf(report)}</p>
      <div className="md:col-span-8">
        <h3 className="text-[1.65rem]">
          <Link href={`/field-reports/${report.slug}`} className="headline-link">{report.title}</Link>
        </h3>
        {report.dek && <p className="mt-1.5 max-w-[40rem]">{report.dek}</p>}
        <p className="mt-2 text-[0.93rem] text-soft">
          {reportFormats[report.format]} from {report.missionary.public_name},{" "}
          <time dateTime={report.publish_at}>{formatDate(report.publish_at)}</time>
        </p>
        {report.is_demo && <p className="mt-2"><DemoLabel /></p>}
      </div>
    </li>
  );
}

export function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-y border-rule py-10">
      <h2 className="max-w-[34rem] text-[clamp(1.8rem,3vw,2.5rem)]">{title}</h2>
      <div className="mt-4 max-w-[38rem] space-y-3">{children}</div>
    </div>
  );
}

/** The title block for section pages. */
export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page pt-10 pb-10 md:pt-14">
      <h1 className="text-[length:var(--text-lead)]">{title}</h1>
      {children && <div className="mt-5 max-w-[42rem] text-[1.2rem] leading-relaxed">{children}</div>}
    </div>
  );
}

/** Links to outside organizations, set as a ruled list. */
export function OutsideLinks({ items }: { items: { name: string; url: string; note: string }[] }) {
  return (
    <ul className="border-b border-rule">
      {items.map((item) => (
        <li key={item.url} className="grid gap-x-8 gap-y-1 border-t border-rule py-4 md:grid-cols-12">
          <a href={item.url} rel="noopener" className="link font-serif text-[1.55rem] leading-tight md:col-span-5">{item.name}</a>
          <p className="md:col-span-7">{item.note}</p>
        </li>
      ))}
    </ul>
  );
}
