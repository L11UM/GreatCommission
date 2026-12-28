import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleView, ReportView } from "@/components/article-view";
import type { Article, Report } from "@/lib/content";
import { getStaff, sessionClient } from "@/lib/supabase";

type Props = { params: Promise<{ collection: string; id: string }> };

/** Shows an unpublished item the way readers will see it, without its photos. */
export default async function Preview({ params }: Props) {
  const [{ collection, id }, staff, db] = await Promise.all([params, getStaff(), sessionClient()]);
  if (!staff || !db || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const now = new Date().toISOString();
  const bar = <p className="mb-2 border-l-4 border-ochre py-1 pl-4">Preview. This is not public. Photos appear once it is published. <Link className="link" href={`/admin/${collection}/${id}`}>Back to editing</Link></p>;

  if (collection === "articles") {
    const { data } = await db.from("articles").select("*, category:categories(id, slug, name), author:authors(id, name, title, bio)").eq("id", id).maybeSingle();
    if (!data) notFound();
    return <>{bar}<ArticleView article={{ ...data, image: null, publish_at: data.publish_at ?? now } as Article} /></>;
  }
  if (collection === "field-reports" && staff.role !== "contributor") {
    const { data } = await db.from("field_reports").select("*, missionary:missionaries(id, slug, public_name, is_pseudonym, region, summary, is_demo)").eq("id", id).maybeSingle();
    if (!data) notFound();
    return <>{bar}<ReportView report={{ ...data, image: null, photos: [], publish_at: data.publish_at ?? now } as Report} /></>;
  }
  notFound();
}
