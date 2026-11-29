/** Renders a JSON-LD <script> for SEO + AI search engines. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Content is server-generated from trusted data.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
