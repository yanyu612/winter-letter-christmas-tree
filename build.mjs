import { readFile, writeFile } from "node:fs/promises";

const here = import.meta.url;
const read = (name) => readFile(new URL(name, here), "utf8");
const [template, css, scene, gift, font, license] = await Promise.all([
  read("page.template.html"), read("style.css"), read("scene.js"), read("gift.js"),
  readFile(new URL("assets/great-vibes-latin.woff2", here)), read("assets/great-vibes-ofl.txt"),
]);

const stylesheet = css.replace("assets/great-vibes-latin.woff2", "data:font/woff2;base64," + font.toString("base64"));
const scripts = [scene, gift].map(source =>
  "<script>\n" + source.replace(/<\/script/gi, "<\\/script") + "\n</script>"
).join("\n");
const page = template
  .replace("<!-- INLINE_STYLE -->", () => "<style>\n/*\n" + license + "\n*/\n" + stylesheet + "\n</style>")
  .replace("<!-- INLINE_SCRIPTS -->", () => scripts);
await writeFile(new URL("index.html", here), page, "utf8");
