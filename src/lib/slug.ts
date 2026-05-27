export function generateSlug(title: string | null, hostname: string): string {
  let base: string;

  if (title) {
    base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 30);
  } else {
    base = hostname.replace(/\./g, "-").replace(/[^a-z0-9-]/g, "");
  }

  if (!base) base = "design";

  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}
