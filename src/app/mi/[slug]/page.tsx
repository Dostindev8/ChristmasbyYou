import { Hub } from "@/components/Hub";

export default async function MiNavidad({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Hub slug={slug} />;
}
