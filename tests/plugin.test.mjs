import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { verifyPlugin } from "../scripts/verify-plugin.mjs";

test("the Global Cursor plugin satisfies its package contract", () => {
  const result = verifyPlugin();

  assert.deepEqual(result, {
    name: "kling-ai",
    endpoint: "https://kling.ai/mcp/plugin",
    version: "1.6.2"
  });
});

test("suggested prompts cover Image 4.0, Kling 4.5 Preview showcase flows, motions, and Elements in both languages", () => {
  const examples = readFileSync(new URL("../skills/kling-ai/references/prompt-examples.md", import.meta.url), "utf8");

  for (const [heading, expected] of [
    ["Suggested prompts", [
      /Kling Image 4\.0.*3 cinematic concept stills/,
      /Kling 4\.5 Preview.*ancient Egyptian pyramids/,
      /Kling 4\.5 Preview.*outfit photo.*UGC video/,
      /Kling 4\.5 Preview.*Mona Lisa/,
      /motion library/,
      /reusable Element/
    ]],
    ["推荐提示词", [
      /可灵图片 4\.0 生成 3 张爆火中式天宫美学概念组图/,
      /可灵 4\.5 Preview.*古埃及金字塔知识科普视频/,
      /可灵 4\.5 Preview.*穿搭图片.*电商 UGC 视频/,
      /可灵 4\.5 Preview.*中式天宫美学电影感视频/,
      /动作库/,
      /可复用主体/
    ]]
  ]) {
    const section = examples.split(`## ${heading}\n\n`)[1]?.split("\n## ")[0];
    assert.ok(section, `Missing section: ${heading}`);
    const prompts = section.trim().split("\n");
    assert.equal(prompts.length, expected.length);
    for (const [index, prompt] of prompts.entries()) {
      assert.ok(prompt.startsWith("- "));
      assert.match(prompt, expected[index]);
      assert.doesNotMatch(prompt, /最新|latest|V4|8K/i);
    }
  }
});

test("Cursor routes audio requests from the Rule and core Skill", () => {
  for (const path of ["rules/kling-ai.mdc", "skills/kling-ai/SKILL.md"]) {
    const entry = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
    assert.ok(entry.includes("kling-ai-generate-audio"), `Missing audio route in ${path}`);
  }
  const audio = readFileSync(new URL("../skills/kling-ai-generate-audio/SKILL.md", import.meta.url), "utf8");
  for (const field of ["workflow-routing.md", "text_to_audio", "audio_edit", "canEdit", "source_work", "VOICE_ID", "voice_11", "query_membership_and_credits"]) {
    assert.ok(audio.includes(field), `Missing audio contract: ${field}`);
  }
});
