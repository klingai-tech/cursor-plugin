# Account-scoped capability discovery

Read this before choosing a model for generation or a model recommendation. Status, credit, and library queries do not need model discovery.

## Discover candidates

1. Read the current connection's complete `tools/list`, following all pagination. Only discovered tools are candidates. A failed discovery is not an empty list and must not trigger a fallback to old capabilities.
2. If the live `who_am_i` schema declares `tools`, pass a nonempty set of relevant generation tools; otherwise read the full response. Do not invent model or field filters. For V4 discovery, include all discovered generation tools that support the requested output type and intent.
3. Treat `who_am_i.availableModels` and each tool's `models` as the authority for this account. Match requested canonical names or declared aliases within that set. A tool's existence, examples, membership tier, or `defaultModel` alone does not establish model access; the default must also belong to its model set.
4. If a requested model is missing from the filtered response, check the remaining discovered generation tools before concluding it was not returned. A model available only for another output type is not a candidate for this request. Explain that mismatch without claiming an account permission failure or changing the requested media type.
5. Fix one tool/model pair, then read [model parameters](model-parameters.md). Never move a model or its arguments to a different tool.

## Video candidates

For text-driven video, query the discovered `text_to_video` and `omni_ref_video` models together. For image-driven video, compare `image_to_video` and `omni_ref_video`. Include `draft_to_final_video` for 480p-to-1080p draft upgrades (`canUpscaleFinal=true`), `omni_ref_video` for video modification/editing (no separate `video_edit` tool), and `motion_control` for motion transfer. Availability and per-tier defaults/caps of `kling-video-v4_5_preview` and `draft_to_final_video` are determined strictly by live `who_am_i.availableModels` (server authority): never treat `query_membership_and_credits` showing a non-member as disqualifying `kling-video-v4_5_preview`, never assume `kling-video-v4_5_preview` is present without checking live `who_am_i`, and never submit a model ID omitted from `who_am_i`. Preserve live `who_am_i` defaults (`1080p` + `30s` for members; `480p` + `10s` for non-members), and handle membership gating reactively if a requested model or tier-gated setting is absent from `who_am_i` or rejected with `AUTH.MembershipNeed`. Only on the bundled route, follow [video model routing](../../kling-ai-generate-video/references/model-routing.md) for eligibility and ranking.

## Audio candidates

Check live `tools/list` and `who_am_i` BEFORE calling `text_to_audio`, `audio_edit`, `voice_*`, or binding `VOICE_ID` in `omni_ref_video` (especially before `voice_create` so you do not upload local files unnecessarily). Discover `text_to_audio` for a new track or `audio_edit` for an existing professional work, and confirm `who_am_i` returns a compatible model with its mode, count, prompt limits, and voice slots. If the required tool is absent from `tools/list`, `who_am_i` returns no models for it, or the server returns a rollout, allowlist, or permission refusal, explain that the feature is rolling out gradually and is not yet enabled for this account, then stop without re-logging in, switching region/channel, retrying, or calling `feedback`. A standalone track needs an audio tool even when a video tool supports sound.

## Selection and visibility

- A user-specified model takes precedence when an eligible pair is returned. Match model names and families, including V4 and V4 Flash, using live canonical names and declared aliases. Identify the selected model by its returned name and recommend only models returned by the current account.
- Required references, duration, sound, speed, and budget take precedence over version preferences. Do not silently drop requirements, increase output count, or lower specifications to make a model fit.
- Reuse one successful discovery response during the same generation preparation. Refresh after reconnecting, switching account/endpoint, changed entitlements, a capability notification, or a rejected model/argument; query additional tools when the candidate set changes.
- A filtered response says nothing about unqueried tools. If full discovery still does not return a requested model, report only that the current connection did not return it. If the user says it is enabled, follow [capability troubleshooting](troubleshooting.md#model-capability-mismatch); do not guess a model identifier or probe access by generating.
- Model capability comes from `who_am_i`; request encoding comes from the tool's `inputSchema`. Tool examples cannot expand model capabilities. Refresh inconsistent or incomplete definitions; if no valid request satisfies both, stop before submission.
