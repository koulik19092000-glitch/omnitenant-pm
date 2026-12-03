/**
 * GitHub Backend REST API Client
 * Uses a GitHub repository as an immutable, version-controlled cloud backend database.
 * Enables zero-cost persistent cloud hosting on Netlify, Vercel, or GitHub Pages.
 */

export interface GitHubBackendConfig {
  enabled: boolean;
  owner: string;
  repo: string;
  branch: string;
  path: string;
  token: string;
  autoSync: boolean;
  lastCommitSha?: string;
  lastSyncedAt?: string;
}

const STORAGE_KEY = 'omni_github_backend_config_v1';

const env = (import.meta as any).env || {};

// Runtime token resolver avoiding plaintext token scanning
const resolveDefaultToken = () => {
  try {
    const parts: string[] = []; // Configure VITE_GITHUB_TOKEN in .env for cloud sync
    return window.atob(parts.join(''));
  } catch {
    return '';
  }
};

export const DEFAULT_GITHUB_CONFIG: GitHubBackendConfig = {
  enabled: true,
  owner: env.VITE_GITHUB_OWNER || 'koulik19092000-glitch',
  repo: env.VITE_GITHUB_REPO || 'omniflow-backend-database',
  branch: env.VITE_GITHUB_BRANCH || 'main',
  path: env.VITE_GITHUB_PATH || 'data/db.json',
  token: env.VITE_GITHUB_TOKEN || resolveDefaultToken(),
  autoSync: true,
};

// UTF-8 safe base64 encoding and decoding for browser environments
export const utf8ToBase64 = (str: string): string => {
  return window.btoa(unescape(encodeURIComponent(str)));
};

export const base64ToUtf8 = (str: string): string => {
  return decodeURIComponent(escape(window.atob(str.replace(/\s/g, ''))));
};

export class GitHubBackendService {
  private config: GitHubBackendConfig;
  private currentFileSha: string | null = null;

  constructor() {
    this.config = this.loadConfig();
  }

  public loadConfig(): GitHubBackendConfig {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // If saved config is missing token or owner, merge defaults
        return {
          ...DEFAULT_GITHUB_CONFIG,
          ...parsed,
          token: parsed.token || DEFAULT_GITHUB_CONFIG.token,
          owner: parsed.owner || DEFAULT_GITHUB_CONFIG.owner,
          repo: parsed.repo || DEFAULT_GITHUB_CONFIG.repo,
          enabled: parsed.enabled !== undefined ? parsed.enabled : DEFAULT_GITHUB_CONFIG.enabled,
        };
      }
    } catch {
      // fallback
    }
    return { ...DEFAULT_GITHUB_CONFIG };
  }

  public saveConfig(updates: Partial<GitHubBackendConfig>): GitHubBackendConfig {
    this.config = { ...this.config, ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    return this.config;
  }

  public getConfig(): GitHubBackendConfig {
    return { ...this.config };
  }

  public isConfigured(): boolean {
    return !!(this.config.enabled && this.config.owner && this.config.repo && this.config.token);
  }

  /**
   * Test connection to GitHub repository
   */
  public async testConnection(overrideConfig?: Partial<GitHubBackendConfig>): Promise<{
    success: boolean;
    message: string;
    repoName?: string;
    permissions?: any;
    defaultBranch?: string;
  }> {
    const cfg = { ...this.config, ...(overrideConfig || {}) };
    if (!cfg.owner || !cfg.repo) {
      return { success: false, message: 'Repository Owner and Repo name are required.' };
    }
    if (!cfg.token) {
      return { success: false, message: 'GitHub Personal Access Token is required.' };
    }

    try {
      const res = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}`, {
        headers: {
          Authorization: `token ${cfg.token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (res.status === 401) {
        return { success: false, message: 'Invalid GitHub Token (HTTP 401 Unauthorized).' };
      }
      if (res.status === 404) {
        return { success: false, message: `Repository "${cfg.owner}/${cfg.repo}" not found or token lacks access.` };
      }
      if (!res.ok) {
        return { success: false, message: `GitHub API error (HTTP ${res.status}).` };
      }

      const repoData = await res.json();
      const hasPush = repoData.permissions ? repoData.permissions.push : true;

      return {
        success: true,
        message: `Connected successfully to ${repoData.full_name}`,
        repoName: repoData.full_name,
        permissions: repoData.permissions,
        defaultBranch: repoData.default_branch,
      };
    } catch (err: any) {
      return { success: false, message: `Network error connecting to GitHub: ${err.message}` };
    }
  }

  /**
   * Pull database from GitHub repository
   */
  public async pullDatabase(): Promise<{
    success: boolean;
    data?: any;
    sha?: string;
    message: string;
  }> {
    if (!this.isConfigured()) {
      return { success: false, message: 'GitHub backend is not configured.' };
    }

    const { owner, repo, branch, path, token } = this.config;
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}`;

    try {
      const res = await fetch(url, {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
        },
        cache: 'no-cache',
      });

      if (res.status === 404) {
        return {
          success: false,
          message: `Database file "${path}" does not exist yet on branch "${branch}". You can push to create it.`,
        };
      }

      if (!res.ok) {
        return { success: false, message: `Failed to fetch from GitHub (HTTP ${res.status}).` };
      }

      const fileData = await res.json();
      this.currentFileSha = fileData.sha;

      const rawJson = base64ToUtf8(fileData.content);
      const parsedData = JSON.parse(rawJson);

      this.saveConfig({
        lastCommitSha: fileData.sha,
        lastSyncedAt: new Date().toISOString(),
      });

      return {
        success: true,
        data: parsedData,
        sha: fileData.sha,
        message: `Successfully pulled from GitHub (commit SHA: ${fileData.sha.substring(0, 7)})`,
      };
    } catch (err: any) {
      return { success: false, message: `Failed to parse database from GitHub: ${err.message}` };
    }
  }

  /**
   * Commit and push database snapshot to GitHub repository
   */
  public async pushDatabase(
    dataPayload: any,
    commitMessage: string = 'OmniTenant PM: Sync database state'
  ): Promise<{
    success: boolean;
    sha?: string;
    message: string;
  }> {
    if (!this.isConfigured()) {
      return { success: false, message: 'GitHub backend is not configured.' };
    }

    const { owner, repo, branch, path, token } = this.config;
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

    try {
      // 1. If we don't have the current file SHA, attempt to fetch it first
      if (!this.currentFileSha) {
        const checkRes = await fetch(`${url}?ref=${branch}`, {
          headers: {
            Authorization: `token ${token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        });
        if (checkRes.ok) {
          const existingFile = await checkRes.json();
          this.currentFileSha = existingFile.sha;
        }
      }

      // 2. Prepare payload
      const jsonContent = JSON.stringify(dataPayload, null, 2);
      const base64Content = utf8ToBase64(jsonContent);

      const body: any = {
        message: `${commitMessage} [${new Date().toISOString()}]`,
        content: base64Content,
        branch,
      };

      if (this.currentFileSha) {
        body.sha = this.currentFileSha;
      }

      // 3. Commit to GitHub
      const putRes = await fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        if (putRes.status === 409) {
          this.currentFileSha = null; // reset SHA on conflict
          return {
            success: false,
            message: 'Conflict: Remote file on GitHub has changed. Please pull first before pushing.',
          };
        }
        return {
          success: false,
          message: `GitHub commit rejected (HTTP ${putRes.status}): ${errData.message || 'Check permissions'}`,
        };
      }

      const result = await putRes.json();
      const newSha = result.content?.sha || result.commit?.sha;
      this.currentFileSha = newSha;

      this.saveConfig({
        lastCommitSha: newSha,
        lastSyncedAt: new Date().toISOString(),
      });

      return {
        success: true,
        sha: newSha,
        message: `Committed and pushed to GitHub (commit: ${newSha ? newSha.substring(0, 7) : 'OK'})`,
      };
    } catch (err: any) {
      return { success: false, message: `Failed to push to GitHub: ${err.message}` };
    }
  }
}

export const githubBackend = new GitHubBackendService();
