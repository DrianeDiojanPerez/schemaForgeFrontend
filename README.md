<p align="center"><img src="assets/banner.png" alt="schemaforge: draw a database schema and get the SQL" width="100%"></p>

- [Requirements](#requirements)
- [Run](#run)
- [Test](#test)
- [Docs](#docs)

## Requirements

- Node 22 or later.
- The SchemaForge backend, on `127.0.0.1:50051` unless you set another address.
- The backend's proto files on this machine.

## Run

```
cp .env.example .env
npm install
npm run dev
```

Fill in `.env` before the last step. It needs a session secret and the folder that holds the proto files. See [Settings](docs/settings.md).

The app opens at http://localhost:3100.

## Test

```
npm test
npm run lint
npm run typecheck
```

`npm run test:backend` runs the same calls against a real backend. See [Testing](docs/testing.md).

## Docs

- [How it works](docs/how-it-works.md)
- [Settings](docs/settings.md): every value in `.env`
- [Commands](docs/commands.md): the `npm` scripts
- [Proto files](docs/proto.md): what to do when the backend's contract changes
- [Testing](docs/testing.md): checks, the backend suite, and the case studies
- [Deploying](docs/deploy.md): Fly.io and the Docker image
- [Where things live](docs/layout.md)
- [Troubleshooting](docs/troubleshooting.md)

## Run on Windows (VS Code)

### Prerequisites
- [Node.js](https://nodejs.org/) LTS (includes npm). Check with `node -v`
- [Git](https://git-scm.com/download/win)
- [VS Code](https://code.visualstudio.com/)
- The backend running (see the backend README): http://localhost:3000

### Steps
1. Clone and open the project:
   ```powershell
   git clone https://github.com/DrianeDiojanPerez/schemaForgeFrontend
   code schemaForgeFrontend
   ```
2. Open the terminal in VS Code (**Ctrl + `**) and install dependencies:
   ```powershell
   npm install
   ```
3. If there is a `.env.example`, copy it:
   ```powershell
   Copy-Item .env.example .env
   ```
   Set the API URL to `http://localhost:3000`.
4. Start the app:
   ```powershell
   npm run dev
   ```
5. Open the address shown in the terminal (usually http://localhost:5173).

### Run the tests
```powershell
npm test
```

### Troubleshooting
- **`npm` not recognised:** reinstall Node.js and reopen VS Code.
- **Cannot reach the API:** make sure the backend is running and the URL in `.env` is correct.
- **PowerShell blocks scripts:** run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
