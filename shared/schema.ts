import type { StandardSchemaV1 } from "hamur/server"

export function schema<T, I = T>(
  validate: (value: unknown) => StandardSchemaV1.Result<T>,
): StandardSchemaV1<I, T> {
  return { "~standard": { version: 1, vendor: "hamur-books", validate } }
}
