// Function bodies are data for the isolated QuickJS VM, never browser modules.
export const models = import.meta.glob<string>("./models/*.js", {
  eager: true,
  query: "?raw",
  import: "default",
});
