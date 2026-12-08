// One account's contribution calendar (the year GitHub draws on the profile), from the GraphQL API.
const QUERY = `query($login:String!){user(login:$login){contributionsCollection{hasAnyRestrictedContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;

// `label` names the account in errors, so a public Actions log never prints a login kept in a variable.
// `requirePrivate` refuses a calendar with no private counts (the work account's must show them), so a token that
// cannot see them fails loudly instead of drawing a thinner year.
export async function fetchCalendar(login, { token, fetchImpl = fetch, label = login, requirePrivate = false } = {}) {
  const res = await fetchImpl("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "m-zaman-khan-readme" },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  if (!res.ok) throw new Error(`GitHub API answered ${res.status} for ${label}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(`GitHub API error for ${label}: ${json.errors.map(e => e.message).join("; ")}`);
  const user = json.data?.user;
  if (!user) throw new Error(`No GitHub user for ${label}; refusing to draw a year of zeros`);
  if (requirePrivate && !user.contributionsCollection.hasAnyRestrictedContributions)
    throw new Error(`GitHub returned no private contributions for ${label}; check its profile shows private contributions, and the token`);
  const out = {};
  for (const w of user.contributionsCollection.contributionCalendar.weeks)
    for (const d of w.contributionDays) out[d.date] = d.contributionCount;
  return out;
}
