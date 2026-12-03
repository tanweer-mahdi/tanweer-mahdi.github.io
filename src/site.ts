// Site-wide settings: name, navigation, languages and social links.

export const SITE = {
  name: 'Shah Mahdi Hasan',
  tagline: 'Forever on the n-th iteration.',
  description: 'Shah Mahdi Hasan: opinionated notes on things I cannot stop thinking about, in English and বাংলা.',
};

// Top navigation. `key` is the keyboard shortcut shown as [K] and handled in Nav.astro.
export const NAV = [
  { label: 'Home', href: '/', key: 'H' },
  { label: 'Archive', href: '/archive/', key: 'X' },
  { label: 'About', href: '/about/', key: 'A' },
] as const;

// Posts are grouped by the language they're written in (the `lang` front matter).
// `slug` is the URL of that language's listing, e.g. /english/.
export const LANGUAGES = {
  en: { label: 'English', slug: 'english' },
  bn: { label: 'বাংলা', slug: 'bangla' },
} as const;

export type Language = keyof typeof LANGUAGES;

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/tanweer-mahdi' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/shahmahdihasan/' },
  { label: 'X', href: 'https://twitter.com/TanweerMHasan1' },
  { label: 'Instagram', href: 'https://www.instagram.com/tanweerhasan/' },
] as const;
