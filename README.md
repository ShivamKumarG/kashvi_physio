# Kashvi Physiotherapy Clinic

MERN stack physiotherapy clinic app with a public React/Vite website and a staff dashboard for appointment booking, patient details, and daily scheduling.

## Frontend modules

- `src/App.jsx` composes the public page and dashboard route.
- `src/components/` contains the public page sections and shared brand/eyebrow elements.
- `src/data/clinicContent.js` holds reusable service, condition, treatment, and booking-option content.
- `src/ClinicDashboard.jsx` contains the staff management workspace.
- Tailwind CSS is configured in `tailwind.config.js` and loaded from `src/tailwind.css`.
- Playwright end-to-end workflows live in `tests/clinic.spec.js`.

## Requirements

- Node.js 20 or newer
- MongoDB running locally or a MongoDB Atlas connection string
- Vercel account for deployment

## Run locally

1. Install packages:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB connection string.
3. Set a private `SESSION_SECRET`, `ADMIN_EMAIL`, and strong `ADMIN_PASSWORD` in `.env`. Do not use the example credentials in a real deployment.
4. Start the API and frontend:

   ```sh
   npm run dev
   ```

5. Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Open `/dashboard` for staff sign-in.

Run the browser tests with `npm run test:e2e`. The tests mock the API so booking, dashboard, scheduling, and patient workflows can be exercised without a configured MongoDB database.

The API listens on port 3001. Vite proxies `/api` requests to it. The public booking form saves appointment requests to the `appointments` collection with a requested date, preferred time, service, and `pending` status. Staff can sign in to update booking status, set a confirmed appointment date/time and duration, link a patient, and create, edit, search, or delete patient contact records. Staff sessions are stored in MongoDB, protected by HTTP-only same-site cookies, and automatically expire after eight hours. Login attempts are rate limited.

Patient records include contact details, date of birth, and emergency contact. Access is staff-only; do not expose the database publicly, use HTTPS in production, and choose a strong unique password and session secret. Free-text medical notes are not collected.

For production, run `npm run build` and then `npm start`; Express serves the built React app and API from the same origin. Set `NODE_ENV=production` and use a random `SESSION_SECRET` of at least 32 characters. Keep the frontend and API on the same origin so the staff session cookie is sent correctly. Appointment and patient records are in the MongoDB `appointments` and `patients` collections.

## Deploy to Vercel

The repository includes `vercel.json` and a serverless API entry at `api/index.js`. In Vercel, import the Git repository with the project root as the root directory; Vercel runs `npm run build` and serves the React files from `dist`.

Add these environment variables to the Vercel project for Production and Preview:

- `MONGO_URI`: MongoDB Atlas connection string. In Atlas, allow network access from Vercel or use the provider's recommended network access configuration.
- `SESSION_SECRET`: a unique random value of at least 32 characters.
- `ADMIN_EMAIL`: staff login email address.
- `ADMIN_PASSWORD`: a unique password of at least 12 characters.
- `NODE_ENV`: `production`.

Deploy after setting the variables, then open `/dashboard` on the deployed domain. The local workspace must first be pushed to a Git provider connected to Vercel, or deployed using an authenticated Vercel CLI. Never commit `.env` or paste secret values into source files.
