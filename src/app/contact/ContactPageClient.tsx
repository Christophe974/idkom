'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { submitContactForm, SiteSettings, Social } from '@/lib/api';

interface ContactPageClientProps {
  site: SiteSettings;
  social: Social;
}

export default function ContactPageClient({ site, social }: ContactPageClientProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    message: '',
  });

  // Formater le prénom : première lettre majuscule, reste minuscule
  const formatFirstName = (value: string) => {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  // Formater le nom : tout en majuscules
  const formatLastName = (value: string) => {
    return value.toUpperCase();
  };
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      await submitContactForm({
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        subject: formData.subject,
        message: formData.message,
        source: 'contact_page',
      });
      setStatus('success');
      setFormData({ firstName: '', lastName: '', email: '', phone: '', company: '', subject: '', message: '' });
    } catch (error) {
      setStatus('error');
      setErrorMessage('Une erreur est survenue. Veuillez réessayer.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Appliquer le formatage automatique pour prénom et nom
    if (name === 'firstName') {
      setFormData({ ...formData, [name]: formatFirstName(value) });
    } else if (name === 'lastName') {
      setFormData({ ...formData, [name]: formatLastName(value) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Format phone for tel: link
  const phoneLink = site.phone.replace(/\s/g, '');

  return (
    <>
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left - Info */}
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-encre mb-6">
              Parlons de votre <span className="titre-couleur">projet</span>
            </h1>
            <p className="text-encre-2 text-lg mb-10">
              Un stand à concevoir ? Un événement à organiser ? Une idée à concrétiser ?
              Discutons-en autour d'un café (virtuel ou non).
            </p>

            {/* Contact Info */}
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="pave w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon icon="solar:phone-calling-linear" className="text-accent" width={24} />
                </div>
                <div>
                  <h3 className="text-encre font-medium mb-1">Téléphone</h3>
                  <a href={`tel:${phoneLink}`} className="text-encre-2 hover:text-encre transition-colors">
                    {site.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="pave w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon icon="solar:letter-linear" className="text-accent-2" width={24} />
                </div>
                <div>
                  <h3 className="text-encre font-medium mb-1">Email</h3>
                  <a href={`mailto:${site.email}`} className="text-encre-2 hover:text-encre transition-colors">
                    {site.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="pave w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon icon="solar:map-point-linear" className="text-accent-3" width={24} />
                </div>
                <div>
                  <h3 className="text-encre font-medium mb-1">Adresse</h3>
                  <p className="text-encre-2">{site.address}</p>
                </div>
              </div>
            </div>

            {/* Booking CTA */}
            <div className="mt-10 p-6 carte rounded-xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl encart flex items-center justify-center flex-shrink-0">
                  <Icon icon="solar:videocamera-record-linear" className="text-accent-2" width={24} />
                </div>
                <div>
                  <h3 className="text-encre font-medium mb-1">Prendre rendez-vous</h3>
                  <p className="text-encre-2 text-sm mb-3">30 min en visio pour discuter de votre projet</p>
                  <Link prefetch={false} href="/rendez-vous" className="text-sm text-accent-2 hover:text-encre transition-colors flex items-center gap-1">
                    Choisir un créneau
                    <Icon icon="solar:arrow-right-linear" width={14} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Social */}
            <div className="mt-10">
              <p className="text-encre-2 text-sm mb-4">Suivez-nous</p>
              <div className="flex gap-4">
                {social.facebook && (
                  <a
                    href={social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-voile flex items-center justify-center text-encre-2 hover:text-encre hover:bg-voile transition-colors"
                  >
                    <Icon icon="mdi:facebook" width={20} />
                  </a>
                )}
                {social.instagram && (
                  <a
                    href={social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-voile flex items-center justify-center text-encre-2 hover:text-encre hover:bg-voile transition-colors"
                  >
                    <Icon icon="mdi:instagram" width={20} />
                  </a>
                )}
                {social.linkedin && (
                  <a
                    href={social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-voile flex items-center justify-center text-encre-2 hover:text-encre hover:bg-voile transition-colors"
                  >
                    <Icon icon="mdi:linkedin" width={20} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right - Form */}
          <div className="carte rounded-2xl p-8">
            {status === 'success' ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-vert/10 flex items-center justify-center mx-auto mb-4">
                  <Icon icon="solar:check-circle-linear" className="text-accent-3" width={32} />
                </div>
                <h2 className="text-2xl font-bold text-encre mb-2">Message envoyé !</h2>
                <p className="text-encre-2 mb-6">Nous vous répondrons dans les plus brefs délais.</p>
                <button
                  onClick={() => setStatus('idle')}
                  className="text-accent-2 hover:text-encre transition-colors"
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-encre-2 mb-2">
                      Prénom *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-voile border border-trait rounded-lg text-encre placeholder-encre-3 focus:outline-none focus:border-aubergine transition-colors"
                      placeholder="Jean-Pierre"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-encre-2 mb-2">
                      Nom *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-voile border border-trait rounded-lg text-encre placeholder-encre-3 focus:outline-none focus:border-aubergine transition-colors uppercase"
                      placeholder="DUPONT"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-encre-2 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-voile border border-trait rounded-lg text-encre placeholder-encre-3 focus:outline-none focus:border-aubergine transition-colors"
                    placeholder="jean.dupont@exemple.fr"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-encre-2 mb-2">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-voile border border-trait rounded-lg text-encre placeholder-encre-3 focus:outline-none focus:border-aubergine transition-colors"
                      placeholder="06 12 34 56 78"
                    />
                  </div>
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-encre-2 mb-2">
                      Entreprise
                    </label>
                    <input
                      type="text"
                      id="company"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-voile border border-trait rounded-lg text-encre placeholder-encre-3 focus:outline-none focus:border-aubergine transition-colors"
                      placeholder="Ma Société"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-encre-2 mb-2">
                    Sujet
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-voile border border-trait rounded-lg text-encre focus:outline-none focus:border-aubergine transition-colors"
                  >
                    <option value="">Sélectionnez un sujet</option>
                    <option value="stand">Stand / Salon professionnel</option>
                    <option value="digital">Solutions digitales</option>
                    <option value="event">Événement</option>
                    <option value="devis">Demande de devis</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-encre-2 mb-2">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full px-4 py-3 bg-voile border border-trait rounded-lg text-encre placeholder-encre-3 focus:outline-none focus:border-aubergine transition-colors resize-none"
                    placeholder="Décrivez votre projet..."
                  />
                </div>

                {status === 'error' && (
                  <div className="px-4 py-3 bg-tomate/10 border border-tomate/20 rounded-lg text-accent text-sm">
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full py-4 px-6 bouton font-medium rounded-lg transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {status === 'loading' ? (
                    <>
                      <Icon icon="solar:spinner-bold" className="animate-spin" width={20} />
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      Envoyer le message
                      <Icon icon="solar:arrow-right-linear" width={20} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer site={site} social={social} />
    </>
  );
}
