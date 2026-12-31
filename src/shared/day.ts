// With a fixed time zone. Otherwise, a server in another country would show another day.
const day = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "Europe/Berlin" });

export const formatDay = (date: Date) => day.format(date);
