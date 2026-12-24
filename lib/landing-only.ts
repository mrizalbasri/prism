// Public showcase without a database: only the landing page is reachable.
// Read at build time, so changing it needs a new build.
export const LANDING_ONLY = process.env.NEXT_PUBLIC_LANDING_ONLY === "true";
