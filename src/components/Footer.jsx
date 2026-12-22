import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, Instagram, Mail, MessageCircle } from 'lucide-react';
import ShieldMark from './ShieldMark.jsx';

const EMAIL_ADDRESS = 'imgavirufdo@gmail.com';
const EMAIL_COMPOSE_URL =
  'https://mail.google.com/mail/?view=cm&fs=1&to=imgavirufdo@gmail.com&su=AEGIS%20Digital%20Resilience';

const QUICK_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'threat-lab', label: 'Threat Lab' },
  { id: 'defense', label: 'Defense' },
  { id: 'wellbeing', label: 'Wellbeing' },
  { id: 'community', label: 'Community' },
];

export default function Footer({ onJumpToSection }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = EMAIL_ADDRESS;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
    }
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="no-print relative z-10 border-t border-[#232328] bg-[#0A0A0B]/92 backdrop-blur-xl">
      <div className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-[#FF4D00]/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-12 pb-8 sm:pt-14 sm:pb-9">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-10 border-b border-[#232328]/90">
          <div className="space-y-5 max-w-md">
            <button
              type="button"
              onClick={scrollToTop}
              className="flex items-center gap-3 group"
            >
              <span className="relative flex items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-[#FF4D00]/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <ShieldMark className="w-9 h-9 relative transition-transform duration-300 group-hover:scale-105" />
              </span>
              <span className="flex flex-col leading-none text-left">
                <span className="font-display font-bold tracking-[0.22em] text-[16px] text-[#F4F4F5]">
                  AEGIS
                </span>
                <span className="font-mono text-[9.5px] tracking-[0.22em] text-[#8A8A93] uppercase mt-1">
                  Digital Resilience Lab
                </span>
              </span>
            </button>

            <p className="text-[15px] text-[#8A8A93] leading-relaxed">
              Stay sharp. Stay resilient online.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://wa.me/94719537757"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-4 py-2 rounded-full aegis-glass border border-[#232328] hover:border-[#FF4D00]/55 text-[12.5px] font-medium text-[#F4F4F5]/90 hover:text-[#F4F4F5] transition-all duration-200 hover:shadow-[0_0_20px_rgba(255,77,0,0.2)]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#FF4D00] transition-transform duration-200 group-hover:scale-110" />
                <span>WhatsApp</span>
              </a>

              <div className="inline-flex items-center gap-1.5">
                <a
                  href={EMAIL_COMPOSE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 px-4 py-2 rounded-full aegis-glass border border-[#232328] hover:border-[#FF4D00]/55 text-[12.5px] font-medium text-[#F4F4F5]/90 hover:text-[#F4F4F5] transition-all duration-200 hover:shadow-[0_0_20px_rgba(255,77,0,0.2)]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#FF4D00] transition-transform duration-200 group-hover:scale-110" />
                  <span>Email</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={copied ? 'Email copied' : 'Copy email address'}
                  title={copied ? 'Copied' : `Copy ${EMAIL_ADDRESS}`}
                  className={`inline-flex items-center gap-1.5 h-[36px] px-2.5 rounded-full aegis-glass border text-[11px] font-mono transition-all duration-200 ${
                    copied
                      ? 'border-[#FF4D00]/65 text-[#FF7A3D] shadow-[0_0_16px_rgba(255,77,0,0.25)]'
                      : 'border-[#232328] text-[#8A8A93] hover:text-[#F4F4F5] hover:border-[#FF4D00]/55'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#FF4D00]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <a
                href="https://www.instagram.com/gaviya_fdo/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-4 py-2 rounded-full aegis-glass border border-[#232328] hover:border-[#FF4D00]/55 text-[12.5px] font-medium text-[#F4F4F5]/90 hover:text-[#F4F4F5] transition-all duration-200 hover:shadow-[0_0_20px_rgba(255,77,0,0.2)]"
              >
                <Instagram className="w-3.5 h-3.5 text-[#FF4D00] transition-transform duration-200 group-hover:scale-110" />
                <span>Instagram</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-5">
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2.5">
              {QUICK_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onJumpToSection(link.id)}
                  className="text-[13.5px] font-medium text-[#8A8A93] hover:text-[#F4F4F5] transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2 px-4.5 py-2.5 rounded-full bg-[#141416] hover:bg-[#1C1C22] border border-[#232328] hover:border-[#FF4D00]/55 text-[12.5px] font-mono tracking-[0.14em] uppercase text-[#F4F4F5] transition-all duration-200"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 text-[#FF4D00] transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px]">
          <p className="text-[#8A8A93]">© 2026 AEGIS Digital Resilience Lab.</p>
          <p className="inline-flex items-center gap-2 text-[#8A8A93]">
            <span>
              Designed &amp; Developed by{' '}
              <span className="text-[#F4F4F5] font-medium">Gaviru Fernando</span>
            </span>
            <span
              className="w-2 h-2 rounded-full bg-[#FF4D00] shadow-[0_0_10px_rgba(255,77,0,0.9)] shrink-0"
              aria-hidden="true"
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
