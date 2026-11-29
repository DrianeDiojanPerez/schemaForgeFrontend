# SchemaForge frontend: how to run and test it

CSE 593 Applied Project, Arizona State University
Driane Diojan Perez
Adviser: Dr. Hessam Sarjoughian

This is the web page of SchemaForge: the canvas where you draw a database schema. It is written in TypeScript with TanStack Start, React and React Flow.

## You may not need to run anything

The whole system is already running at https://schemaforge-app.fly.dev. Open it in Chrome or Edge, choose "Create an account", and you can use the tool with nothing installed.

Follow the steps below only if you want to run the code on your own computer.

## The code on GitHub

Both parts are on GitHub if you want to read the code there.

- Frontend: https://github.com/DrianeDiojanPerez/schemaForgeFrontend
- Backend: https://github.com/DrianeDiojanPerez/schemaForgeBackend

## The backend must be running first

SchemaForge has two parts, in two folders.

| Part | Folder | What it does |
| --- | --- | --- |
| Backend | `schemaForgeBackend` | Checks the schema, writes the SQL, stores the data |
| Frontend | `schemaForgeFrontend` (this one) | The web page with the canvas |

This frontend does nothing on its own. It needs the backend for two reasons:

- It sends every sign-in, save, check and SQL request to the backend.
- It reads the backend's `.proto` files from the backend folder when it starts.

So both folders have to be on the same computer. Start the backend first by following `README_RUN_AND_TEST.md` in the backend folder, and leave it running.

## What to install

- **Node.js 22 or later**, from https://nodejs.org. It comes with `npm`.
- **Everything the backend needs**, which is Docker. See the backend's `README_RUN_AND_TEST.md`.
- **Chrome or Edge** to open the page.

## Run it

1. Start the backend and leave it running.

2. Open a new terminal in this folder and install the packages.

   ```
   npm install
   ```

3. Make the settings file.

   ```
   cp .env.example .env
   ```

4. Open `.env` in a text editor and fill in two lines.

   - `SCHEMAFORGE_SESSION_SECRET`: any text of 32 characters or more. To make one, run `openssl rand -base64 32` and paste the result between the quotes.
   - `SCHEMAFORGE_PROTO_DIR`: the full path to the `proto/schemaforge/v1` folder inside the backend folder. For example, if the backend is at `/home/you/schemaForgeBackend`, write `/home/you/schemaForgeBackend/proto/schemaforge/v1`.

   Leave `SCHEMAFORGE_GRPC_ADDRESS` as `127.0.0.1:50051`. That is where the backend listens.

5. Start the frontend.

   ```
   npm run dev
   ```

6. Open http://localhost:3100 in Chrome or Edge.

7. Choose "Create an account" and sign up with any email and a password of at least 8 characters. Sign-in with Google is not set up on a local copy, so use an email and password.

`User_Guide.pdf` in this folder explains how to use the tool once you are in.

## Test it

These three need no backend.

```
npm test
npm run lint
npm run typecheck
```

`npm test` runs the unit tests. It skips the tests that need a backend.

These need the backend running, started with Docker as its readme says.

```
npm run test:backend
npm run case-study:1
npm run case-study:2
npm run case-study:3
```

- `npm run test:backend` sends real requests through gRPC to the backend. It makes a throwaway account, then saves, checks, generates, exports and imports a schema.
- Each `case-study` command runs one case study from start to finish and writes its results into `case-studies`. It runs the generated SQL inside the backend's PostgreSQL container, which is named `schemaforge-db`.

`Case_Study_Report.pdf` in this folder has the results of the three case studies.

## Stop it

Press Ctrl+C in the terminal where the frontend is running. Then stop the backend as its readme says.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| The server stops at start and names a missing setting | Fill in that line in `.env`. Both lines in step 4 are required |
| It cannot find the `.proto` files | Check that `SCHEMAFORGE_PROTO_DIR` is a full path and ends in `proto/schemaforge/v1` |
| Signing in or saving fails | Check that the backend is running and that port 50051 is open |
| A notice titled "Works best in Chrome" | Open the page in Chrome or Edge |
| Port 3100 is already in use | Stop the other program that uses it |

## More detail

`README.md` and the `docs` folder describe how the frontend works, every setting, the commands, the tests and deployment.
