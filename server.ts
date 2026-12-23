import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildJellyfishSvg,
  calculateContributionStats,
  clampSwimDuration,
  generateDeterministicWeeks,
  isValidDensity,
  isValidPaletteId,
  sanitizeUsername,
  type ActivityDensity,
  type ContributionWeek,
  type PaletteId,
} from './src/lib/jellyfish.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GITHUB_GRAPHQL_QUERY = `
query($userName: String!) {
  user(login: $userName) {
    contributionsCollection {
      contributionCalendar {
        weeks {
          contributionDays {
            contributionLevel
            date
            contributionCount
          }
        }
      }
    }
  }
}
`;

interface GraphQLDay {
  contributionLevel: string;
  date?: string;
  contributionCount?: number;
}

interface GraphQLWeek {
  contributionDays: GraphQLDay[];
}

interface ContributionsPayload {
  username: string;
  source: 'github' | 'simulated';
  weeks: ContributionWeek[];
}

async function fetchContributionsForUser(
  username: string,
  density: ActivityDensity,
  salt: number
): Promise<ContributionsPayload> {
  const token = process.env.GITHUB_TOKEN?.trim();

  if (token) {
    try {
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'jellyfish-contribution-generator',
        },
        body: JSON.stringify({
          query: GITHUB_GRAPHQL_QUERY,
          variables: { userName: username },
        }),
      });

      if (response.ok) {
        const json = (await response.json()) as {
          data?: {
            user?: {
              contributionsCollection?: {
                contributionCalendar?: {
                  weeks?: GraphQLWeek[];
                };
              };
            };
          };
        };

        const rawWeeks = json.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
        if (Array.isArray(rawWeeks) && rawWeeks.length > 0) {
          const weeks: ContributionWeek[] = rawWeeks.map((week) => ({
            contributionDays: week.contributionDays.map((day) => ({
              contributionLevel: (day.contributionLevel as ContributionWeek['contributionDays'][number]['contributionLevel']) || 'NONE',
              date: day.date,
              count: typeof day.contributionCount === 'number' ? day.contributionCount : undefined,
            })),
          }));

          return {
            username,
            source: 'github',
            weeks,
          };
        }
      }
    } catch (error) {
      console.warn('[jellyfish] GitHub GraphQL request failed, using deterministic calendar:', error);
    }
  }

  return {
    username,
    source: 'simulated',
    weeks: generateDeterministicWeeks(username, density, salt),
  };
}

async function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', version: '1.0' });
  });

  app.get('/api/contributions', async (req, res) => {
    const rawUser =
      typeof req.query.username === 'string'
        ? req.query.username
        : process.env.GITHUB_REPOSITORY_OWNER || 'Baking-Soda-Chan';
    const username = sanitizeUsername(rawUser);
    const density: ActivityDensity =
      typeof req.query.density === 'string' && isValidDensity(req.query.density)
        ? req.query.density
        : 'balanced';
    const salt = typeof req.query.salt === 'string' ? Number.parseInt(req.query.salt, 10) || 0 : 0;

    const payload = await fetchContributionsForUser(username, density, salt);
    const stats = calculateContributionStats(payload.weeks);

    res.json({
      ...payload,
      stats,
    });
  });

  app.get('/api/jellyfish.svg', async (req, res) => {
    const rawUser =
      typeof req.query.username === 'string'
        ? req.query.username
        : process.env.GITHUB_REPOSITORY_OWNER || 'Baking-Soda-Chan';
    const username = sanitizeUsername(rawUser);
    const paletteId: PaletteId =
      typeof req.query.palette === 'string' && isValidPaletteId(req.query.palette)
        ? req.query.palette
        : 'kana-red';
    const duration =
      typeof req.query.duration === 'string'
        ? clampSwimDuration(Number.parseFloat(req.query.duration))
        : 16;
    const density: ActivityDensity =
      typeof req.query.density === 'string' && isValidDensity(req.query.density)
        ? req.query.density
        : 'balanced';
    const salt = typeof req.query.salt === 'string' ? Number.parseInt(req.query.salt, 10) || 0 : 0;

    const payload = await fetchContributionsForUser(username, density, salt);
    const svg = buildJellyfishSvg(payload.weeks, {
      paletteId,
      swimDurationSec: duration,
    });

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(svg);
  });

  app.get('/api/repo-files', async (_req, res) => {
    try {
      const [readme, workflow] = await Promise.all([
        fs.readFile(path.join(__dirname, 'README.md'), 'utf-8').catch(() => ''),
        fs
          .readFile(path.join(__dirname, '.github/workflows/jellyfish.yml'), 'utf-8')
          .catch(() => ''),
      ]);
      res.json({ readme, workflow });
    } catch {
      res.status(500).json({ error: 'Unable to read repository documentation files' });
    }
  });

  app.use('/assets', express.static(path.join(__dirname, 'assets')));

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app;
}

const PORT = 3000;
const HOST = '0.0.0.0';

createApp()
  .then((app) => {
    app.listen(PORT, HOST, () => {
      console.log(`Contribution Jellyfish Studio listening on http://${HOST}:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
