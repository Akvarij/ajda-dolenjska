import type { IconName } from '@/lib/icons';

export interface NavItem {
  label: string;
  /** Short label for the page tabs; `label` when not given */
  tabLabel?: string;
  href: string;
  description: string;
  icon: IconName;
  /** Left out of the header and mobile menus only: still on the landing cards, tabs, footer and search */
  inMenu?: false;
}

export interface NavSection {
  key: string;
  label: string;
  href: string;
  /** Intro shown on the section landing page. */
  description: string;
  icon: IconName;
  children: NavItem[];
}

/**
 * The single source of truth for the site structure. The header, mobile menu,
 * footer, section landing pages and breadcrumbs are all generated from this.
 * Order follows the agreed sitemap.
 */
export const nav: NavSection[] = [
  {
    key: 'biodinamika',
    label: 'Biodinamika',
    href: '/biodinamika/',
    icon: 'sprout',
    description:
      'Začnite tukaj. Kratek, razumljiv uvod v biodinamiko za vse, ki se z njo srečujete prvič, in poti za tiste, ki želijo izvedeti več.',
    children: [
      {
        label: 'O biodinamiki',
        href: '/biodinamika/o-biodinamiki/',
        icon: 'sprout',
        description: 'Kaj je biodinamika, od kod izvira in za kaj si biodinamiki prizadevamo.',
      },
      {
        label: 'Pomembne osebnosti',
        href: '/biodinamika/pomembne-osebnosti/',
        tabLabel: 'Osebnosti',
        icon: 'users',
        description: 'Rudolf Steiner, Marija Thun in Meta Vrhunc ter Setveni priročnik Marije Thun.',
      },
      {
        label: 'Preparati',
        href: '/biodinamika/preparati/',
        icon: 'jar',
        description: 'Preparata za škropljenje, kompostni preparati in preparata Marije Thun.',
      },
      {
        label: 'Kompost',
        href: '/biodinamika/kompost/',
        icon: 'leaf',
        description: 'Priprava kompostnega kupa in prepariranje z biodinamičnimi preparati.',
      },
      {
        label: 'Ali lahko nahrani svet?',
        href: '/biodinamika/ali-lahko-nahrani-svet/',
        tabLabel: 'Nahrani svet?',
        inMenu: false,
        icon: 'basket',
        description: 'Kaj kaže 45-letni poskus DOK, ki primerja ekološko, biodinamično in konvencionalno kmetovanje.',
      },
      {
        label: 'Demeter',
        href: '/biodinamika/demeter/',
        inMenu: false,
        icon: 'check',
        description: 'Mednarodna blagovna znamka in certifikat za biodinamične pridelke in izdelke.',
      },
      {
        label: 'Literatura in povezave',
        href: '/biodinamika/literatura/',
        tabLabel: 'Literatura',
        inMenu: false,
        icon: 'book',
        description: 'Knjige o biodinamiki s cenami in priporočene spletne strani.',
      },
    ],
  },
  {
    key: 'drustvo',
    label: 'O društvu',
    href: '/drustvo/',
    icon: 'users',
    description: 'Kdo smo, kako delujemo in kako se nam lahko pridružite.',
    children: [
      {
        label: 'Podatki o društvu',
        href: '/drustvo/o-drustvu/',
        tabLabel: 'Podatki',
        icon: 'info',
        description: 'Kje delujemo, kdo smo in osnovni podatki o društvu.',
      },
      {
        label: 'Namen, cilji in dejavnosti',
        href: '/drustvo/namen-in-cilji/',
        tabLabel: 'Namen',
        inMenu: false,
        icon: 'leaf',
        description: 'Čemu je društvo namenjeno, kaj želi doseči in s čim se ukvarja.',
      },
      {
        label: 'Vodstvo in organizacija',
        href: '/drustvo/vodstvo/',
        tabLabel: 'Vodstvo',
        icon: 'users',
        description: 'Predsednik, podpredsednika, upravni in nadzorni odbor.',
      },
      {
        label: 'Statut društva',
        href: '/drustvo/statut/',
        tabLabel: 'Statut',
        inMenu: false,
        icon: 'file',
        description: 'Temeljni akt društva za prenos.',
      },
      {
        label: 'Zgodovina društva',
        href: '/drustvo/zgodovina/',
        tabLabel: 'Zgodovina',
        icon: 'clock',
        description: 'Prehojena pot društva od ustanovitve leta 2005 do danes.',
      },
      {
        label: 'Pomembne osebnosti društva',
        href: '/drustvo/pomembne-osebnosti/',
        tabLabel: 'Osebnosti',
        inMenu: false,
        icon: 'user',
        description: 'Člani, ki so pomembno prispevali k delu društva.',
      },
      {
        label: 'Povezanost z Zvezo biodinamikov',
        href: '/drustvo/zveza-biodinamikov/',
        tabLabel: 'Zveza',
        inMenu: false,
        icon: 'institution',
        description: 'Poslanstvo in cilji Zveze biodinamikov Slovenije.',
      },
      {
        label: 'Izobraževanje in dogodki',
        href: '/drustvo/izobrazevanje/',
        tabLabel: 'Izobraževanje',
        inMenu: false,
        icon: 'graduation',
        description: 'Osnovni tečaj biodinamike, predavanja, prikazi dobrih praks in ekskurzije.',
      },
      {
        label: 'Kako postati član',
        href: '/drustvo/vclanitev/',
        tabLabel: 'Včlanitev',
        icon: 'heart',
        description: 'Članstvo, članarina in pristopnica v društvo.',
      },
      {
        label: 'Iz življenja društva – fotogalerija',
        href: '/aktualno/fotografije/',
        inMenu: false,
        icon: 'image',
        description: 'Galerije z dogodkov, delavnic, izletov in kmetij.',
      },
      {
        label: 'Članki',
        href: '/aktualno/clanki/',
        inMenu: false,
        icon: 'book',
        description: 'Daljši prispevki o biodinamiki, vrtu in kmetovanju.',
      },
      {
        label: 'Donacije in dohodnina',
        href: '/drustvo/donacije/',
        tabLabel: 'Donacije',
        inMenu: false,
        icon: 'sprout',
        description: 'Kako lahko delu društva namenite do 1 % dohodnine.',
      },
    ],
  },
  {
    key: 'dejavnosti',
    label: 'Dejavnosti',
    href: '/dejavnosti/',
    icon: 'calendar',
    description: 'Dogodki, tečaji, delavnice, izleti in srečanja ter sodelovanje z ustanovami.',
    children: [
      {
        label: 'Dogodki',
        href: '/dejavnosti/dogodki/',
        icon: 'calendar',
        description: 'Koledar vseh prihajajočih dogodkov s prijavo.',
      },
      {
        label: 'Izobraževanja in delavnice',
        href: '/dejavnosti/izobrazevanja-in-delavnice/',
        tabLabel: 'Izobraževanja',
        icon: 'graduation',
        description: 'Tečaji, predavanja in delavnice za začetnike in izkušene.',
      },
      {
        label: 'Izleti in srečanja',
        href: '/dejavnosti/izleti-in-srecanja/',
        icon: 'mountain',
        description: 'Obiski kmetij, izleti in druženja članov.',
      },
      {
        label: 'Kaj ponujamo',
        href: '/dejavnosti/kaj-ponujamo/',
        icon: 'basket',
        description: 'Preparati, pridelki in izdelki ekoloških kmetij ter svetovanje.',
      },
      {
        label: 'Sodelovanje z ustanovami',
        href: '/dejavnosti/sodelovanje-z-ustanovami/',
        tabLabel: 'Ustanove',
        inMenu: false,
        icon: 'institution',
        description: 'Šole, vrtci, občine in organizacije: dobre prakse in ideje za skupne projekte.',
      },
    ],
  },
  {
    key: 'kmetije',
    label: 'Kmetije',
    href: '/kmetije/',
    icon: 'farm',
    description: 'Ekološke kmetije, ki uporabljajo tudi biodinamične metode: kje so, kaj pridelujejo in kako jih kontaktirati.',
    children: [
      {
        label: 'Predstavitev kmetij',
        href: '/kmetije/',
        icon: 'farm',
        description: 'Vsaka kmetija s ponudbo, lokacijo in kontakti.',
      },
      {
        label: 'Zemljevid kmetij',
        href: '/kmetije/zemljevid/',
        icon: 'pin',
        description: 'Poiščite najbližjo kmetijo in zaženite navigacijo.',
      },
    ],
  },
  {
    key: 'aktualno',
    label: 'Aktualno',
    href: '/aktualno/',
    icon: 'newspaper',
    description: 'Novice, članki in fotografije društva.',
    children: [
      {
        label: 'Novice',
        href: '/aktualno/novice/',
        icon: 'newspaper',
        description: 'Kaj se dogaja v društvu in na kmetijah.',
      },
      {
        label: 'Članki',
        href: '/aktualno/clanki/',
        icon: 'book',
        description: 'Daljši prispevki o biodinamiki, vrtu in kmetovanju.',
      },
      {
        label: 'Fotografije',
        href: '/aktualno/fotografije/',
        icon: 'image',
        description: 'Galerije z dogodkov, delavnic in kmetij.',
      },
    ],
  },
  {
    key: 'arhiv',
    label: 'Arhiv',
    href: '/arhiv/',
    icon: 'archive',
    description: 'Gradiva, predavanja, starejše objave in dokumenti društva.',
    children: [
      {
        label: 'Gradiva in predavanja',
        href: '/arhiv/gradiva/',
        icon: 'book',
        description: 'Priročniki, zapiski in predavanja za samostojno učenje.',
      },
      {
        label: 'Arhiv objav',
        href: '/arhiv/objave/',
        icon: 'archive',
        description: 'Starejše novice in članki.',
      },
      {
        label: 'Starejša predavanja',
        href: '/arhiv/predavanja/',
        icon: 'headphones',
        description: 'Predavanja iz preteklih let.',
      },
      {
        label: 'Dokumenti',
        href: '/arhiv/dokumenti/',
        icon: 'file',
        description: 'Statut, poročila in drugi uradni dokumenti.',
      },
    ],
  },
];

/** Links shown in the slim bar above the header and repeated in the footer. */
export const utilityLinks = [
  { label: 'Za člane', href: '/clani/' },
  { label: 'Kontakt', href: '/drustvo/kontakt/' },
  { label: 'E-novice', href: '/drustvo/e-novice/' },
];

export const joinHref = '/drustvo/vclanitev/';
export const newsletterHref = '/drustvo/e-novice/';
export const contactHref = '/drustvo/kontakt/';

export const sectionForPath = (path: string) =>
  nav.find((s) => path === s.href || path.startsWith(s.href));

/** The pastels from the logo; each kind of content keeps one, so colour tells visitors where they are. */
export type Tone = 'yellow' | 'coral' | 'green' | 'blue' | 'olive';

const SECTION_TONES: Record<string, Tone> = {
  biodinamika: 'yellow',
  drustvo: 'olive',
  dejavnosti: 'blue',
  kmetije: 'green',
  aktualno: 'coral',
  arhiv: 'olive',
};

/** Tone of the section a URL sits in (styles: [data-tone] in global.css). */
export const toneFor = (path: string): Tone => SECTION_TONES[sectionForPath(path)?.key ?? ''] ?? 'olive';

/**
 * Find a nav item (or section) by its URL for breadcrumbs. A page belongs to the section its URL
 * sits in, even when another section's menu also links to it (Fotografije and Članki).
 */
export function findNav(path: string): { section?: NavSection; item?: NavItem } {
  const section = sectionForPath(path);
  return { section, item: section?.children.find((c) => c.href === path) };
}

/** The pages a section's header dropdown and mobile group list, in nav order. */
export const menuItemsOf = (section: NavSection): NavItem[] => section.children.filter((c) => c.inMenu !== false);

/**
 * Tabs on a section's own pages: its pages in that section. Pages another section owns (Fotografije
 * and Članki under O društvu) stay on the landing cards, so a tab never leaves the section.
 */
export const sectionTabsFor = (path: string): NavItem[] => {
  const { section, item } = findNav(path);

  if (!section || !item) {
    return [];
  }

  return section.children.filter((c) => c.href.startsWith(section.href));
};

/** Next item in a section, used for the "next step" suggestion on content pages. */
export function nextInSection(path: string): NavItem | undefined {
  const children = sectionForPath(path)?.children ?? [];
  const i = children.findIndex((c) => c.href === path);
  return i >= 0 ? children[i + 1] : undefined;
}
