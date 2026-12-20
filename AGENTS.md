# AGENTS.md

## Pull requests and merging

- Open a non-draft pull request to `master`, then arm GitHub's native auto-merge:
  `gh pr merge --auto --squash <url>`. The ruleset's `Required CI` check decides
  when it merges.
- Do not add a merge bot or deploy bridge, and never arm auto-merge with
  `GITHUB_TOKEN`: a merge attributed to it does not start push workflows.
- Dependabot pull requests that only change dependency files are armed by
  `dependabot-auto-merge.yml` with a GitHub App token. Anything else is merged by
  a person.
- Recipe: workspace `handbook/engineering/cookbook/native-auto-merge.md`.
