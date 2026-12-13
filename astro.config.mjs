import { defineConfig } from 'astro/config';

// Static output, built for the apex domain (served from "/").
export default defineConfig({
  site: 'https://braidandhall.uk',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
