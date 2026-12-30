const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const root = path.join(__dirname, '..');
const themeSrc = path.join(root, 'node_modules/hexo-theme-butterfly/_config.yml');
const out = path.join(root, '_config.butterfly.yml');
const config = yaml.load(fs.readFileSync(themeSrc, 'utf8'));

config.nav.logo = '/img/favicon.svg';
config.nav.display_title = true;
config.nav.display_post_title = true;
config.nav.fixed = false;
config.menu = {
  '首页': '/ || fas fa-home',
  '归档': '/archives/ || fas fa-archive',
  '分类': '/categories/ || fas fa-folder-open',
  '标签': '/tags/ || fas fa-tags',
  '友链': '/flink/ || fas fa-link',
  '关于': '/about/ || fas fa-heart'
};

config.favicon = '/img/favicon.svg';
config.avatar.img = '/img/avatar.jpg';
config.avatar.effect = false;

config.post_meta.page.categories = true;
config.post_meta.page.tags = true;
config.index_post_content.method = 1;
config.index_post_content.length = 200;
config.index_top_img_height = '360px';
config.mask.header = false;

config.footer.owner.since = 2026;
config.footer.custom_text = '由 Hexo 与 Butterfly 驱动 · 托管于 Cloudflare Pages';

config.post_copyright.enable = false;
config.toc.post = true;
config.toc.number = true;
config.toc.expand = false;

config.aside.card_author.description = '记录技术学习、实践与思考';
config.aside.card_author.button.link = 'https://github.com/eternalnan';
config.aside.card_author.button.text = 'GitHub';
config.aside.card_announcement.content = '欢迎来到我的技术笔记，这里记录开发中的学习与实践。';

config.darkmode = {
  enable: true,
  button: true,
  autoChangeMode: 1,
  start: null,
  end: null
};
config.display_mode = 'light';

// 关闭 busuanzi 外部统计，避免加载第三方脚本和失真的访客数
config.busuanzi.site_uv = false;
config.busuanzi.site_pv = false;
config.busuanzi.page_pv = false;

config.inject.head = ['<link rel="stylesheet" href="/css/custom.css">'];

config.search.use = 'local_search';
config.search.placeholder = '搜索文章...';
config.search.local_search.preload = true;
config.search.local_search.top_n_per_article = 1;
config.search.local_search.unescape = true;

config.share.use = '';
config.noticeOutdate.enable = false;
config.mermaid.enable = true;
config.mermaid.code_write = true;

config.CDN.internal_provider = 'local';
config.CDN.third_party_provider = 'local';

fs.writeFileSync(out, '# Butterfly 主题配置（基于 hexo-theme-butterfly 5.7.3 默认配置修改）\n' + yaml.dump(config, { lineWidth: -1 }), 'utf8');
console.log('written', out);