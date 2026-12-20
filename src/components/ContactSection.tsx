import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { GOOGLE_MAPS_URL, INK_PIERCED_FACEBOOK_URL } from '../data/seedData';
import type { StudioProfile } from '../types/studio';

const LOGO_URL =
  '/assets/aistudio/691081337_2183890882373980_1563575005475859785_n.jpg_4f20d401.png';
const FEDZ_WDS_LOGO_URL = '/assets/aistudio/newloglog__1__fe44f998.png';

interface ContactSectionProps {
  profile: StudioProfile;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
  isAdmin: boolean;
}

export function ContactSection({
  profile,
  onNavigate,
  onOpenAdmin,
  isAdmin,
}: ContactSectionProps) {
  return (
    <>
      <section id="contact" className="section-veil border-b border-[#26262C] py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-[#A6A39D]">
              Contact Us
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase italic tracking-[0.01em] text-[#F3F1ED]"
              style={{ textWrap: 'balance' }}
            >
              Visit{' '}
              <span className="chicano-brand not-italic inline-block py-1">
                {profile.studioName.toUpperCase()}
              </span>
            </h2>
            <p className="text-sm text-[#A6A39D] leading-relaxed max-w-[44ch]">
              Located at Naia Park, Pasay City. Reserve online or message Marlo Fidelino Guatno for
              custom tattoos and Bhea Marie Belocura (Ink & Pierced) for body piercings.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={profile.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-black/80 border border-[#26262C] hover:border-white text-xs font-medium text-[#F3F1ED] transition-colors"
              >
                Marlo · Tattoos FB
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A6A39D]" />
              </a>
              <a
                href={INK_PIERCED_FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-black/80 border border-[#26262C] hover:border-white text-xs font-medium text-[#F3F1ED] transition-colors"
              >
                Ink & Pierced FB
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A6A39D]" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 border-t lg:border-t-0 lg:border-l border-[#26262C] pt-8 lg:pt-0 lg:pl-12">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs text-[#A6A39D]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Studio Location</span>
              </div>
              <p className="text-sm text-[#F3F1ED] font-medium">{profile.address}</p>
              <p className="text-xs text-[#A6A39D]">{profile.city}</p>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3F1ED] hover:text-white border-b border-[#3F3F46] hover:border-white pb-0.5 transition-colors"
              >
                Open in Google Maps
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs text-[#A6A39D]">
                <Clock className="w-3.5 h-3.5" />
                <span>Studio Hours</span>
              </div>
              <p className="text-sm text-[#F3F1ED] font-medium">{profile.hoursText}</p>
              <p className="text-xs text-[#A6A39D]">Mon · By special arrangement</p>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs text-[#A6A39D]">
                <Phone className="w-3.5 h-3.5" />
                <span>Phone</span>
              </div>
              <p className="text-sm font-mono-tabular font-semibold text-[#E02826]">
                {profile.phone}
              </p>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs text-[#A6A39D]">
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </div>
              <p className="text-sm text-[#F3F1ED] break-all">{profile.email}</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-transparent py-10">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#A6A39D]">
          <div className="flex flex-wrap items-center gap-3.5">
            <img
              src={LOGO_URL}
              alt="Guatyes 1996 Tattoo Ink logo"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <span className="chicano-brand text-xl leading-none py-0.5">
              {profile.studioName.toUpperCase()}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              © <span className="text-[#E02826]">{new Date().getFullYear()}</span>{' '}
              {profile.studioName} · Naia Park, Pasay City
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Book Online
            </button>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Google Maps
            </a>
            <a
              href={profile.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Marlo FB
            </a>
            <a
              href={INK_PIERCED_FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Ink & Pierced FB
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#F3F1ED] hover:text-white transition-colors cursor-pointer"
            >
              {isAdmin ? 'Admin Dashboard' : 'Staff Admin'}
            </button>
          </div>
        </div>

        {/* Website Creator Credit */}
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 mt-8 pt-6 border-t border-[#1F1F24] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A6A39D]">
          <div className="flex items-center gap-3.5">
            <img
              src={FEDZ_WDS_LOGO_URL}
              alt="Fedz WDS — Web Development Services logo"
              className="w-11 h-11 rounded-sm bg-white p-0.5 object-contain shrink-0"
            />
            <div className="space-y-0.5">
              <p className="text-[#F3F1ED]">
                This website was created by <span className="font-semibold">Fedz WDS</span>
              </p>
              <a
                href="mailto:fedzwds@gmail.com"
                className="inline-flex items-center gap-1.5 text-[#A6A39D] hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>fedzwds@gmail.com</span>
              </a>
            </div>
          </div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#73737A]">
            DOH-Certified Tattoo Studio · Pasay City
          </p>
        </div>
      </footer>
    </>
  );
}
