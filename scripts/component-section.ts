// Keep lab tags and newly created components aligned with the docs sidebar.
export function componentSection(input: string) {
  const tag = input.trim().toLowerCase().replace(/[-_]+/g, ' ');
  let title = 'Components';
  if (['ai', 'ai elements'].includes(tag)) title = 'AI Elements';
  else if (['accordion', 'faq', 'block', 'blocks'].includes(tag)) title = 'Blocks';
  else if (tag.includes('text')) title = 'Text';
  else if (tag.includes('3d')) title = '3D';
  else if (tag.includes('background')) title = 'Backgrounds';
  return { title, folder: title.toLowerCase().replace(/ /g, '-') };
}
