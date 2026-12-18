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
      {label:'Start here',items:[{label:'TillyOS homepage',link:'/TillyOS-Website/'},{label:'Check compatibility',slug:'docs/devices'},{label:'Magneton device guide',slug:'docs/devices/magneton'},{label:'Download TillyOS',slug:'docs/download'},{label:'Create a USB',slug:'docs/create-usb'},{label:'Installation guide',slug:'docs/install'},{label:'Frequently asked questions',slug:'docs/faq'},{label:'Get help',slug:'docs/support'}]},
      {label:'About TillyOS',items:['docs/features','docs/whats-new','docs/hardware']},
      {label:'Software and artwork',items:['docs/apps','docs/shellmate','docs/branding']},
      {label:'Development',collapsed:true,items:['docs/development','docs/debian-installer','docs/testing','docs/contributing','docs/releasing','docs/rust','docs/slint','docs/magneton-kernel-release','docs/repository-settings','docs/roadmap','docs/changelog']},
    ],
  })],
});
