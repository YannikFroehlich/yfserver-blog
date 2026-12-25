"""Numbers for the year in review (/2026/ and /en/2026/): python scripts/year.py [year]

Writes src/data/year-<year>.json. Run it again after New Year's Eve for the final numbers, then commit the file.
Sources: GitHub through the gh CLI (own repos including private ones, but only totals of those end up in the file),
the store's public download counts and the public status of my.yfserver.de. Forks and bots are not counted, and a
commit that exists in two repos counts once.
"""
import collections, datetime as dt, json, pathlib, re, subprocess, sys, urllib.request

ROOT = pathlib.Path(__file__).parent.parent
YEAR = int(sys.argv[1]) if len(sys.argv) > 1 else dt.date.today().year
OWNER = "YannikFroehlich"
# Websites that go live with every commit on their production branch (merges count once, not commit by commit)
SITES = ("Lunora", "MyTools", "RoundRush", "Nexora", "media-hub", "yfserver-blog")
SPAN = f"since={YEAR}-01-01T00:00:00Z&until={YEAR}-12-31T23:59:59Z"


def gh(*args):
    return subprocess.run(["gh", *args], check=True, capture_output=True, encoding="utf-8").stdout


def rows(path, jq):
    return [json.loads(line) for line in gh("api", "--paginate", path, "-q", jq).splitlines()]


def first_parent(commits):
    """Number of steps on the branch itself: from the newest commit always to the first parent."""
    by_sha, count = {c["sha"]: c for c in commits}, 0
    sha = commits[0]["sha"] if commits else None  # the API lists the branch's head first
    while sha in by_sha:
        count, sha = count + 1, by_sha[sha]["parents"][0] if by_sha[sha]["parents"] else None
    return count


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "yfserver-year/1"}), timeout=20) as r:
        return json.load(r)


assert first_parent([{"sha": "c", "parents": ["a", "b"]}, {"sha": "b", "parents": ["a"]}, {"sha": "a", "parents": []}]) == 2

repos = [r for r in rows("user/repos?affiliation=owner&per_page=100",
                         ".[] | {name, fork, branch: .default_branch, created: .created_at}") if not r["fork"]]
days, releases, deploys, per_repo = collections.Counter(), 0, 0, collections.Counter()
seen = set()
for repo in repos:
    name = repo["name"]
    try:
        commits = rows(f"repos/{OWNER}/{name}/commits?sha={repo['branch']}&{SPAN}&per_page=100",
                       ".[] | {sha, date: .commit.author.date, bot: ((.author.type // \"\") == \"Bot\"), parents: [.parents[].sha]}")
    except subprocess.CalledProcessError:
        continue  # empty repo
    if name in SITES:
        deploys += first_parent(commits)
    for c in commits:
        if c["sha"] not in seen and not c["bot"]:
            seen.add(c["sha"])
            day = dt.datetime.fromisoformat(c["date"]).astimezone().date()
            if day.year == YEAR:
                days[day] += 1
                per_repo[name] += 1
    releases += sum(1 for r in rows(f"repos/{OWNER}/{name}/releases?per_page=100", ".[] | {date: .published_at, draft, pre: .prerelease}")
                    if not r["draft"] and not r["pre"] and (r["date"] or "").startswith(str(YEAR)))
    print(f"{name}: {len(commits)} commits", file=sys.stderr)

# Projects whose name on the site is not the repo's name
REPO_OF = {"homeserver": "yfserver-infra", "yftowntycoon": "stadt-tycoon", "frontline-forge": "frontline-forge", "yfblockpuzz": "BlockyPuzz", "yfstackyup": "StackyUp"}
names = dict(re.findall(r"slug: '([^']+)', name: '([^']+)'", (ROOT / "src/data/projects.ts").read_text(encoding="utf-8"))) | REPO_OF
created = {r["name"]: r["created"] for r in repos}
status = get("https://my.yfserver.de/public-status.json")
out = {
    "year": YEAR,
    "asOf": dt.date.today().isoformat(),
    "commits": sum(days.values()),
    "byMonth": [sum(n for d, n in days.items() if d.month == m) for m in range(1, 13)],
    "activeDays": len(days),
    "busiest": {"date": max(days, key=days.get).isoformat(), "commits": max(days.values())},
    "pullRequests": int(gh("api", f"search/issues?q=user:{OWNER}+is:pr+is:merged+merged:{YEAR}-01-01..{YEAR}-12-31&per_page=1", "-q", ".total_count")),
    "releases": releases,
    "deploys": deploys,
    "downloads": sum(sum(v.values()) for v in get("https://repo.yfserver.de/stats.json").values()),
    "uptime": round(sum(a["uptime"] for a in status["apps"].values()) / len(status["apps"]), 2),
    # Only projects that are public on the site anyway: month of the repo's first day, and the three with most commits
    "started": {slug: int(created[name][5:7]) for slug, name in names.items() if created.get(name, "").startswith(str(YEAR))},
    "top": [{"slug": slug, "commits": per_repo[name]} for slug, name in sorted(names.items(), key=lambda i: -per_repo[i[1]])[:3]],
}
path = ROOT / f"src/data/year-{YEAR}.json"
path.write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
print(path.read_text())
