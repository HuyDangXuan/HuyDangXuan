import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_DIR = path.join(__dirname, 'data');
const OUT_PATH = path.join(DATA_DIR, 'github.json');

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function computeStreaks(days) {
  let longestLength = 0;
  let longestStart = null;
  let longestEnd = null;

  let runLen = 0;
  let runStart = null;

  for (const day of days) {
    if (day.count > 0) {
      if (runLen === 0) runStart = day.date;
      runLen += 1;
      if (runLen >= longestLength) {
        longestLength = runLen;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      runLen = 0;
      runStart = null;
    }
  }

  let currentLength = 0;
  let currentStart = null;
  let currentEnd = null;

  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && days[idx].count > 0) {
    if (currentEnd === null) currentEnd = days[idx].date;
    currentStart = days[idx].date;
    currentLength += 1;
    idx -= 1;
  }

  return {
    current: { length: currentLength, start: currentStart, end: currentEnd },
    longest: { length: longestLength, start: longestStart, end: longestEnd },
  };
}

async function graphql(token, query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'huydangxuan-profile-cards',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${body.slice(0, 300)}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  return json.data;
}

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log('No GITHUB_TOKEN found. Skipping live GitHub fetch; renderer will use sample data.');
    return;
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const username = config.username;

  const query = `
    query ($login: String!, $cursor: String) {
      user(login: $login) {
        followers {
          totalCount
        }
        pullRequests {
          totalCount
        }
        issues {
          totalCount
        }
        contributionsCollection {
          totalCommitContributions
          restrictedContributionsCount
          totalPullRequestContributions
          totalIssueContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
        repositories(
          ownerAffiliations: OWNER
          isFork: false
          first: 100
          after: $cursor
          orderBy: { field: PUSHED_AT, direction: DESC }
        ) {
          totalCount
          pageInfo {
            hasNextPage
            endCursor
          }
          nodes {
            name
            stargazerCount
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
      }
    }
  `;

  let cursor = null;
  let userSnapshot = null;
  const allRepos = [];

  for (let page = 0; page < 5; page += 1) {
    const data = await graphql(token, query, { login: username, cursor });
    const user = data?.user;
    if (!user) {
      throw new Error(`GitHub user "${username}" not found.`);
    }
    if (!userSnapshot) userSnapshot = user;
    allRepos.push(...(user.repositories?.nodes ?? []));
    const pageInfo = user.repositories?.pageInfo;
    if (!pageInfo?.hasNextPage) break;
    cursor = pageInfo.endCursor;
  }

  const contrib = userSnapshot.contributionsCollection;
  const calendarWeeks = (contrib.contributionCalendar?.weeks ?? []).map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
    }))
  );
  const flatDays = calendarWeeks.flat();
  const streaks = computeStreaks(flatDays);

  let stars = 0;
  const langBytes = new Map();
  for (const repo of allRepos) {
    stars += repo.stargazerCount ?? 0;
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge?.node?.name;
      const size = edge?.size ?? 0;
      if (!name || size <= 0) continue;
      langBytes.set(name, (langBytes.get(name) ?? 0) + size);
    }
  }

  const languages = [...langBytes.entries()]
    .map(([name, size]) => ({ name, size }))
    .sort((a, b) => b.size - a.size);

  const commits =
    (contrib.totalCommitContributions ?? 0) +
    (contrib.restrictedContributionsCount ?? 0);
  const prs = Math.max(
    userSnapshot.pullRequests?.totalCount ?? 0,
    contrib.totalPullRequestContributions ?? 0
  );
  const issues = Math.max(
    userSnapshot.issues?.totalCount ?? 0,
    contrib.totalIssueContributions ?? 0
  );

  const payload = {
    fetchedAt: new Date().toISOString(),
    username,
    isSample: false,
    stats: {
      commits,
      prs,
      issues,
      stars,
      repos: userSnapshot.repositories?.totalCount ?? allRepos.length,
      followers: userSnapshot.followers?.totalCount ?? 0,
    },
    languages,
    calendar: {
      totalContributions: contrib.contributionCalendar?.totalContributions ?? 0,
      weeks: calendarWeeks,
      streaks,
    },
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `Saved live GitHub data for ${username}: ${commits} commits, ${prs} PRs, ${issues} issues, ${stars} stars, ${payload.stats.repos} repos, ${payload.calendar.totalContributions} contributions.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
