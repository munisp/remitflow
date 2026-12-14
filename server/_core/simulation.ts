// Only isolated development/test data may use a locally generated payment result.
export function simulationAllowed(env: Record<string,string|undefined>) {
  return env.NODE_ENV === "test" ||
    (env.NODE_ENV === "development" && env.ENABLE_PAYMENT_SIMULATION === "true");
}
