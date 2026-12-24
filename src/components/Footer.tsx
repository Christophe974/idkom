import Link from 'next/link';
import Image from 'next/image';
import { FacebookIcon, InstagramIcon, LinkedInIcon } from './Icons';

interface FooterMenuItem {
  label: string;
  url: string;
}

interface FooterProps {
  site?: {
    name: string;
    tagline: string;
    description: string;
    address: string;
  };
  social?: {
    linkedin: string;
    instagram: string;
    facebook: string;
  };
  footerServices?: FooterMenuItem[];
  footerLegal?: FooterMenuItem[];
}

export default function Footer({ site, social, footerServices, footerLegal }: FooterProps) {
  const defaultServices = [
    { label: 'Stands BeMatrix', url: '/bematrix' },
    { label: 'Solutions Digitales', url: '/savoir-faire#digital' },
    { label: 'Événementiel', url: '/savoir-faire#events' },
    { label: 'Animations événementielles', url: '/animations-evenementielles' },
  ];

  const defaultLegal = [
    { label: 'Mentions légales', url: '/mentions-legales' },
    { label: 'Confidentialité', url: '/confidentialite' },
  ];

  const services = footerServices && footerServices.length > 0 ? footerServices : defaultServices;
  const legal = footerLegal && footerLegal.length > 0 ? footerLegal : defaultLegal;

  return (
    <footer className="s-nuit relative z-10">
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Link prefetch={false} href="/" className="flex items-center mb-6">
              <Image
                src="/images/logo-2027/logo-fond-sombre.svg"
                alt={site?.name || 'iDkom'}
                width={218}
                height={70}
                unoptimized
                className="h-16 w-auto -ml-2"
              />
            </Link>
            <p className="text-encre-2 max-w-xs leading-relaxed">
              {site?.tagline || "L'Atelier Phygital"}. {site?.description || 'Stands BeMatrix, solutions digitales et événementiel pour les marques ambitieuses depuis 1994.'}
            </p>
            <div className="flex gap-4 mt-6 text-encre-2">
              {social?.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-encre transition-colors"
                  aria-label="Facebook"
                >
                  <FacebookIcon size={20} />
                </a>
              )}
              {social?.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-encre transition-colors"
                  aria-label="Instagram"
                >
                  <InstagramIcon size={20} />
                </a>
              )}
              {social?.linkedin && (
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-encre transition-colors"
                  aria-label="LinkedIn"
                >
                  <LinkedInIcon size={20} />
                </a>
              )}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-encre font-medium mb-4 text-xl">Savoir-faire</h4>
            <ul className="space-y-2.5 text-encre-2">
              {services.map((item) => (
                <li key={item.url}>
                  <Link prefetch={false} href={item.url} className="hover:text-encre transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-encre font-medium mb-4 text-xl">Légal</h4>
            <ul className="space-y-2.5 text-encre-2">
              {legal.map((item) => (
                <li key={item.url}>
                  <Link prefetch={false} href={item.url} className="hover:text-encre transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-trait flex flex-col md:flex-row justify-between items-center text-xs text-encre-2">
          <p>© {new Date().getFullYear()} {site?.name || 'iDkom'} — {site?.tagline || "L'Atelier Phygital"}. Tous droits réservés.</p>
          <p className="mt-2 md:mt-0">{site?.address || 'Franche-Comté, France'} 🇫🇷</p>
        </div>
      </div>
    </footer>
  );
}
