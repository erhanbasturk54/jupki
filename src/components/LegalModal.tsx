import React from 'react';
import { X } from 'lucide-react';
import type { LangCode } from '../i18n';

export type LegalTab = 'about' | 'privacy' | 'terms' | 'contact';

interface LegalModalProps {
  tab: LegalTab;
  lang: LangCode;
  onClose: () => void;
}

type LegalEntry = { title: string; body: string[] };

const CONTENT: Record<LangCode, Record<LegalTab, LegalEntry>> = {
  tr: {
    about: {
      title: 'Jupki.com Hakkında',
      body: [
        'Jupki; masaüstü, tablet ve mobil tarayıcılarda indirme veya kurulum gerektirmeden anında oynayabileceğin ücretsiz çevrimiçi oyun platformudur.',
        'Özenle seçilmiş 3D WebGL ve HTML5 yarış, aksiyon, nişancı, spor, .io, arcade ve bulmaca oyunlarını hemen oyna; Google ile giriş yaparak favori oyunlarını tüm cihazlarında eşitle.',
      ],
    },
    privacy: {
      title: 'Gizlilik Politikası',
      body: [
        'Jupki oyuncu gizliliğine saygı duyar. Hesap oluşturmadan tüm oyunları ücretsiz oynayabilirsin. Google ile giriş yaptığında yalnızca görünen adın ve favori oyun listen saklanır.',
        'Reklam iş ortakları (GameMonetize ve Google AdSense gibi), geçerli gizlilik yasalarına (KVKK / GDPR / CCPA) uygun şekilde ilgili reklamları sunmak için çerez kullanabilir. Çerez tercihlerini dilediğin zaman tarayıcı ayarlarından yönetebilirsin.',
      ],
    },
    terms: {
      title: 'Kullanım Koşulları',
      body: [
        'Jupki.com üzerindeki tüm oyunlar, lisanslı HTML5 oyun dağıtım ağları aracılığıyla kişisel ve ticari olmayan eğlence amaçlı olarak ücretsiz sunulur.',
        'Kötüye kullanım, otomatik trafik manipülasyonu veya oyun ve reklam akışını bozmaya yönelik girişimler yasaktır.',
      ],
    },
    contact: {
      title: 'Jupki İletişim',
      body: [
        'Hata bildirimi, oyun önerisi veya iş birliği talebin mi var?',
        'Dilediğin zaman hello@jupki.com adresinden bize ulaşabilirsin — oyuncu geri bildirimlerini her gün inceliyoruz.',
      ],
    },
  },
  en: {
    about: {
      title: 'About Jupki.com',
      body: [
        'Jupki is a free online gaming playground designed for instant fun on desktop, tablet, and mobile browsers — with zero downloads or installations.',
        'Play curated 3D WebGL and HTML5 racing, action, shooter, sports, .io, arcade, and puzzle games, and sign in with Google to sync your favorite games across devices.',
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      body: [
        'Jupki respects player privacy. Visitors can play games without creating an account. When you choose to sign in with Google, we store only your public display name and favorite game bookmarks.',
        'Advertising partners (such as GameMonetize and Google AdSense) may use cookies to serve relevant ads in accordance with applicable privacy laws (GDPR / CCPA). You can manage cookie preferences in your browser settings at any time.',
      ],
    },
    terms: {
      title: 'Terms of Use',
      body: [
        'All games on Jupki.com are provided free of charge for personal, non-commercial entertainment via licensed HTML5 game distribution networks.',
        'Abuse, automated traffic manipulation, or attempts to disrupt gameplay or ad delivery are prohibited.',
      ],
    },
    contact: {
      title: 'Contact Jupki',
      body: [
        'Have a bug report, game suggestion, or partnership inquiry?',
        'Reach out anytime via hello@jupki.com — we review player feedback daily.',
      ],
    },
  },
  es: {
    about: {
      title: 'Acerca de Jupki.com',
      body: [
        'Jupki es una plataforma gratuita de juegos online para jugar al instante en PC, tablet y móvil sin descargas ni instalaciones.',
        'Disfruta de juegos 3D WebGL y HTML5 de carreras, acción, disparos, deportes, .io, arcade y puzles, e inicia sesión con Google para sincronizar tus favoritos.',
      ],
    },
    privacy: {
      title: 'Política de Privacidad',
      body: [
        'Jupki respeta tu privacidad. Puedes jugar sin crear una cuenta. Si inicias sesión con Google, solo guardamos tu nombre visible y tus juegos favoritos.',
        'Nuestros socios publicitarios (como GameMonetize y Google AdSense) pueden usar cookies para mostrar anuncios relevantes según el RGPD y la CCPA.',
      ],
    },
    terms: {
      title: 'Términos de Uso',
      body: [
        'Todos los juegos en Jupki.com se ofrecen gratis para entretenimiento personal mediante redes autorizadas de juegos HTML5.',
        'Está prohibido el abuso, el tráfico automatizado o cualquier intento de alterar el juego o los anuncios.',
      ],
    },
    contact: {
      title: 'Contacto Jupki',
      body: [
        '¿Tienes una sugerencia, reporte de error o consulta comercial?',
        'Escríbenos a hello@jupki.com — revisamos los mensajes todos los días.',
      ],
    },
  },
  pt: {
    about: {
      title: 'Sobre o Jupki.com',
      body: [
        'O Jupki é um portal gratuito de jogos online para jogar instantaneamente no PC, tablet ou celular — sem downloads nem instalações.',
        'Jogue títulos 3D WebGL e HTML5 de corrida, ação, tiro, esportes, .io, arcade e puzzle, e entre com o Google para sincronizar seus favoritos.',
      ],
    },
    privacy: {
      title: 'Política de Privacidade',
      body: [
        'O Jupki respeita a sua privacidade. Você pode jogar sem criar conta. Ao entrar com o Google, salvamos apenas seu nome de exibição e seus favoritos.',
        'Parceiros de anúncios (como GameMonetize e Google AdSense) podem usar cookies para exibir anúncios relevantes conforme a LGPD/GDPR.',
      ],
    },
    terms: {
      title: 'Termos de Uso',
      body: [
        'Todos os jogos do Jupki.com são gratuitos para entretenimento pessoal através de redes licenciadas de jogos HTML5.',
        'É proibido qualquer abuso, tráfego automatizado ou tentativa de interferir nos jogos ou anúncios.',
      ],
    },
    contact: {
      title: 'Contato Jupki',
      body: [
        'Tem uma sugestão de jogo, relato de erro ou proposta de parceria?',
        'Fale conosco em hello@jupki.com — respondemos diariamente.',
      ],
    },
  },
  de: {
    about: {
      title: 'Über Jupki.com',
      body: [
        'Jupki ist ein kostenloses Online-Spieleportal für sofortigen Spielspaß auf PC, Tablet und Smartphone — ganz ohne Downloads.',
        'Spiele ausgewählte 3D-WebGL- und HTML5-Spiele aus Rennen, Action, Shooter, Sport, .IO, Arcade und Puzzle und synchronisiere deine Favoriten mit Google.',
      ],
    },
    privacy: {
      title: 'Datenschutz',
      body: [
        'Jupki respektiert deine Privatsphäre. Du kannst alle Spiele ohne Konto spielen. Bei der Google-Anmeldung speichern wir nur deinen Anzeigenamen und deine Favoriten.',
        'Werbepartner (wie GameMonetize und Google AdSense) können Cookies gemäß DSGVO verwenden, um relevante Werbung anzuzeigen.',
      ],
    },
    terms: {
      title: 'Nutzungsbedingungen',
      body: [
        'Alle Spiele auf Jupki.com werden kostenlos zur privaten Unterhaltung über lizenzierte HTML5-Spielenetzwerke bereitgestellt.',
        'Missbrauch, automatisierter Traffic oder Eingriffe in Spiele oder Werbeanzeigen sind untersagt.',
      ],
    },
    contact: {
      title: 'Kontakt',
      body: [
        'Hast du einen Fehler entdeckt, einen Spielwunsch oder eine Kooperationsanfrage?',
        'Schreib uns jederzeit an hello@jupki.com — wir lesen Feedback täglich.',
      ],
    },
  },
  fr: {
    about: {
      title: 'À propos de Jupki.com',
      body: [
        'Jupki est une plateforme gratuite de jeux en ligne pour jouer instantanément sur PC, tablette et mobile — sans téléchargement.',
        'Découvrez des jeux 3D WebGL et HTML5 de course, action, tir, sport, .io, arcade et puzzle, et connectez-vous avec Google pour synchroniser vos favoris.',
      ],
    },
    privacy: {
      title: 'Politique de Confidentialité',
      body: [
        'Jupki respecte votre vie privée. Vous pouvez jouer sans créer de compte. Avec la connexion Google, seuls votre nom affiché et vos favoris sont enregistrés.',
        'Nos partenaires publicitaires (GameMonetize, Google AdSense) peuvent utiliser des cookies conformément au RGPD.',
      ],
    },
    terms: {
      title: 'Conditions d’Utilisation',
      body: [
        'Tous les jeux sur Jupki.com sont fournis gratuitement pour un usage personnel via des réseaux HTML5 agréés.',
        'Tout abus, trafic automatisé ou tentative de perturber les jeux ou les publicités est interdit.',
      ],
    },
    contact: {
      title: 'Contacter Jupki',
      body: [
        'Un bug à signaler, une suggestion de jeu ou une demande de partenariat ?',
        'Écrivez-nous à hello@jupki.com — nous lisons vos retours chaque jour.',
      ],
    },
  },
  it: {
    about: {
      title: 'Chi siamo — Jupki.com',
      body: [
        'Jupki è un portale gratuito di giochi online per giocare subito su PC, tablet e smartphone — senza download né installazioni.',
        'Gioca a titoli 3D WebGL e HTML5 di corse, azione, sparatutto, sport, .io, arcade e puzzle e accedi con Google per salvare i tuoi preferiti.',
      ],
    },
    privacy: {
      title: 'Informativa sulla Privacy',
      body: [
        'Jupki rispetta la tua privacy. Puoi giocare senza creare un account. Accedendo con Google salviamo solo il tuo nome visualizzato e i giochi preferiti.',
        'I partner pubblicitari (come GameMonetize e Google AdSense) possono utilizzare cookie nel rispetto del GDPR.',
      ],
    },
    terms: {
      title: 'Termini di Utilizzo',
      body: [
        'Tutti i giochi su Jupki.com sono gratuiti per uso personale tramite reti HTML5 autorizzate.',
        'Sono vietati abusi, traffico automatizzato o tentativi di interferire con giochi e annunci.',
      ],
    },
    contact: {
      title: 'Contatti Jupki',
      body: [
        'Hai una segnalazione, un suggerimento o una proposta di collaborazione?',
        'Scrivici a hello@jupki.com — leggiamo i messaggi ogni giorno.',
      ],
    },
  },
  ru: {
    about: {
      title: 'О сайте Jupki.com',
      body: [
        'Jupki — бесплатный портал онлайн-игр для мгновенного запуска на ПК, планшете и телефоне без скачивания и установки.',
        'Играйте в 3D WebGL и HTML5 гонки, экшен, шутеры, спорт, .io, аркады и головоломки, а вход через Google сохранит ваши избранные игры.',
      ],
    },
    privacy: {
      title: 'Политика конфиденциальности',
      body: [
        'Jupki уважает вашу приватность: играть можно без регистрации. При входе через Google сохраняются только ваше имя и список избранного.',
        'Рекламные партнёры (GameMonetize, Google AdSense) могут использовать файлы cookie в соответствии с применимыми законами о конфиденциальности.',
      ],
    },
    terms: {
      title: 'Условия использования',
      body: [
        'Все игры на Jupki.com предоставляются бесплатно для личного развлечения через лицензированные HTML5-сети.',
        'Злоупотребления, накрутка трафика и вмешательство в работу игр или рекламы запрещены.',
      ],
    },
    contact: {
      title: 'Контакты Jupki',
      body: [
        'Есть сообщение об ошибке, предложение игры или вопрос о сотрудничестве?',
        'Пишите на hello@jupki.com — мы ежедневно просматриваем обращения игроков.',
      ],
    },
  },
};

export const LegalModal: React.FC<LegalModalProps> = ({ tab, lang, onClose }) => {
  const data = (CONTENT[lang] || CONTENT.en)[tab];
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b1f3a]/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border-4 border-white relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#eef7ff] text-[#17406b] flex items-center justify-center hover:bg-[#dceeff] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <h2 className="font-display text-lg font-bold text-[#123154] mb-3">{data.title}</h2>
        <div className="space-y-3 text-sm font-semibold text-[#476b91] leading-relaxed">
          {data.body.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
};
