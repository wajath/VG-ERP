# Contributing to VG-ERP

Documentation, reproducible bug reports, tests and focused fixes are useful contributions. Start with the repository README for the project map and development commands. The setup has not yet been verified end to end.

## Before starting

Check existing issues and pull requests for related work. For a larger change, describe the problem and proposed approach in an issue first. For a bug report, include the commit, OS, Node and npm versions, minimal reproduction steps, expected and actual behavior, and sanitized logs. Never include credentials or private data.

## Development and checks

Use isolated development data and credentials. Review docker-compose.yml and schema.sql before running or applying them; do not deploy the checked-in configuration unchanged. See the README and package.json files for scripts. In backend/, npm test runs the configured tests. In client/, npm run lint and npm run build run the configured lint and build scripts. Report commands and results, including failures or checks you could not run.

On December 25, 2026, an iOS Actions run was cancelled because its configured runner was unsupported. Check the Actions tab for current status; do not assume CI has validated a change.

## Pull requests

Fork the repository, create a branch and keep each change focused. Explain the problem, what changed, how it was tested and any limitations. Update documentation when behavior or setup changes. Submit only work you have the right to contribute and respect third-party licenses. The root LICENSE describes the original project code.
