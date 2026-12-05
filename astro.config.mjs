import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
export default defineConfig({
  site: 'https://macg4dave.github.io',
  base: '/TillyOS-Website',
  integrations: [starlight({
    title: 'TillyOS',
    logo: {light:'./src/assets/upstream/logo-light.svg',dark:'./src/assets/upstream/logo-dark.svg',replacesTitle:true},
    favicon: '/TillyOS-Website/art/icon.svg',
    social: [{icon:'github',label:'GitHub',href:'https://github.com/macg4dave/TillyOS'}],
    customCss: ['./src/styles/docs.css'],
    sidebar: [
      {label:'TillyOS',items:[{label:'Product homepage',link:'/TillyOS-Website/'},'docs/download','docs/whats-new','docs/features']},
      {label:'Getting started',items:['docs/devices','docs/devices/magneton','docs/install','docs/faq','docs/support','docs/hardware']},
      {label:'Explore',items:['docs/apps','docs/shellmate','docs/branding']},
      {label:'Development',items:['docs/development','docs/debian-installer','docs/testing','docs/contributing','docs/releasing','docs/rust','docs/slint','docs/magneton-kernel-release','docs/repository-settings','docs/roadmap','docs/changelog']},
    ],
  })],
});
