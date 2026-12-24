'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingCalendar from '@/components/BookingCalendar';
import BookingTimeSlots from '@/components/BookingTimeSlots';
import BookingForm, { BookingFormValues } from '@/components/BookingForm';
import BookingConfirmation from '@/components/BookingConfirmation';
import { getBookingSettings, submitBooking, BookingSettings, BookingResult, SiteSettings, Social } from '@/lib/api';

type BookingStep = 'date' | 'time' | 'form' | 'confirmation';

interface BookingPageClientProps {
  site: SiteSettings;
  social: Social;
}

const STEPS = [
  { key: 'date', label: 'Date', icon: 'solar:calendar-linear' },
  { key: 'time', label: 'Heure', icon: 'solar:clock-circle-linear' },
  { key: 'form', label: 'Infos', icon: 'solar:user-linear' },
  { key: 'confirmation', label: 'Confirmé', icon: 'solar:check-circle-linear' },
] as const;

export default function BookingPageClient({ site, social }: BookingPageClientProps) {
  const [step, setStep] = useState<BookingStep>('date');
  const [settings, setSettings] = useState<BookingSettings | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
  const [clientName, setClientName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loadingSettings, setLoadingSettings] = useState(true);
  // Mode « démo porte-clés NFC » (via ?motif=demo) : copie orientée démo produit.
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setIsDemo(p.get('motif') === 'demo' || p.get('demo') === '1');
  }, []);

  useEffect(() => {
    getBookingSettings()
      .then(setSettings)
      .catch(() => setSettings(null))
      .finally(() => setLoadingSettings(false));
  }, []);

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setStep('time');
  };

  const handleSelectTime = (time: string) => {
    setSelectedTime(time);
    setStep('form');
  };

  const handleSubmitForm = async (data: BookingFormValues) => {
    if (!selectedDate || !selectedTime) return;

    setIsSubmitting(true);
    setError('');

    try {
      const result = await submitBooking({
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phone,
        company: data.company || undefined,
        date: selectedDate,
        time: selectedTime,
        subject: isDemo ? 'Démo porte-clés NFC' : undefined,
      });

      setBookingResult(result);
      setClientName(`${data.firstName} ${data.lastName}`);
      setStep('confirmation');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  // Pas de booking si désactivé ou en chargement
  if (loadingSettings) {
    return (
      <>
        <Navbar />
        <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
          <div className="flex items-center justify-center py-20 gap-3">
            <Icon icon="solar:spinner-bold" className="animate-spin text-accent-2" width={32} />
            <span className="text-encre-2">Chargement...</span>
          </div>
        </main>
        <Footer site={site} social={social} />
      </>
    );
  }

  if (!settings?.enabled) {
    return (
      <>
        <Navbar />
        <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
          <div className="text-center py-20">
            <Icon icon="solar:calendar-minimalistic-linear" className="text-encre-3 mx-auto mb-4" width={64} />
            <h1 className="text-2xl font-bold text-encre mb-4">Prise de rendez-vous indisponible</h1>
            <p className="text-encre-2 mb-6">
              Le système de prise de rendez-vous est temporairement désactivé.
              Contactez-nous directement.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 bouton font-medium rounded-lg transition-opacity"
            >
              Nous contacter
              <Icon icon="solar:arrow-right-linear" width={18} />
            </a>
          </div>
        </main>
        <Footer site={site} social={social} />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left - Info (2 cols) */}
          <div className="lg:col-span-2">
            <h1 className="text-4xl md:text-5xl font-bold text-encre mb-6">
              {isDemo ? (
                <>Voir un porte-clé NFC <span className="titre-couleur">en vrai</span></>
              ) : (
                <>Prendre <span className="titre-couleur">rendez-vous</span></>
              )}
            </h1>
            <p className="text-encre-2 text-lg mb-10">
              {isDemo
                ? 'Une démo en visio : on vous montre un porte-clé fini, le scan NFC en direct, et on répond à vos questions. Sans engagement — choisissez votre créneau.'
                : '30 minutes en visio pour discuter de votre projet. Choisissez un créneau qui vous convient.'}
            </p>

            {/* Avantages */}
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="pave w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon icon="solar:videocamera-record-linear" className="text-accent" width={20} />
                </div>
                <div>
                  <h3 className="text-encre font-medium text-sm">Visioconférence</h3>
                  <p className="text-encre-2 text-sm">Rendez-vous en Google Meet, sans déplacement</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="pave w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon icon="solar:clock-circle-linear" className="text-accent-2" width={20} />
                </div>
                <div>
                  <h3 className="text-encre font-medium text-sm">{isDemo ? 'Démo en direct' : '30 minutes'}</h3>
                  <p className="text-encre-2 text-sm">{isDemo ? 'On vous montre un porte-clé fini et son scan NFC' : 'Un échange efficace et ciblé sur vos besoins'}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="pave w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon icon="solar:check-circle-linear" className="text-accent-3" width={20} />
                </div>
                <div>
                  <h3 className="text-encre font-medium text-sm">Confirmation immédiate</h3>
                  <p className="text-encre-2 text-sm">Email de confirmation + rappel 24h avant</p>
                </div>
              </div>
            </div>

            {/* Stepper (desktop) */}
            <div className="hidden lg:block mt-12">
              <div className="space-y-3">
                {STEPS.map((s, i) => {
                  const isCurrent = i === stepIndex;
                  const isDone = i < stepIndex;
                  return (
                    <div key={s.key} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                        isDone
                          ? 'bg-vert/20 text-accent-3'
                          : isCurrent
                            ? 'pave'
                            : 'bg-voile text-encre-3'
                      }`}>
                        {isDone ? (
                          <Icon icon="solar:check-circle-linear" width={16} />
                        ) : (
                          <Icon icon={s.icon} width={16} />
                        )}
                      </div>
                      <span className={`text-sm font-medium transition-colors ${
                        isCurrent ? 'text-encre' : isDone ? 'text-accent-3' : 'text-encre-3'
                      }`}>
                        {s.label}
                      </span>
                      {i === 0 && selectedDate && (
                        <span className="text-xs text-encre-2 ml-auto">{selectedDate}</span>
                      )}
                      {i === 1 && selectedTime && (
                        <span className="text-xs text-encre-2 ml-auto">{selectedTime}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right - Booking Flow (3 cols) */}
          <div className="lg:col-span-3">
            {/* Stepper mobile */}
            <div className="lg:hidden flex items-center justify-center gap-2 mb-6">
              {STEPS.map((s, i) => (
                <div key={s.key} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all ${
                    i < stepIndex
                      ? 'bg-vert/20 text-accent-3'
                      : i === stepIndex
                        ? 'pave'
                        : 'bg-voile text-encre-3'
                  }`}>
                    {i < stepIndex ? (
                      <Icon icon="solar:check-circle-linear" width={14} />
                    ) : (
                      <Icon icon={s.icon} width={14} />
                    )}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`w-6 h-0.5 ${i < stepIndex ? 'bg-vert/40' : 'bg-voile'}`} />
                  )}
                </div>
              ))}
            </div>

            <div className="carte rounded-2xl p-6 md:p-8">
              {step === 'date' && (
                <BookingCalendar
                  onSelectDate={handleSelectDate}
                  selectedDate={selectedDate}
                  maxAdvanceDays={settings.max_advance_days}
                />
              )}

              {step === 'time' && selectedDate && (
                <BookingTimeSlots
                  date={selectedDate}
                  onSelectTime={handleSelectTime}
                  selectedTime={selectedTime}
                  onBack={() => setStep('date')}
                />
              )}

              {step === 'form' && selectedDate && selectedTime && (
                <BookingForm
                  date={selectedDate}
                  time={selectedTime}
                  duration={settings.duration}
                  onSubmit={handleSubmitForm}
                  onBack={() => setStep('time')}
                  isSubmitting={isSubmitting}
                  error={error}
                />
              )}

              {step === 'confirmation' && bookingResult && (
                <BookingConfirmation
                  booking={bookingResult.booking}
                  clientName={clientName}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer site={site} social={social} />
    </>
  );
}
