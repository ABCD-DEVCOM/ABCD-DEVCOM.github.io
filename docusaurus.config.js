// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'ABCD Software Documentation',
  tagline: 'Knowledge base',
  favicon: 'img/favicon.png',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://ABCD-DEVCOM.github.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'ABCD-DEVCOM', // Usually your GitHub org/user name.
  projectName: 'ABCD-DEVCOM.github.io', // Usually your repo name.
  deploymentBranch: 'gh-pages',    // Branch onde o site estático ficará (padrão)
  trailingSlash: false,            // Recomendado pelo GitHub Pages
  onBrokenLinks: 'warn',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },
  markdown: {
    mermaid: true,
  },

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'algolia-site-verification', // Confirme se o nome pedido é este
        content: '96027C8806F3B990',
      },
    },
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Define a versão 'current' (o que está na pasta /docs) como a padrão
          lastVersion: 'current',
          versions: {
            current: {
              label: '4.2.0 (next)', 
              path: '',       
              banner: 'none',
            },
            '4.1.0': {
              label: '4.1.0',
              path: '4.1.0',
              banner: 'none',
            },
            '4.0.0': {
              label: '4.0.0',
              path: '4.0.0',
              banner: 'none',
            },
            '3.9': {
              label: '3.9.x',
              path: '3.9',
              banner: 'none',
            },
            '3.7': {
              label: '3.7.x',
              path: '3.7',
              banner: 'none',
            },
            '3.6': {
              label: '3.6.x',
              path: '3.6',
              banner: 'none',
            },
            '3.5': {
              label: '3.5.x',
              path: '3.5',
              banner: 'none',
            },
            '3.4': {
              label: '3.4.x',
              path: '3.4',
              banner: 'none',
            },
            '3.3': {
              label: '3.3.x',
              path: '3.3',
              banner: 'none',
            },
            '3.2': {
              label: '3.2.x',
              path: '3.2',
              banner: 'none',
            },
            '2.0': {
              label: '2.0.x',
              path: '2.0', 
              banner: 'none',
            },
          },

          // Outras configurações visuais úteis
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,

          // Ajuste a URL do botão "Editar esta página" para o seu repositório real
          editUrl: 'https://github.com/ABCD-DEVCOM/ABCD-DEVCOM.github.io/tree/main/',
        },
        blog: {
          blogSidebarCount: 'ALL',
          blogSidebarTitle: 'All posts',
          showReadingTime: true,
          showLastUpdateTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
          // Useful options to enforce blogging best practices
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],
 // themes: ['@docusaurus/theme-search-algolia'],
  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve("@easyops-cn/docusaurus-search-local"),
      {
        hashed: true,
        language: ["pt", "en", "es", "fr", "de", "it", "ru", "ja", "ar", "nl"],
      },
    ],
  ],
  stylesheets: [
    {
      href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css',
      type: 'text/css',
    },
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/docusaurus-social-card.jpg',
      algolia: {
        contextualSearch: false,
        appId: 'AV1I37IPEK',
        indexName: 'docs_abcd',
        apiKey: '32900ef65effb8906fc43597b7376aef',
      },
      navbar: {
        title: '',
        logo: {
          alt: 'ABCD Logo',
          src: 'img/logo_abcd.png',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'left',
            label: 'Start',
          },
        {
        type: 'docsVersionDropdown',
        position: 'right',
        dropdownItemsAfter: [{to: '/versions', label: 'All versions'}],
        dropdownActiveClassDisabled: true,
      },
          {to: '/blog', label: 'Blog', position: 'left'},
          {
            href: 'https://github.com/ABCD-DEVCOM/ABCD-DEVCOM.github.io',
            label: 'GitHub',
            position: 'right',
          },
          {
            type: 'search',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {
                label: 'Tutorial',
                to: '/docs/category/tutorials--how-to',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'ABCD Forums',
                href: 'https://abcd-community.org/forums/',
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'Blog',
                to: '/blog',
              },
              {
                label: 'Development repository',
                href: 'https://github.com/ABCD-DEVCOM/ABCD',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} ABCD Knowledge Base.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
