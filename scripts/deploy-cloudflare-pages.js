'use strict';

const path = require('path');
const { spawn } = require('child_process');

/*
 * 本地 Hexo deployer：把 public/ 上传到 Cloudflare Pages（Wrangler Direct Upload）。
 * 这样 hexo deploy、管理后台的发布中心都使用同一套部署逻辑。
 */
hexo.extend.deployer.register('cfpages', function (args, callback) {
  const projectName = args.projectName || 'eternalnan-tech-notes';
  const branch = args.branch || 'main';
  const publicDir = path.relative(hexo.base_dir, hexo.public_dir || path.join(hexo.base_dir, 'public')) || 'public';
  const child = spawn('npx', ['--yes', 'wrangler@latest', 'pages', 'deploy', publicDir, '--project-name', projectName, '--branch', branch, '--commit-dirty=true'], {
    cwd: hexo.base_dir,
    env: process.env,
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let settled = false;
  const finish = err => {
    if (settled) return;
    settled = true;
    callback(err);
  };
  const log = (chunk, isErr) => {
    const text = chunk.toString().replace(/\x1b\[[0-9;]*m/g, '');
    for (const line of text.split(/\r?\n/)) {
      const t = line.trim();
      if (!t) continue;
      if (isErr) hexo.log.warn('[cfpages] ' + t);
      else hexo.log.info('[cfpages] ' + t);
    }
  };
  child.stdout.on('data', d => log(d, false));
  child.stderr.on('data', d => log(d, true));
  child.on('error', err => finish(err));
  child.on('close', code => {
    if (code === 0) finish();
    else finish(new Error('Cloudflare Pages deploy failed with exit code ' + code));
  });
});
