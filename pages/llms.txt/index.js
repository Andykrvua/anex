import { getPageSettings } from 'utils/fetch';
import { links } from 'utils/links';
import { server } from 'utils/utils';

// Every text in this file comes from the CMS on each request, so it always matches the admin panel.
// Do not add hard-coded copy here.

const sections = [
  { item: 'all_countries_page', link: links.countries },
  { item: 'alltours_tex_page', link: links.tours },
  { item: 'faq_page', link: links.faq },
  { item: 'reviews_page', link: links.reviews },
];

const contactsFields =
  'translations.schedule_title,translations.schedule_content,translations.address_title,translations.address_content';

const entities = {
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  laquo: '«',
  raquo: '»',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  amp: '&',
};

// Turns a CMS rich text value into a single plain text line
const toText = (value) =>
  (value || '')
    .replace(/<br\s*\/?>|<\/(p|div|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(code))
    .replace(/&([a-z]+);/gi, (match, name) => entities[name] ?? match)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(', ')
    .replace(/, \(/g, ' (');

const getTranslation = (page) => page.data?.translations?.[0] || {};

const labeled = (title, content) => {
  const text = toText(content);
  return text && [toText(title), text].filter(Boolean).join(': ');
};

const LlmsTxt = () => null;

export const getServerSideProps = async ({ res, locale }) => {
  const [mainPage, contactsPage, ...sectionPages] = await Promise.all([
    getPageSettings('main_page', locale, 'translations.title'),
    getPageSettings('contacts_page', locale, contactsFields),
    ...sections.map(({ item }) => getPageSettings(item, locale, 'translations.title')),
  ]);

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');

  if ([mainPage, contactsPage, ...sectionPages].some(({ errors }) => errors)) {
    res.statusCode = 503;
    res.end();
    return { props: {} };
  }

  const baseUrl = `${server}${locale === 'uk' ? '/uk' : ''}`;
  const toLink = (page, link, withDescription = true) => {
    const { title, description } = getTranslation(page);
    if (!title) return '';
    const text = withDescription ? toText(description) : '';
    return `- [${toText(title)}](${baseUrl}${link}/)${text && `: ${text}`}`;
  };

  const main = getTranslation(mainPage);
  const contacts = getTranslation(contactsPage);
  const phones = (contactsPage.data?.phone_numbers || []).map(({ phone_text }) => phone_text);

  const blocks = [
    main.title && `# ${toText(main.title)}`,
    main.description && `> ${toText(main.description)}`,
    labeled(contacts.schedule_title, contacts.schedule_content),
    labeled(contacts.address_title, contacts.address_content),
    [...phones, contactsPage.data?.email].filter(Boolean).join(', '),
    [
      ...sections.map(({ link }, index) => toLink(sectionPages[index], link)),
      // The contact details are already listed above
      toLink(contactsPage, links.contacts, false),
    ]
      .filter(Boolean)
      .join('\n'),
  ];

  res.end(`${blocks.filter(Boolean).join('\n\n')}\n`);

  return { props: {} };
};

export default LlmsTxt;
