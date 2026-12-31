"use client";

import { catchError } from "next/error";

/** For parts that a page can do without. If something inside breaks, they disappear. */
export const Optional = catchError(() => null);
