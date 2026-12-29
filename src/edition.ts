// Fixed at build time. A URL parameter can never enable local services on the public site.
export const lite = import.meta.env.MODE === "lite";
