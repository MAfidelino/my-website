export interface TattooEbook {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  year: string;
  pages: number;
  fileSizeLabel: string;
  coverUrl: string;
  pdfUrl: string;
  downloadFilename: string;
  description: string;
  topics: string[];
}

export const TATTOO_EBOOKS: TattooEbook[] = [
  {
    id: 'tattoo-copybook-2017',
    title: 'Tattoo Copybook',
    subtitle: 'Tattoo Ideas and Design',
    author: 'Stefano Mazzotti',
    year: '2017',
    pages: 111,
    fileSizeLabel: '21 MB',
    coverUrl: '/assets/ebooks/tattoo_copybook_cover.jpg',
    pdfUrl: '/assets/aistudio/Tattoo_Copybook__Tattoo_ideas_and_design__2017__fbb5062a.pdf',
    downloadFilename: 'Tattoo_Copybook_Tattoo_Ideas_and_Design_2017.pdf',
    description:
      'A classic flash reference copybook packed with ready-to-study linework and shading concepts across traditional, tribal, Japanese, floral, animal, and dark-art themes.',
    topics: [
      'Eagles & Birds',
      'Dragons & Japan',
      'Skulls & Demons',
      'Tigers & Animals',
      'Roses & Flowers',
      'Tribal & Ethnic',
      'Heraldry & Crosses',
      'Hearts, Scrolls & Pirates',
    ],
  },
  {
    id: 'tattoo-world-2011',
    title: 'Tattoo World',
    subtitle: 'Global Tattoo Art & Artists',
    author: 'Marisa Kakoulas & Michael Kaplan',
    year: '2011',
    pages: 393,
    fileSizeLabel: '35 MB',
    coverUrl: '/assets/ebooks/tattoo_world_cover.jpg',
    pdfUrl: '/assets/aistudio/Tattoo_World_f225f101.pdf',
    downloadFilename: 'Tattoo_World_Marisa_Kakoulas_Michael_Kaplan_2011.pdf',
    description:
      'An expansive visual anthology showcasing over 125 tattoo artists and more than a thousand designs organized by style—from Japanese sleeves and blackwork to photorealism and Americana.',
    topics: [
      'Japanese & East Asian',
      'Color Photorealism',
      'Modern Painterly',
      'Black & Gray',
      'Americana',
      'Tribal Blackwork',
      'Biomechanical & Bio-Organic',
      'New School',
    ],
  },
  {
    id: 'planet-ink-2012',
    title: 'Planet Ink',
    subtitle: "The Art and Studios of the World's Top Tattoo Artists",
    author: 'Dale Rio',
    year: '2012',
    pages: 162,
    fileSizeLabel: '31 MB',
    coverUrl: '/assets/ebooks/planet_ink_cover.jpg',
    pdfUrl: '/assets/aistudio/Planet_Ink__The_Art_and_Studios_of_the_World_s_Top_Tattoo_Artists__2012__0833e2b9.pdf',
    downloadFilename: 'Planet_Ink_Worlds_Top_Tattoo_Artists_Dale_Rio_2012.pdf',
    description:
      'An inside look at 20 acclaimed tattooists across the globe—featuring studio photography, artist interviews, indigenous hand-tapping traditions, Japanese sleeves, blackwork, and modern painterly styles.',
    topics: [
      '20 Global Master Artists',
      'Studio Tours & Design',
      'Indigenous Samoan Tatau',
      'Japanese & Neo-Traditional',
      'Blackwork & Tribal Art',
      'Cubism & Painterly Styles',
      'Hand-Tapping Traditions',
      'Artist Interviews & Index',
    ],
  },
];
