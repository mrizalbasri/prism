import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const SHADES = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
const COLORS =
  /-((?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(\d{2,4}))\b/g;

// Tailwind silently skips a shade that does not exist: a border then turns black.
it("only uses color shades that exist", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const theme = css.slice(css.indexOf("@theme"), css.indexOf("\n}", css.indexOf("@theme")));
  const files = ["app", "components"].flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => join(folder, file)),
  );

  const unknown = files.flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(COLORS)]
      .filter(([, color, shade]) => !SHADES.includes(shade) && !theme.includes(`--color-${color}:`))
      .map(([, color]) => `${file}: ${color}`),
  );
  expect(unknown).toEqual([]);
});
