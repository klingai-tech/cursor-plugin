import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
const root = fileURLToPath(new URL("../", import.meta.url));
const endpoint = "https://klingai.com/mcp/plugin";
const configs = ["mcp.json"];
for (const path of configs) test(`${path} uses the exact regional production endpoint`, () => {
  const config = JSON.parse(readFileSync(resolve(root, path), "utf8"));
  const servers = Object.entries(config.mcpServers).filter(([name]) => /kling/i.test(name));
  assert.equal(servers.length, 1);
  const url = servers[0][1].url ?? servers[0][1].serverUrl;
  assert.equal(url, endpoint);
});
test("routing reference resolves operational links inside this host package", () => {
  const path = resolve(root, "skills/kling-ai/references/workflow-routing.md");
  const content = readFileSync(path, "utf8");
  for (const [, target] of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    if (/^[a-z][a-z\d+.-]*:/i.test(target)) continue;
    const [file, anchor] = target.split("#");
    const destination = file ? resolve(dirname(path), file) : path;
    assert.ok(existsSync(destination), `Missing routing reference: ${target}`);
    if (anchor && file) {
      const headings = [...readFileSync(destination, "utf8").matchAll(/^#{1,6} (.+)$/gm)]
        .map(([, title]) => title.toLowerCase().replace(/[^\w -]/g, "").replace(/ /g, "-"));
      assert.ok(headings.includes(anchor), `Missing routing section: ${target}`);
    }
  }
});

test("Cursor Rule uses the same endpoint and remote-first routing", () => {
  const rule = readFileSync(resolve(root, "rules/kling-ai.mdc"), "utf8");
  assert.ok(rule.includes(endpoint));
  assert.match(rule, /complete tool declarations/);
  assert.match(rule, /skill_catalog/);
  assert.match(rule, /Prompt-only.*read-only catalog routing/);
  assert.doesNotMatch(rule, /deliver the text without MCP calls/);
});

test("text-only entry cannot bypass read-only workflow routing", () => {
  const entry = readFileSync(resolve(root, 'skills/kling-ai/SKILL.md'), "utf8");
  assert.doesNotMatch(entry, /needs no MCP call|只写提示词或分镜时直接交付|仅创作时交付所需文本即结束/);
});

test("video, routing, and core skills document Kling 4.5 Preview defaults, member gating, draft_to_final_video, sampleInfo, and omni_ref_video editing rules", () => {
  const rule = readFileSync(resolve(root, "rules/kling-ai.mdc"), "utf8");
  const coreSkill = readFileSync(resolve(root, "skills/kling-ai/SKILL.md"), "utf8");
  const videoSkill = readFileSync(resolve(root, "skills/kling-ai-generate-video/SKILL.md"), "utf8");
  const modelRouting = readFileSync(resolve(root, "skills/kling-ai-generate-video/references/model-routing.md"), "utf8");
  const contract = readFileSync(resolve(root, "skills/kling-ai/references/mcp-contract.md"), "utf8");
  const workflows = readFileSync(resolve(root, "skills/kling-ai/references/tool-workflows.md"), "utf8");
  const troubleshooting = readFileSync(resolve(root, "skills/kling-ai/references/troubleshooting.md"), "utf8");

  assert.match(rule, /kling-video-v4_5_preview/);
  assert.match(rule, /draft_to_final_video/);
  for (const doc of [coreSkill, videoSkill, modelRouting]) {
    assert.match(doc, /kling-video-v4_5_preview/);
    assert.match(doc, /30s/);
    assert.match(doc, /1080p/);
    assert.match(doc, /480p/);
    assert.match(doc, /10s/);
    assert.match(doc, /AUTH\.MembershipNeed/);
    assert.match(doc, /draft_to_final_video/);
    assert.match(doc, /https:\/\/klingai\.com\/app\/membership\/membership-plan\?r=26/);
    assert.match(doc, /Option 1/);
    assert.match(doc, /Option 2/);
    assert.doesNotMatch(doc, /https?:\/\/kling\.ai\b/);
    assert.doesNotMatch(doc, /query_membership_and_credits`? confirms a non-member/i);
    assert.doesNotMatch(doc, /remain visible in (?:`who_am_i`|discovery).*for non-members|are visible in `who_am_i`.*for non-members/i);
  }
  for (const doc of [videoSkill, modelRouting, contract]) {
    assert.match(doc, /source_work/);
    assert.match(doc, /workRef/);
    assert.match(doc, /canUpscaleFinal/);
    assert.match(doc, /sampleInfo/);
    assert.match(doc, /first_image/);
    assert.match(doc, /700/);
  }
  assert.match(workflows, /draft_to_final_video/);
  assert.match(coreSkill, /expireTip/);
  assert.match(troubleshooting, /AUTH\.MembershipNeed/);
  assert.match(troubleshooting, /https:\/\/klingai\.com\/app\/membership\/membership-plan\?r=26/);
  assert.doesNotMatch(troubleshooting, /https?:\/\/kling\.ai\b/);
  assert.doesNotMatch(troubleshooting, /remain visible in `who_am_i`.*for non-members/i);
});
