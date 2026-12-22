# Full Stack Lab 13 — CI/CD with Docker images

This lab extends the Lab 12 React + Axios storefront and NestJS + PostgreSQL API. The two application images are defined by `store-react/Dockerfile` and `ecommerce-api/Dockerfile`. Nginx serves the built React app and forwards `/api/*` to NestJS. PostgreSQL runs as a separate service with a persistent volume.

## Run with Docker Compose

1. Install Docker Engine / Docker Desktop with Compose.
2. Copy `.env.example` to `.env` in this folder. Set strong local `DB_PASSWORD`, `JWT_SECRET` (at least 24 characters), and `SEED_ADMIN_PASSWORD` values.
3. Run `docker compose up --build -d --wait` from this folder.
4. Open `http://localhost:8080` (or the `WEB_PORT` you set). Stop with `docker compose down`. The database volume stays intact.

The API container automatically applies TypeORM migrations and seeds the six starter products before it serves requests. Repeated starts are safe because migrations and seed checks are idempotent. Only the web service publishes a host port; the API and database remain on the Compose network.

## CI/CD workflow

GitHub Actions loads `.github/workflows/full-stack-lab-13.yml` from the repository root. On Lab 13 pushes and pull requests it installs dependencies, builds both apps, and runs the API PostgreSQL smoke test. After a successful push to `main`, it builds both Docker images and publishes commit SHA and `latest` tags to GitHub Container Registry:

- `ghcr.io/rafiullah39/full-stack-lab-13-api`
- `ghcr.io/rafiullah39/full-stack-lab-13-web`

A deployment job can update a Docker Compose host after the images publish. It runs only when the repository variable `LAB13_DEPLOY_HOST` is set. Configure `LAB13_DEPLOY_USER` and repository or `lab13-production` environment secrets `LAB13_DEPLOY_SSH_KEY` and `LAB13_DEPLOY_KNOWN_HOSTS`. On that host, create `~/lab13`, put a production `.env` there using this folder's `.env.example`, install Docker Compose, and log Docker into `ghcr.io` if the packages are private. The job copies `compose.deploy.yaml`, pulls the exact commit images, and runs `docker compose up -d --no-build --wait`.

No deployment host or SSH credentials are stored in this repository. Until a host is configured, CI and image publishing run, and the host deployment job is skipped.

## Project layout

- `store-react`: React storefront, Axios API client, Nginx image.
- `ecommerce-api`: NestJS API, TypeORM migrations, PostgreSQL smoke test, API image.
- `compose.yaml`: local build and run.
- `compose.deploy.yaml`: pull published images onto a configured host.

Local `.env` files, `node_modules`, build output, logs, and database data are excluded from Git.
