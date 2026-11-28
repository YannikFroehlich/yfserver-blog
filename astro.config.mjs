import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yfserver.de',
  // Code blocks follow the color mode: Shiki only writes --shiki-light/--shiki-dark, Base.astro picks one
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false } },
});
