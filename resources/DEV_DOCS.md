# Developer documentation

## Table of Contents
- [Docker Setup](#docker-setup)
	- [Development](#development)
		- [Launching a Dev Container](#launching-a-dev-container)
	- [Production](#production)
	- [Understanding the Docker Configuration](#understanding-the-docker-configuration)

### Docker Setup

Follow the instructions below depending on whether you are developing locally or running the production configuration.

#### Development

The development environment uses [`docker-compose.dev.yml`](./docker-compose.dev.yml).

This Compose file builds the **`development`** stage of the project's multi-stage Dockerfile, which includes additional development tools such as:

* Git
* OpenSSH
* Bash

##### Launching a Dev Container

1. Open the project in Visual Studio Code.
2. Press **Ctrl + Shift + P**.
3. Run **Dev Containers: Reopen in Container**.
4. Select the container you want to open.

The project's [`backend/devcontainer.json`](./devcontainer/backend/devcontainer.json) and [`frontend/devcontainer.json`](./devcontainer/frontend/devcontainer.json) automatically extend the Docker Compose configuration to use [`docker-compose.dev.yml`](./docker-compose.dev.yml). This ensures that Dev Containers are built from the `development` image, which includes additional tools such as Git, OpenSSH, and Bash that are not required in production. No additional configuration is needed when opening a Dev Container.

---

#### Production

The production environment uses the default [`docker-compose.yml`](./docker-compose.yml).

To start the production containers, run the following command from the project root:

```bash id="b3m2na"
docker compose up
```

Docker Compose automatically uses [`docker-compose.yml`](./docker-compose.yml), which builds the **`base`** stage of the Dockerfile. This stage contains only the dependencies required to run the application.

---

#### Understanding the Docker Configuration

Both Compose files build from the same multi-stage Dockerfile but target different build stages.

| Build Stage   | Purpose                                                     | Used By                  |
| ------------- | ----------------------------------------------------------- | ------------------------ |
| `base`        | Minimal runtime image for deployment.                       | [`docker-compose.yml`](./docker-compose.yml)     |
| `development` | Extends `base` with development tools (Git, OpenSSH, Bash). | [`docker-compose.dev.yml`](./docker-compose.dev.yml) |

Using separate build stages keeps the production image as small as possible while providing a fully featured environment for local development.
