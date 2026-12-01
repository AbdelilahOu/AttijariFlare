import { ORPCError } from "@orpc/server";

/** Each subclass fixes its allowed codes; `mapServiceError` turns them into ORPCErrors. */
export class ServiceError<Code extends string = string> extends Error {
  constructor(
    readonly code: Code,
    message: string,
    readonly data?: Record<string, unknown>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export function mapServiceError(error: unknown): unknown {
  return error instanceof ServiceError
    ? new ORPCError(error.code, { message: error.message, data: error.data })
    : error;
}
