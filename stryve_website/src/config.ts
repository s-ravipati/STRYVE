/* Where pilot sign-ups go. Set ONE of these before launch.
   - endpoint: a URL that accepts a JSON POST (Formspree, a serverless function…)
   - email:    an address; the form opens the visitor's mail app, filled in
   While both are empty the form says so plainly instead of pretending to send. */
export const PILOT = {
  endpoint: import.meta.env.VITE_PILOT_ENDPOINT ?? '',
  email: import.meta.env.VITE_PILOT_EMAIL ?? '',
}

/** Target retail price. Not final: see the copy wherever it is shown. */
export const TARGET_PRICE = '$99'
