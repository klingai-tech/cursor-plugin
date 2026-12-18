# Account-scoped capability discovery

Read this before choosing a model for generation or a model recommendation. Status, credit, and library queries do not need model discovery.

## Discover candidates

1. Read the current connection's complete `tools/list`, following all pagination. Only discovered tools are candidates. A failed discovery is not an empty list and must not trigger a fallback to old capabilities.
2. If the live `who_am_i` schema declares `tools`, pass a nonempty set of relevant generation tools; otherwise read the full response. Do not invent model or field filters. For V4 discovery, include all discovered generation tools that support the requested output type and intent.
3. Treat `who_am_i.availableModels` and each tool's `models` as the authority for this account. Match requested canonical names or declared aliases within that set. A tool's existence, examples, membership tier, or `defaultModel` alone does not establish model access; the default must also belong to its model set.
4. If a requested model is missing from the filtered response, check the remaining discovered generation tools before concluding it was not returned. A model available only for another output type is not a candidate for this request. Explain that mismatch without claiming an account permission failure or changing the requested media type.
5. Fix one tool/model pair, then read [model parameters](model-parameters.md). Never move a model or its arguments to a different tool.

## Video candidates

For text-driven video, query the discovered `text_to_video` and `omni_ref_video` models together. For image-driven video, compare `image_to_video` and `omni_ref_video`. Include `draft_to_final_video` for 480p-to-1080p draft upgrades (`canUpscaleFinal=true`), `omni_ref_video` for video modification/editing (no separate `video_edit` tool), and `motion_control` for motion transfer. Availability, allowed resolutions, and duration limits of `kling-video-v4_5_preview` and `draft_to_final_video` strictly follow live `who_am_i` (members default to `1080p` + `30s`; non-members default to `480p` + `10s`). Never treat `query_membership_and_credits` showing a non-member as blocking `kling-video-v4_5_preview`, never assume `kling-video-v4_5_preview` is present without checking live `who_am_i`, and never submit a model ID omitted from `who_am_i`. Only on the bundled route, follow [video model routing](../../kling-ai-generate-video/references/model-routing.md) for eligibility and ranking.

## 音频候选

调用 `text_to_audio`、`audio_edit`、`voice_*` 或在 `omni_ref_video` 中绑定 `VOICE_ID` 之前（尤其是 `voice_create` 上传本地文件之前），必须先检查实时 `tools/list` 与 `who_am_i`。新作品发现 `text_to_audio`，已有专业作品的编辑发现 `audio_edit`，并通过 `who_am_i` 核对模型、模式、数量、提示词上限与音色槽位。若对应工具未出现在 `tools/list`、`who_am_i` 未返回该工具的模型，或服务端返回灰度/白名单/权限拒绝，直接向用户说明该功能正在灰度放量、当前账号暂未开放并停止（不要重新登录、不要切换站点/渠道、不要重试，也不要调用 `feedback`）。独立音频使用音频工具；视频模型的声音能力只适用于视频。

## Selection and visibility

- A user-specified model takes precedence when an eligible pair is returned. Match model names and families, including V4 and V4 Flash, using live canonical names and declared aliases. Identify the selected model by its returned name and recommend only models returned by the current account.
- Required references, duration, sound, speed, and budget take precedence over version preferences. Do not silently drop requirements, increase output count, or lower specifications to make a model fit.
- Reuse one successful discovery response during the same generation preparation. Refresh after reconnecting, switching account/endpoint, changed entitlements, a capability notification, or a rejected model/argument; query additional tools when the candidate set changes.
- A filtered response says nothing about unqueried tools. If full discovery still does not return a requested model, report only that the current connection did not return it. If the user says it is enabled, follow [capability troubleshooting](troubleshooting.md#model-capability-mismatch); do not guess a model identifier or probe access by generating.
- Model capability comes from live `who_am_i` (`description`, `inputs[].description`, `arguments[]`)—including supported input combinations, audio/SFX behavior (including prompt-driven native audio when no separate toggle is declared), and any remote `skill_catalog` workflow pointers—which always overrides static summaries or examples in this plugin; request encoding comes from the tool's `inputSchema`. Whenever live `who_am_i` (a model's `description` or `inputs[].description`) instructs calling `skill_catalog` for a specific workflow ID to handle a requested capability (such as multi-image reference or specialized flows), call `skill_catalog` with that exact ID and follow the loaded workflow (passing top-level `workflowSource` when declared by the tool schema) instead of blocking or forcing a different model/tool. Tool examples cannot expand model capabilities. Refresh inconsistent or incomplete definitions; if no valid request satisfies both, stop before submission.
