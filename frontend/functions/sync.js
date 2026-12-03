/**
 * Netlify Serverless Function: GitHub Backend Proxy
 * Exposes /api/sync on your Netlify domain.
 * Reads & writes database records directly to/from your GitHub repository.
 */

exports.handler = async function (event, context) {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-github-token, x-github-owner, x-github-repo',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // Resolve GitHub Configuration from Netlify environment variables or client headers
  const token = process.env.GITHUB_TOKEN || event.headers['x-github-token'];
  const owner = process.env.GITHUB_OWNER || event.headers['x-github-owner'];
  const repo = process.env.GITHUB_REPO || event.headers['x-github-repo'];
  const branch = process.env.GITHUB_BRANCH || event.headers['x-github-branch'] || 'main';
  const path = process.env.GITHUB_PATH || event.headers['x-github-path'] || 'data/db.json';

  if (!token || !owner || !repo) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'GitHub backend credentials missing. Set GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO in Netlify Environment Variables or send them via request headers.',
      }),
    };
  }

  const githubUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

  // 1. GET: Pull database from GitHub
  if (event.httpMethod === 'GET') {
    try {
      const res = await fetch(`${githubUrl}?ref=${branch}`, {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (res.status === 404) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({
            success: false,
            message: `Database file "${path}" does not exist yet on branch "${branch}".`,
          }),
        };
      }

      if (!res.ok) {
        return {
          statusCode: res.status,
          headers,
          body: JSON.stringify({ success: false, message: `GitHub API error: HTTP ${res.status}` }),
        };
      }

      const fileData = await res.json();
      const rawJson = Buffer.from(fileData.content, 'base64').toString('utf8');
      const data = JSON.parse(rawJson);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          data,
          sha: fileData.sha,
          message: 'Retrieved latest database state from GitHub.',
        }),
      };
    } catch (err) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: err.message }),
      };
    }
  }

  // 2. POST: Commit and push database update to GitHub
  if (event.httpMethod === 'POST') {
    try {
      const payload = JSON.parse(event.body || '{}');
      const { data, message, sha } = payload;

      if (!data) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ success: false, message: 'Missing "data" field in POST body.' }),
        };
      }

      // Check current file SHA if not supplied
      let currentSha = sha;
      if (!currentSha) {
        const checkRes = await fetch(`${githubUrl}?ref=${branch}`, {
          headers: {
            Authorization: `token ${token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        });
        if (checkRes.ok) {
          const existing = await checkRes.json();
          currentSha = existing.sha;
        }
      }

      const jsonStr = JSON.stringify(data, null, 2);
      const base64Content = Buffer.from(jsonStr, 'utf8').toString('base64');

      const commitBody = {
        message: message || `OmniTenant PM Update [${new Date().toISOString()}]`,
        content: base64Content,
        branch,
      };

      if (currentSha) {
        commitBody.sha = currentSha;
      }

      const putRes = await fetch(githubUrl, {
        method: 'PUT',
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commitBody),
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        return {
          statusCode: putRes.status,
          headers,
          body: JSON.stringify({
            success: false,
            message: `GitHub commit rejected: ${errData.message || putRes.statusText}`,
          }),
        };
      }

      const putData = await putRes.json();
      const newSha = putData.content?.sha || putData.commit?.sha;

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          sha: newSha,
          message: `Committed update to GitHub (commit SHA: ${newSha ? newSha.substring(0, 7) : 'OK'})`,
        }),
      };
    } catch (err) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: err.message }),
      };
    }
  }

  return {
    statusCode: 405,
    headers,
    body: JSON.stringify({ success: false, message: 'Method not allowed' }),
  };
};
