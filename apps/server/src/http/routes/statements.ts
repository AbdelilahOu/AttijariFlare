import {
  MAX_STATEMENT_BYTES,
  StatementError,
  createStatement,
  getStatementPdf,
  statementErrorStatus,
} from "@attijari-flare/api/modules/statements/statements.service";
import type { Context as HonoContext, Hono } from "hono";

import { ENV } from "../../env.server";
import { getUserDeps } from "../context";
import { tooManyRequests } from "../middleware/rate-limit";

function statementErrorResponse(c: HonoContext, error: unknown) {
  if (error instanceof StatementError) {
    return c.json(
      { code: error.code, message: error.message, existingId: error.existingId },
      statementErrorStatus[error.code],
    );
  }
  throw error;
}

// Statement upload and "view source" live on plain Hono routes: the browser sends the upload
// with XMLHttpRequest to get progress events, and the PDF opens directly in a new tab.
export function registerStatementRoutes(app: Hono) {
  app.post("/api/statements", async (c) => {
    const deps = await getUserDeps(c);
    if (!deps) return c.json({ code: "UNAUTHORIZED", message: "Sign in first." }, 401);

    const { success } = await ENV.UPLOAD_LIMIT.limit({ key: deps.userId });
    if (!success) return tooManyRequests(c, "Too many uploads. Try again in a minute.");

    const declaredLength = Number(c.req.header("content-length") ?? 0);
    if (declaredLength > MAX_STATEMENT_BYTES + 64 * 1024) {
      return statementErrorResponse(
        c,
        new StatementError("PAYLOAD_TOO_LARGE", "The file is too large."),
      );
    }

    let form: FormData;
    try {
      form = await c.req.formData();
    } catch {
      return c.json({ code: "BAD_REQUEST", message: "Expected a multipart form body." }, 400);
    }
    const file = form.get("file");
    if (!(file instanceof File)) {
      return c.json({ code: "BAD_REQUEST", message: "Missing the `file` field." }, 400);
    }

    try {
      const statement = await createStatement(deps, file);
      return c.json(statement, 201);
    } catch (error) {
      return statementErrorResponse(c, error);
    }
  });

  app.get("/api/statements/:id/original", async (c) => {
    const deps = await getUserDeps(c);
    if (!deps) return c.json({ code: "UNAUTHORIZED", message: "Sign in first." }, 401);

    try {
      const { object, fileName } = await getStatementPdf(deps, c.req.param("id"));
      return new Response(object.body, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Length": String(object.size),
          "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`,
          "Cache-Control": "private, no-store",
        },
      });
    } catch (error) {
      return statementErrorResponse(c, error);
    }
  });
}
