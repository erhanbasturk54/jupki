import React from 'react';
import { X } from 'lucide-react';

export type LegalTab = 'about' | 'privacy' | 'terms' | 'contact';

interface LegalModalProps {
  tab: LegalTab;
  onClose: () => void;
}

const CONTENT: Record<LegalTab, { title: string; body: string[] }> = {
  about: {
    title: 'About Jupki.com',
    body: [
      'Jupki is a free online gaming playground designed for instant fun on desktop, tablet, and mobile browsers — with zero downloads or installations.',
      'Play original arcade, puzzle, reflex, and action games, compete on global leaderboards, bookmark your favorite titles, and discover community HTML5 games from creators worldwide.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Jupki respects player privacy. Visitors can play games without creating an account. When you choose to sign in with Google, we store only your public display name, high scores, favorite game bookmarks, and games you publish.',
      'Advertising partners (such as Google AdSense or HTML5 game ad networks) may use cookies to serve relevant ads in accordance with applicable privacy laws (GDPR / CCPA). You can manage cookie preferences in your browser settings at any time.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    body: [
      'All games on Jupki.com are provided free of charge for personal, non-commercial entertainment. By submitting a community HTML5 game link, you confirm that you have the right to share and embed that game.',
      'Abuse, automated score manipulation, or malicious embed URLs are prohibited and may be removed without notice.',
    ],
  },
  contact: {
    title: 'Contact Jupki',
    body: [
      'Have a game you want featured, a bug report, or a sponsorship inquiry?',
      'Reach out anytime via hello@jupki.com — we review developer submissions and player feedback daily.',
    ],
  },
};

export const LegalModal: React.FC<LegalModalProps> = ({ tab, onClose }) => {
  const data = CONTENT[tab];
  return (
    <div className="fixed inset-0 z-50 bg-[#0b1f3a]/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border-4 border-white relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#eef7ff] text-[#17406b] flex items-center justify-center hover:bg-[#dceeff] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <h2 className="text-lg font-black text-[#123154] mb-3">{data.title}</h2>
        <div className="space-y-3 text-sm font-semibold text-[#476b91] leading-relaxed">
          {data.body.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
};
