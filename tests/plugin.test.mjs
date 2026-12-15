import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { verifyPlugin } from "../scripts/verify-plugin.mjs";

test("the China Cursor plugin satisfies its package contract", () => {
  const result = verifyPlugin();

  assert.deepEqual(result, {
    name: "kling-ai",
    endpoint: "https://klingai.com/mcp/plugin",
    version: "1.6.1"
  });
});

test("suggested prompts cover Image 4.0, both 4.0 video models, HDR, motions, and Elements in both languages", () => {
  const examples = readFileSync(new URL("../skills/kling-ai/references/prompt-examples.md", import.meta.url), "utf8");

  for (const [heading, expected] of [
    ["Suggested prompts", [
      /Kling Image 4\.0.*series of three images in one request/,
      /Kling 4\.5 Preview to generate a 30-second, 1080p/,
      /Kling 4\.0 Flash.*20-second, 720p/,
      /motion library/,
      /reusable Element/
    ]],
    ["推荐提示词", [
      /可灵图片 4\.0 一次生成 3 张连续组图/,
      /可灵 4\.5 Preview 生成一段 30 秒、1080p/,
      /可灵 4\.0 Flash.*首帧.*20 秒、720p/,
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
