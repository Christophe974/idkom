import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import Tchat from "@/components/tchat/Tchat";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Agence événementielle à Montbéliard : animations et séminaires | iDkom",
    template: "%s | iDkom",
  },
  description: "Agence événementielle à Montbéliard : animations de séminaires, soirées d'entreprise, team building et assemblées générales, à Belfort, Besançon et Mulhouse. 30 ans de terrain, 600+ projets.",
  keywords: ["agence événementielle Montbéliard", "agence communication Montbéliard", "animation séminaire entreprise", "soirée d'entreprise", "team building", "animation assemblée générale", "agence événementielle Besançon", "animation entreprise Belfort", "bar à goodies", "Franche-Comté", "iDkom"],
  authors: [{ name: "iDkom" }],
  metadataBase: new URL("https://www.idkom.fr"),
  // Ni titre ni description ici : chaque page reprend les siens. Les écrire ici faisait
  // passer toutes les pages partagées sur LinkedIn ou Facebook pour la page d'accueil.
  // « ./ » = l'adresse de la page affichée.
  openGraph: {
    url: "./",
    siteName: "iDkom",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://www.idkom.fr",
    languages: { 'fr': 'https://www.idkom.fr' },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.idkom.fr/#organization",
      name: "iDkom",
      alternateName: "iDkom - L'Atelier Phygital",
      url: "https://www.idkom.fr",
      logo: "https://www.idkom.fr/images/idkom-favicon.svg",
      description:
        "Agence événementielle à Montbéliard : animations de séminaires et de soirées d'entreprise, team building, assemblées générales, stands BeMatrix, en Franche-Comté et partout en France.",
      foundingDate: "1996",
      sameAs: [
        "https://www.instagram.com/idkom_atelier_phygital/",
        "https://www.linkedin.com/company/agenceidkom/",
        "https://www.facebook.com/idkom.agence",
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://www.idkom.fr/#localbusiness",
      name: "iDkom – Agence événementielle (animations, séminaires, stands)",
      image: "https://www.idkom.fr/images/idkom-favicon.svg",
      url: "https://www.idkom.fr",
      telephone: "+33637754064",
      email: "contact@idkom.fr",
      address: {
        "@type": "PostalAddress",
        streetAddress: "ZA La Preusse",
        addressLocality: "Brevilliers",
        postalCode: "70400",
        addressRegion: "Franche-Comté",
        addressCountry: "FR",
      },
      geo: {
        "@type": "GeoCoordinates",
        // Zone artisanale de la Preusse (géoportail et OpenStreetMap concordent).
        latitude: 47.5894,
        longitude: 6.793,
      },
      areaServed: [
        { "@type": "City", name: "Besançon" },
        { "@type": "City", name: "Belfort" },
        { "@type": "City", name: "Montbéliard" },
        { "@type": "City", name: "Mulhouse" },
        { "@type": "City", name: "Strasbourg" },
        { "@type": "City", name: "Lyon" },
        { "@type": "AdministrativeArea", name: "Franche-Comté" },
        { "@type": "AdministrativeArea", name: "Grand Est" },
        { "@type": "Country", name: "France" },
      ],
      priceRange: "€€",
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
          ],
          opens: "09:00",
          closes: "18:00",
        },
      ],
      // Pas de note ici : Google n'affiche pas d'étoiles pour les avis qu'une entreprise
      // publie sur elle-même, et un nombre écrit en dur devient faux au premier avis reçu.
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body className={`${spaceGrotesk.variable} font-sans antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <CookieConsent />
        <Tchat />
      </body>
    </html>
  );
}
