export function pascalToSnakeCase(value: string): string {
  return value
    .replace(/([A-Z])/g, "_$1")
    .replace(/^_/, "")
    .toLowerCase();
}
