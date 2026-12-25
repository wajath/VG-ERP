# VG-ERP

VG-ERP contains an ERP-oriented backend and client, supporting infrastructure configuration, and a SQL schema. The schema defines fleet assets, maintenance work orders, and generator-hour logs. A schema is a data model, not a claim that every feature is complete.

## Repository map

`backend/` contains a NestJS application, tests, and its own package scripts and README.

`client/` contains a React, TypeScript, and Vite application, with Capacitor Android and iOS projects and Electron configuration.

`docker-compose.yml` defines TimescaleDB, Redis, RabbitMQ, and MinIO services. `schema.sql` defines PostgreSQL extensions and tables for fleet and maintenance data. `.github/workflows/` contains GitHub Actions configuration.

## Development

These commands reflect the checked-in package scripts and have not been verified end to end. Install a compatible Node.js and npm first; run each command in the indicated directory.

In `backend/`, use `npm ci` to install dependencies, `npm run start:dev` to start the development server, and `npm test` to run the configured tests. See `backend/package.json` for other scripts.

In `client/`, use `npm ci` and `npm run dev` for the Vite development server. `npm run build` builds the client and `npm run lint` runs the configured linter. See `client/package.json` for Capacitor and Electron scripts.

Review `docker-compose.yml`, its ports, volumes, and credentials before starting it with Docker Compose. Use isolated development data and credentials; do not deploy the checked-in configuration unchanged. Review `schema.sql` before applying it to a database.

## License

Original project code is licensed under the MIT License; see [LICENSE](LICENSE). Third-party components retain their own licenses. The backend package metadata currently says UNLICENSED and private; review it before distributing the package.
