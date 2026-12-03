// Site-wide settings: name, navigation, sections and social links.

export const SITE = {
  name: 'Shah Mahdi Hasan',
  handle: 'smhasan',
  tagline: 'Forever on the n-th iteration.',
  description:
    'Essays and notes by Shah Mahdi Hasan on statistics, signal processing, machine learning and life, in English and বাংলা.',
};

// Top navigation. `key` is the keyboard shortcut shown as [K] and handled in Nav.astro.
export const NAV = [
  { label: 'Home', href: '/', key: 'H' },
  { label: 'About', href: '/about/', key: 'A' },
  { label: 'RSS', href: '/rss.xml', key: 'R' },
] as const;

// Every post belongs to exactly one section; the home page filters by section.
export const SECTIONS = {
  'math-and-tech': { label: 'Math & Tech' },
  bangla: { label: 'বাংলা' },
} as const;

export type Section = keyof typeof SECTIONS;

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/tanweer-mahdi' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/shahmahdihasan/' },
  { label: 'X', href: 'https://twitter.com/TanweerMHasan1' },
  { label: 'Instagram', href: 'https://www.instagram.com/tanweerhasan/' },
] as const;
