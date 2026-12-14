// Deliberately unmounted until the founder approves an HTTPS receipt endpoint.
export async function queueBrief(form: FormData, send: typeof fetch) {
  const payload: Record<string, string | string[]> = {};
  for (const [key, value] of form) {
    if (typeof value === "string" && value.trim() && key !== "Services")
      payload[key] = value.trim();
  }
  payload.Services = form.getAll("Services").map(String);
  try {
    const response = await send("/api/enquiry", {
      method: "POST",
      mode: "same-origin",
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 202)
      return {
        queued: true,
        message: "Your brief is queued. Email delivery has not been confirmed.",
      };
    const message =
      response.status === 429
        ? "Please wait before trying again."
        : response.status === 422
          ? "Check your email, website and service choices."
          : "Your brief could not be queued. Keep a copy and try again later.";
    return { queued: false, message };
  } catch {
    return {
      queued: false,
      message: "We could not confirm receipt. Keep a copy of your brief.",
    };
  }
}
