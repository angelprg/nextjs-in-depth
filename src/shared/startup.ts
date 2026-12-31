import { readSettings } from "./settings";

export function stopIfSettingsAreWrong() {
  try {
    readSettings();
  } catch (error) {
    // Next.js would report the error, keep running, and answer every request with an error.
    // A server that cannot work should stop, so that whoever started it notices.
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
