/** Données lues par Google (JSON-LD). `<` est échappé : une partie des textes vient du CMS. */
export default function DonneesStructurees({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
