const markdownModules = import.meta.glob("../content/blog/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

const imageModules = import.meta.glob("../assets/images/**/*", {
  eager: true,
  query: "?url",
  import: "default",
});

function parseFrontmatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, content: source };
  const data = Object.fromEntries(
    match[1].split("\n")
      .map((line) => line.match(/^([^:]+):\s*(.*)$/))
      .filter(Boolean)
      .map(([, key, value]) => [key.trim(), value.trim().replace(/^['"]|['"]$/g, "")]),
  );
  return { data, content: match[2].trim() };
}

function resolveImages(content) {
  return [...content.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => ({
    markdownPath: match[1],
    src: imageModules[match[1].replace(/^\.\.\//, "")] || match[1],
  }));
}

function resolveImage(path) {
  if (!path) return undefined;
  return imageModules[path.replace(/^\.\.\//, "")] || path;
}

export const blogPosts = Object.entries(markdownModules)
  .map(([path, source]) => {
    const { data, content } = parseFrontmatter(source);
    const filename = path.split("/").pop().replace(/\.md$/, "");
    return {
      slug: data.slug || filename,
      ...data,
      content,
      imageSrc: resolveImage(data.image),
      images: resolveImages(content),
    };
  })
  .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
