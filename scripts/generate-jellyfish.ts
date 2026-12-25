import fs from 'node:fs/promises';
import path from 'node:path';
import {
  buildJellyfishSvg,
  generateDeterministicWeeks,
  sanitizeUsername,
  type ContributionWeek,
} from '../src/lib/jellyfish.ts';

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
  contributionLevel?: string;
  date?: string;
  contributionCount?: number;
}

interface GraphQLWeek {
  contributionDays: GraphQLDay[];
}

async function fetchWeeks(username: string, token: string): Promise<ContributionWeek[]> {
  if (token) {
    try {
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'kana-jellyfish-workflow',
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
          return rawWeeks.map((week) => ({
            contributionDays: week.contributionDays.map((day) => ({
              contributionLevel:
                (day.contributionLevel as ContributionWeek['contributionDays'][number]['contributionLevel']) ||
                'NONE',
              date: day.date,
              count: typeof day.contributionCount === 'number' ? day.contributionCount : undefined,
            })),
          }));
        }
      }
    } catch (error) {
      console.warn('[jellyfish] GraphQL request failed, falling back to deterministic calendar:', error);
    }
  }

  return generateDeterministicWeeks(username, 'balanced', 0);
}

async function main() {
  const username = sanitizeUsername(process.env.GITHUB_REPOSITORY_OWNER || 'Baking-Soda-Chan');
  const token = process.env.GITHUB_TOKEN?.trim() || '';
  const weeks = await fetchWeeks(username, token);
  const svg = buildJellyfishSvg(weeks, { paletteId: 'kana-red', swimDurationSec: 16 });

  const outDir = path.resolve(process.cwd(), 'dist');
  await fs.mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, 'github-jellyfish-kana.svg');
  await fs.writeFile(outFile, svg, 'utf-8');
  console.log(`Generated ${outFile} for ${username} (${svg.length} bytes)`);
}

main().catch((error) => {
  console.error('[jellyfish] Failed to generate SVG:', error);
  process.exit(1);
});
