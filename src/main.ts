import * as core from '@actions/core';
import * as github from '@actions/github';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { readConfig } from './config';
import type { RawIssue } from './issues';
import { buildWall } from './wall';

type Octokit = ReturnType<typeof github.getOctokit>;

const LABELS = (cfg: { labelWall: string; labelShow: string; labelPin: string }) => [
  { name: cfg.labelWall, color: '1d76db', description: 'Comentario para el muro del perfil' },
  { name: cfg.labelShow, color: '0e8a16', description: 'Aprobado: se muestra en el muro' },
  { name: cfg.labelPin, color: 'fbca04', description: 'Fijado arriba en el muro' },
];

async function ensureLabels(octokit: Octokit, owner: string, repo: string, cfg: Parameters<typeof LABELS>[0]) {
  for (const label of LABELS(cfg)) {
    try {
      await octokit.rest.issues.getLabel({ owner, repo, name: label.name });
    } catch (err: any) {
      if (err?.status !== 404) continue;
      try {
        await octokit.rest.issues.createLabel({ owner, repo, ...label });
        core.info(`Created label "${label.name}"`);
      } catch (e: any) {
        core.warning(`Could not create label "${label.name}" (needs issues: write): ${e?.message ?? e}`);
      }
    }
  }
}

async function commitFile(octokit: Octokit, owner: string, repo: string, path: string, content: string, message: string): Promise<boolean> {
  const ref = process.env.GITHUB_REF?.startsWith('refs/heads/') ? process.env.GITHUB_REF.slice('refs/heads/'.length) : undefined;
  let sha: string | undefined;
  try {
    const res = await octokit.rest.repos.getContent({ owner, repo, path, ref });
    if (!Array.isArray(res.data) && res.data.type === 'file') {
      sha = res.data.sha;
      const current = Buffer.from((res.data as { content: string }).content, 'base64').toString('utf8');
      if (current === content) return false;
    }
  } catch (err: any) {
    if (err?.status !== 404) throw err;
  }
  await octokit.rest.repos.createOrUpdateFileContents({
    owner,
    repo,
    path,
    branch: ref,
    sha,
    message,
    content: Buffer.from(content, 'utf8').toString('base64'),
    committer: { name: 'github-actions[bot]', email: '41898282+github-actions[bot]@users.noreply.github.com' },
  });
  return true;
}

export async function run(): Promise<void> {
  const cfg = readConfig((name) => core.getInput(name), (m) => core.warning(m));
  const token = core.getInput('token') || process.env.GITHUB_TOKEN || '';
  if (!token) throw new Error('No token: pass `token` or keep the default ${{ github.token }}');
  const octokit = github.getOctokit(token);
  const { owner, repo } = github.context.repo;

  await ensureLabels(octokit, owner, repo, cfg);

  const issues = (await octokit.paginate(octokit.rest.issues.listForRepo, {
    owner,
    repo,
    state: 'open',
    labels: `${cfg.labelWall},${cfg.labelShow}`,
    per_page: 100,
  })) as unknown as RawIssue[];
  core.info(`Found ${issues.length} open issues labelled "${cfg.labelWall}" + "${cfg.labelShow}"`);

  const { svg, count } = await buildWall(issues, owner, cfg);
  core.info(`Drawing ${count} comment(s) with template "${cfg.template}" and theme "${cfg.theme}"`);

  const workspace = process.env.GITHUB_WORKSPACE;
  if (workspace) {
    const target = join(workspace, cfg.output);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, svg, 'utf8');
  }

  let committed = false;
  if (cfg.commit) {
    committed = await commitFile(octokit, owner, repo, cfg.output, svg, cfg.commitMessage);
    core.info(committed ? `Committed ${cfg.output}` : `${cfg.output} unchanged, nothing to commit`);
  }
  core.setOutput('path', cfg.output);
  core.setOutput('count', String(count));
  core.setOutput('changed', String(committed));
}

run().catch((err) => core.setFailed(err instanceof Error ? err.message : String(err)));
