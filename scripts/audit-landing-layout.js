/* Paste into the landing page's browser console, then await auditLandingLayout().
 * Also usable as a function source in a browser evaluation tool.
 * Checks rendered geometry, not specific CSS declarations. No page mutations.
 */
async function auditLandingLayout() {
  await document.fonts.ready;
  const failures = [];
  let checks = 0;
  const check = (pass, name) => { checks++; if (!pass) failures.push(name); };
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const rect = el => el.getBoundingClientRect();
  const near = (a, b) => Math.abs(a - b) <= 1;
  const edges = (a, b, name) => {
    const x = rect(a), y = rect(b);
    check(near(x.left, y.left) && near(x.right, y.right), name);
  };
  const reference = document.querySelector('.site-header.wrap');
  check(!!reference && !!document.querySelector('.project-grid'), 'Landing page is present');
  if (!reference || !document.querySelector('.project-grid')) return {checks, failures};
  all('.wrap').forEach((el, i) => edges(el, reference, `Container ${i}: outer frame`));
  all('.hero-copy, .practice-copy, .practice > .stack, .contact > .stack').forEach((column, i) => {
    all(':scope > p, :scope > h1, :scope > h2, :scope > .hero-links, :scope > .work-links, :scope > .practice-intro, .practice-intro > p', column)
      .forEach((el, j) => edges(el, column, `Text column ${i}, block ${j}: both edges`));
  });
  all('.project').forEach((card, i) => {
    all('.project-image, .eyebrow, h3, .project-body, .project-body p, .project-domain', card)
      .forEach((el, j) => edges(el, card, `Project ${i}, block ${j}: image/text edges`));
  });
  all('.essay').forEach((card, i) => {
    all(':scope > *, .essay-image img', card).forEach((el, j) => edges(el, card, `Essay ${i}, block ${j}: column edges`));
  });
  // Pair/group by their actual row position, independent of breakpoint values.
  const rows = (selector, parts) => {
    const groups = [];
    all(selector).forEach(card => {
      const group = groups.find(g => near(rect(g[0]).top, rect(card).top));
      if (group) group.push(card); else groups.push([card]);
    });
    groups.filter(g => g.length > 1).forEach((group, i) => parts.forEach(part => {
      const first = rect(group[0].querySelector(part));
      group.slice(1).forEach((card, j) => check(near(first.top, rect(card.querySelector(part)).top), `${selector} row ${i}, peer ${j}: ${part} top`));
    }));
  };
  rows('.project', ['.project-image', '.eyebrow', 'h3', '.project-body', '.project-domain']);
  rows('.essay', ['.eyebrow', 'h3', 'p:not(.eyebrow)', '.text-link']);
  rows('.essay--illustrated', ['.essay-image']);
  const hero = document.querySelector('.hero-copy'), practice = document.querySelector('.practice-copy');
  edges(hero, practice, 'Hero/About: shared column');
  const projects = all('.project');
  all('.section-heading-copy').forEach(group => all(':scope > *', group).forEach(el => edges(el, group, 'Section title/subtitle: shared edges')));
  if (near(rect(projects[0]).top, rect(projects[1]).top)) {
    const headings = all('.projects .section-heading > *');
    headings.forEach((heading, i) => edges(heading, projects[i], `Project section heading ${i}: column edges`));
  } else {
    edges(document.querySelector('.portrait'), reference, 'Stacked portrait: full container width');
  }
  check(document.documentElement.scrollWidth <= innerWidth, 'No horizontal page overflow');
  all('h1, h2, h3, p, .project-domain, .site-nav').forEach((el, i) => check(el.scrollWidth <= el.clientWidth + 1, `Text ${i}: no clipping/overflow`));
  check(all('h1').length === 1, 'One primary heading');
  const ids = all('[id]').map(el => el.id);
  check(new Set(ids).size === ids.length, 'Unique IDs');
  all('a[href^="#"]').forEach(a => check(!!document.getElementById(a.hash.slice(1)), `Anchor ${a.hash} exists`));
  all('[aria-labelledby]').forEach(el => el.getAttribute('aria-labelledby').split(/\s+/).forEach(id => check(!!document.getElementById(id), `Accessible label ${id} exists`)));
  check(document.fonts.check('500 16px "JG Raleway"'), 'Local font loaded');
  for (const img of document.images) {
    // Off-screen lazy images need not load yet. Probe the same URL separately;
    // do not scroll the page or change its loading attributes for the audit.
    const probe = new Image();
    probe.src = img.currentSrc || img.src;
    let timer;
    try {
      await Promise.race([probe.decode(), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Image timeout')), 5000);
      })]);
    } catch { /* Report asset failures below. */ }
    finally { clearTimeout(timer); }
    check(probe.naturalWidth > 0 && !!img.alt, `Image available and described: ${img.getAttribute('src')}`);
  }
  return {viewport: innerWidth, checks, failures};
}
