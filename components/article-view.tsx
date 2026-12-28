import Link from "next/link";
import type { Article, Report } from "@/lib/content";
import { articleTypes, formatDate, reportFormats } from "@/lib/labels";
import { renderMarkdown } from "@/lib/markdown";
import { DemoLabel, Labels, Photograph, placeOf } from "./story";

const Body = ({ source }: { source: string }) => (
  <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }} />
);

// Two side blocks beside the text on wide screens. On phones the byline and source come before the text, and the rest after.
const columns = "mt-10 grid gap-x-12 gap-y-8 border-t border-ink pt-6 md:grid-cols-12 md:grid-rows-[auto_1fr]";
const sideTop = "space-y-5 text-[0.98rem] md:col-span-4 lg:col-span-3";
const main = "md:col-span-8 md:col-start-5 md:row-span-2 md:row-start-1";
const sideBottom = "space-y-6 text-[0.98rem] md:col-span-4 lg:col-span-3";

export function ArticleView({ article, aside }: { article: Article; aside?: React.ReactNode }) {
  return (
    <article className="page pt-10 md:pt-14">
      <header className="max-w-[66rem]">
        <Labels type={article.type} demo={article.is_demo} />
        <h1 className="mt-4 text-[length:var(--text-lead)]">{article.title}</h1>
        {article.dek && <p className="mt-5 max-w-[46rem] text-[1.3rem] leading-relaxed">{article.dek}</p>}
      </header>
      {article.image && <Photograph image={article.image} priority sizes="(min-width: 84rem) 78rem, 100vw" className="mt-10" />}
      <div className={columns}>
        <div className={sideTop}>
          <div>
            <p className="font-semibold">{article.author.name}</p>
            {article.author.title && <p className="text-soft">{article.author.title}</p>}
            <p><time dateTime={article.publish_at}>{formatDate(article.publish_at)}</time></p>
            <p className="mt-1"><Link className="link" href={`/news/category/${article.category.slug}`}>{article.category.name}</Link></p>
          </div>
          {article.source_url && (
            <div>
              <h2 className="font-sans text-base font-semibold leading-normal tracking-normal">Original source</h2>
              <p><a className="link" href={article.source_url} rel="noopener">{article.source_name || article.source_url}</a></p>
            </div>
          )}
        </div>
        <div className={main}>
          <Body source={article.body} />
          {article.author.bio && <p className="mt-10 max-w-[41rem] border-t border-rule pt-4 text-[0.98rem] text-soft">{article.author.bio}</p>}
        </div>
        <aside className={sideBottom}>
          <div>
            <h2 className="font-sans text-base font-semibold leading-normal tracking-normal">{articleTypes[article.type].label}</h2>
            <p>{articleTypes[article.type].meaning} <Link className="link" href="/editorial-standards">How we label stories</Link></p>
          </div>
          {aside}
        </aside>
      </div>
    </article>
  );
}

export function ReportView({ report, aside }: { report: Report; aside?: React.ReactNode }) {
  const { missionary } = report;
  return (
    <article className="page pt-10 md:pt-14">
      <header>
        <p className="font-serif text-[length:var(--text-banner)] font-medium leading-[0.88] tracking-[-0.02em] text-forest">{placeOf(report)}</p>
        <div className="mt-7 border-t-4 border-ink pt-4"><h1 className="max-w-[60rem] text-[length:var(--text-title)]">{report.title}</h1></div>
        {report.dek && <p className="mt-4 max-w-[46rem] text-[1.3rem] leading-relaxed">{report.dek}</p>}
        <div className="mt-5"><Labels type="firsthand_account" demo={report.is_demo} /></div>
      </header>
      {report.image && <Photograph image={report.image} priority sizes="(min-width: 84rem) 78rem, 100vw" className="mt-10" />}
      <div className={columns}>
        <div className={sideTop}>
          <div>
            <p><Link className="link font-semibold" href={`/missionaries/${missionary.slug}`}>{missionary.public_name}</Link></p>
            {missionary.is_pseudonym && <p className="text-soft">Name changed for safety</p>}
            <p><time dateTime={report.publish_at}>{formatDate(report.publish_at)}</time></p>
            <p>{reportFormats[report.format]}</p>
          </div>
        </div>
        <div className={main}><Body source={report.body} /></div>
        <aside className={sideBottom}>
          <div>
            <h2 className="font-sans text-base font-semibold leading-normal tracking-normal">About the location</h2>
            <p>
              {report.region
                ? "We name the region only. Exact places are left out to protect the people involved."
                : "The location is withheld to protect the people involved."}
            </p>
          </div>
          {aside}
        </aside>
      </div>
      {report.photos.length > 0 && (
        <section aria-label="Photographs" className="mt-12 grid items-start gap-x-8 gap-y-12 md:grid-cols-12">
          {report.photos.map((photo, index) => (
            <Photograph
              key={photo.id}
              image={photo}
              sizes={index % 3 === 0 ? "(min-width: 84rem) 78rem, 100vw" : "(min-width: 48rem) 50vw, 100vw"}
              className={index % 3 === 0 ? "md:col-span-12" : index % 3 === 1 ? "md:col-span-7" : "md:col-span-5"}
            />
          ))}
        </section>
      )}
    </article>
  );
}

export function MissionaryHeader({ person }: { person: { public_name: string; is_pseudonym: boolean; region: string; summary: string; is_demo: boolean } }) {
  return (
    <>
      <h1 className="text-[length:var(--text-lead)]">{person.public_name}</h1>
      <p className="mt-3 font-serif text-[1.7rem] leading-tight text-forest">{placeOf(person)}</p>
      {person.is_pseudonym && <p className="mt-3 text-soft">Name changed for safety</p>}
      {person.is_demo && <p className="mt-3"><DemoLabel /></p>}
      {person.summary && <p className="mt-5 max-w-[41rem] text-[1.15rem] leading-relaxed">{person.summary}</p>}
    </>
  );
}
