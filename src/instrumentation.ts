// Next.js calls this once, before the server answers its first request.
export async function register() {
  // Next.js also builds this file for the Edge runtime, a smaller one that we do not use.
  // It knows this value while building, and leaves the import out of that version.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { stopIfSettingsAreWrong } = await import("@/shared/startup");
    stopIfSettingsAreWrong();
  }
}
