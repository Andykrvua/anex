// Builds title and description of blog listing pages from the blog page settings in the CMS,
// prefixed with what makes the page unique (country or category name, page number)
export const blogSeoContent = (blogSettings, prefix = []) => {
  const { title, description } = blogSettings?.translations?.[0] || {};
  if (!title) return null;
  const parts = prefix.filter(Boolean);
  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  return {
    translations: [
      {
        title: capitalize([...parts, title].join(' – ')),
        description: description ? capitalize([...parts, description].join(' – ')) : '',
      },
    ],
  };
};
