# Pet Adoption backend

Express 5 / CommonJS API with custom JWT authentication, Supabase database and
storage, Socket.IO chat, Stripe payment intents, and optional MongoDB error logs.

Use Node **26.13.1 LTS** (`.nvmrc`), Express **5.3.0**, and **npm** with the committed
lockfile. The complete setup is in
[the frontend local development guide](../PetAdoptionApp/LOCAL_DEVELOPMENT.md).
Open [PetAdoption.code-workspace](../PetAdoptionApp/PetAdoption.code-workspace)
for the **Backend**, **Flutter**, and **Full Stack** debug options.

On Windows the pinned runtime is installed locally by `scripts/setup-node.ps1`;
`scripts/npm.ps1 ci` invokes npm with that runtime. On other OSes select `.nvmrc`
with your Node version manager and run `npm ci`.

Copy `.env.example` to `.env` and supply the existing project's Supabase service
key/URL, distinct JWT secrets, TOKEN_TIME, and Stripe test secret. Local secrets,
Admin credential files, logs and downloaded runtimes are ignored. No Firebase
Admin key, MySQL database, SUPABASE_KEY, or Supabase client-side key is required.

```sh
npm run check
npm test
npm run dev
# Production:
npm start
```

`server.js` validates configuration before importing the API or binding a port.
`app.js` exports Express for tests; `server.js` attaches Socket.IO to the same HTTP
server. The default is `127.0.0.1:3020`. Set `APP_HOST=0.0.0.0` only when testing
from a device on your LAN. `GET /api` returns:

```json
{"status":200,"success":true,"message":"REST APIs are working."}
```

This endpoint is liveness only and makes no Supabase request. Successful health
checks with local fixture values do not prove that login, database queries,
uploads or payments can succeed.

The working tree incorporates the existing `origin/supabase` implementation at
`46737ccc67e8b785005c4a60054226327c750548`, which matches the Flutter frontend.
The checked-out `main` was the older MySQL API. Routes, response envelopes,
storage buckets and auth behavior now follow the existing Supabase branch;
CommonJS is retained. Changes remain uncommitted for review.

Modules: users, adopter/donor profiles, pets, animal/breed configuration,
vaccination/disease/disability/health records, favourites, messages, meetups,
secure meetups, applications, meetup/user verification, and payments. The
existing Supabase schema and storage buckets must be supplied by the project
owner; no SQL migrations are included or executed here.

Tests use local-only fixture configuration and never connect to hosted services.
They cover health/404 contracts, startup validation, unauthorized requests,
user schema validation, and bcrypt verification. Package upgrades keep Express
on major 5; Multer's memory storage API and bcrypt hash/compare behavior remain.
The deprecated @hapi/joi package was replaced by maintained Joi with unchanged
application schemas. Request logging omits bodies and tokens.
