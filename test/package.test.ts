import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DefaultResourceLoader, SettingsManager } from "@earendil-works/pi-coding-agent";
import { afterEach, expect, it } from "vitest";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const manifest = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { pi: unknown; files: unknown; comchatx: { skills: Record<string, unknown>; prompts: Record<string, { zh: string }> } };
const scratches: string[] = [];
afterEach(() => { for (const scratch of scratches.splice(0)) rmSync(scratch, { recursive: true, force: true }); });

const walk = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)]));

it("the pinned pi lists the package's skills as its manifest names them, and its templates, with nothing it could not read", async () => {
  const home = mkdtempSync(join(tmpdir(), "pi-package-"));
  scratches.push(home);
  const agentDir = join(home, "agent");
  const cwd = join(home, "project");
  for (const directory of [agentDir, cwd]) mkdirSync(directory);
  writeFileSync(join(agentDir, "settings.json"), JSON.stringify({ defaultProjectTrust: "always", packages: [ROOT] }));
  const loader = new DefaultResourceLoader({ cwd, agentDir, settingsManager: SettingsManager.create(cwd, agentDir) });
  await loader.reload();
  const { skills, diagnostics } = loader.getSkills();
  expect(diagnostics).toEqual([]);
  expect(manifest.pi).toEqual({ skills: ["./skills"], prompts: ["./prompts"] });
  // The Plugins page names a package's skills from its `comchatx` field alone.
  expect(skills.map((skill) => skill.name).sort()).toEqual(Object.keys(manifest.comchatx.skills).sort());
  for (const skill of skills) expect(skill.description.trim(), skill.name).not.toBe("");
  // Try it puts a template's description in the box, in Chinese from the `comchatx` field: it is the template's own sentence, which `/<name>` sends.
  const { prompts, diagnostics: unread } = loader.getPrompts();
  expect(unread).toEqual([]);
  expect(prompts.map((prompt) => prompt.name).sort()).toEqual(Object.keys(manifest.comchatx.prompts).sort());
  for (const prompt of prompts) {
    expect(prompt.content.trim(), prompt.name).toBe(`${prompt.description} $@`);
    expect(manifest.comchatx.prompts[prompt.name]?.zh, prompt.name).toMatch(/[一-鿿]/);
  }
});

it("ships its skills, its templates, its README in English and in Chinese and its license, and nothing else", () => {
  // npm 12 keys its answer by the package's name; earlier ones answer a list.
  const answer = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: ROOT, encoding: "utf8" })) as { files: { path: string }[] }[] | Record<string, { files: { path: string }[] }>;
  const packed = Array.isArray(answer) ? answer : Object.values(answer);
  const shipped = ["skills", "prompts"].flatMap((directory) => walk(join(ROOT, directory)).map((path) => relative(ROOT, path)));
  expect(packed[0]!.files.map((file) => file.path).sort()).toEqual(["LICENSE", "README.md", "README.zh-CN.md", "package.json", ...shipped].sort());
  expect(manifest.files).toEqual(["skills", "prompts", "README.zh-CN.md"]);
});

it("names the source and the three fields the gate's manifest declares, in its order, each with a label in both languages and nothing else", () => {
  type Words = { en: string; zh: string };
  const source = (manifest.comchatx as unknown as { source: { name: string; help: string; fields: Record<string, { label: Words }> } }).source;
  expect(source.name).toBe("shopify");
  expect(source.help).toMatch(/^https:\/\/shopify\.dev\//);
  expect(Object.keys(source.fields)).toEqual(["store", "client_id", "client_secret"]);
  for (const [field, { label, ...rest }] of Object.entries(source.fields)) {
    expect(rest, field).toEqual({});
    expect(Object.keys(label).sort(), field).toEqual(["en", "zh"]);
    expect([label.en.trim(), label.zh.trim()].every((one) => one !== ""), field).toBe(true);
  }
});

it("ships the one skill the gate's manifest names, skills/shopify/SKILL.md, and each README has no title, since the page prints the name", () => {
  expect(walk(join(ROOT, "skills")).map((path) => relative(ROOT, path)).filter((path) => path.endsWith("SKILL.md"))).toEqual(["skills/shopify/SKILL.md"]);
  expect(Object.keys(manifest.comchatx.skills)).toEqual(["shopify"]);
  for (const readme of ["README.md", "README.zh-CN.md"]) expect(readFileSync(join(ROOT, readme), "utf8"), readme).not.toMatch(/^# /m);
});

it("the name, the card line, its Chinese and the three field labels are the signed words", () => {
  const field = manifest.comchatx as unknown as { name: string; nameZh: string; about: string; source: { fields: Record<string, { label: { en: string; zh: string } }> } };
  expect([field.name, field.nameZh]).toEqual(["Shopify Admin API", "Shopify 后台接口"]);
  expect((manifest as unknown as { description: string }).description).toBe("Checks your Shopify orders, payouts and stock.");
  expect(field.about).toBe("查你 Shopify 店铺的订单、打款和库存。");
  expect(Object.fromEntries(Object.entries(field.source.fields).map(([name, { label }]) => [name, label]))).toEqual({
    store: { en: "myshopify.com URL", zh: "myshopify.com URL" },
    client_id: { en: "Client ID", zh: "Client ID" },
    client_secret: { en: "Client secret", zh: "Client secret" },
  });
});
