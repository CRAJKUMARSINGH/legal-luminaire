/**
 * Process-local runtime flags — mirrors backend/api/runtime_state.py.
 *
 * Set during app startup, read by request handlers. Lives in its own module so
 * routes can import it without creating a main <-> routes import cycle.
 */
export const runtimeState: Record<string, unknown> = {
  openai_checked: false,
  openai_ready: false,
};
