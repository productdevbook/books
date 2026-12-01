import type { StandardSchemaV1 } from "hamur/server"

export function schema<T>(
  validate: (value: unknown) => StandardSchemaV1.Result<T>,
): StandardSchemaV1<unknown, T> {
  return { "~standard": { version: 1, vendor: "hamur-books", validate } }
}
