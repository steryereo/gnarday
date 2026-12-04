import * as Sentry from "@sentry/nextjs";

import { sentryOptions } from "@/src/lib/monitoring/options";

Sentry.init(sentryOptions);
