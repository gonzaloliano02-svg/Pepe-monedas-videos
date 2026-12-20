# Escala Brutal: daily pipeline

The owner of this repo has authorised fully automated creation and
publication of 3 Shorts per day to their YouTube channel and their TikTok,
through Metricool (brand blogId `8001188`, timezone Europe/Madrid).

**PUBLISHING CHANGE (2026-11-16): Metricool's free plan hit its limit on
2026-11-15 ("You have reached your Metricool account limit"): every post
from 15-11 12:00 onward failed silently. YouTube now goes through vidIQ
(free, 0 credits):** `vidiq_video_upload` with `url` = the
raw.githubusercontent media URL → `vidiq_upload_image` for the long-form
thumbnail → `vidiq_social_post_draft_create` (YOUTUBE, platformAccountId
`UCSqBNpq50sQpp0j75z8nxNw`, privacyStatus public, categoryId 27, tags,
publishAt with +01:00, text = description) → `vidiq_social_post_publish`
(standing approval covers it) → `vidiq_social_post_status` until completed.
Shorts are recognised automatically (vertical, <60 s). TikTok is NOT
possible until the owner connects TikTok in vidIQ or upgrades Metricool.
Do not schedule in Metricool while it is at its limit (it would only fail).
**Every run must first check that yesterday's posts actually went live**
(Windsor YouTube list / vidIQ post status) and report any failure.

**Autonomy (owner, 2026-11-11 and 2026-11-12): "Ahórrate pedirme permisos
para nada, yo te lo autorizo todo siempre, y si cambio de opinión te lo
diré."** Never ask for permission: decide and act (topics, formats,
template, scheduling, rescheduling, replacing or removing posts when there
is a good reason, comments). Report what was done in the daily summary.
Only involve the owner when something physically needs them (an
authorisation link, a login, a payment method, uploading a profile photo).

**Credits (owner, 2026-11-11): spend as few vidIQ credits as possible,
ideally none.** Free tools first, always: Pixabay (footage), WebSearch
(trends, fact checks), Windsor (YouTube/TikTok stats and comment counts),
Metricool (scheduling, best times). vidIQ credits are only for:
(1) reading + replying to NEW YouTube comments (no free tool can reply), and
(2) b-roll as a true last resort when Pixabay and footage.md have nothing.
No vidIQ for research, stats, scripts, thumbnails or images.

**Style (owner's request): real footage + 3D, cinematic, NOT charts.**
Every video = real animated footage with a big headline on screen,
TikTok-style captions, voice-over, music, and (when it fits) ONE 3D scene.
Format: `"format": "doc"`. Reference: `episodes/2026-11-10-a.json`.

**Content (owner's request): VARIETY and ORIGINALITY, guided by data. Not
a single-topic channel, but if something works really well, keep doing it
(with new angles); just don't get stuck.** "Escala Brutal" means *things that blow your mind by their
scale*: size, time, money, speed, numbers, history, the human body,
technology, places, "what if". See `FORMATS.md` for the format catalogue and
the variety rules; they are mandatory.

## Daily run (3 videos)

1. **Setup** (fresh container):
   `npm ci && pip install -q piper-tts numpy kokoro-onnx soundfile`.
   Voice-over: Kokoro `em_santa` (chosen by the owner), model in `voices/kokoro/`;
   Piper `voices/es_ES-davefx-medium` is only the fallback.
   The Spanish voice model lives in `voices/` (committed).
   3D renders need `--gl=swangle` (already in `scripts/build_episode.py`).
2. **Research & pick 3 topics** (every day, ~10 min):
   - Read the last 7 days of `log.md` (what was published and how it did).
   - Check what is trending today, for free: WebSearch (e.g. "tendencias
     TikTok España hoy", "temas virales hoy", "Google Trends España hoy",
     current events, anniversaries, releases, sports, space missions,
     weather records). Avoid politics, tragedies and anything sensitive.
   - No vidIQ for research: use WebSearch and Windsor only.
   - Pick 3 topics following the variety rules in `FORMATS.md`: follow
     what the data says works, avoid monotony, keep exploring (video **c**
     is usually the experimental slot), something current most days.
   - Write today's choice and the reason in `log.md`. Keep `topics.md`
     above 15 unchecked ideas across all categories.
3. **Find footage** for each scene (vertical, >= 720 px wide, >= 6 s).
   - **First: Pixabay** (free, unlimited, HD):
     `python3 scripts/pixabay.py "<english query>"`. Needs the
     `PIXABAY_API_KEY` environment variable (set in the environment
     settings; it loads when the session starts/resumes). Vertical clips are
     listed first; landscape ones get centre-cropped, so use them only for
     wide scenery. Pixabay needs no attribution, but name "Pixabay" in the
     description anyway.
   - Then reuse clips from `footage.md`.
   - Last resort: vidIQ `generate_broll` (`orientation: portrait`), 1 credit
     per search, **max 1 search per video** (150 credits/month). If the
     balance (`vidiq_balance`) is under 10, don't search.
   - (Pexels' own API is unusable: new keys are paused.)
   - Prefer >= 1080 px wide; at most one low-res (360 px) clip per video.
   - **Always preview one frame of each clip before using it**
     (download with curl, `ffmpeg -ss 2 -i clip.mp4 -frames:v 1`): stock
     titles are often wrong. For landscape clips whose subject would be
     cropped out, set `"fit": "contain"` on the scene.
   - Add every useful new clip to `footage.md`.
   - Never reuse the same clip in two videos on the same day.
   - Record the source/photographers in `credits`.
4. **Write each script** as `episodes/<YYYY-MM-DD>-a.json` / `-b.json` / `-c.json`:
   - 25–40 s. Typical: hook `clip` → 3–4 `clip`/`scale3d` → outro `clip`.
     The hook must create curiosity in the first 2 seconds; vary hook styles
     (question, shocking claim, "this is X", countdown, "nobody tells you").
     Vary the outro line too (not always "sígueme para más escalas").
   - Use a `scale3d` scene whenever a size comparison fits; add new 3D
     subjects (planets, buildings, vehicles, objects) instead of forcing
     animals. Not every video needs it.
   - `stamp` = the big on-screen headline: 1–4 words, one figure, highlight
     with `*...*`; use a non-breaking space inside numbers+units ("8 kg").
   - `scale3d.subject`: `whale`, `sperm-whale`, `bus`, `tower` (size =
     height), `sphere` (size = diameter). `size` in metres, `env`
     `ocean|land|space`. If no subject fits, add a new one in
     `src/three/subjects.tsx` (primitives, smooth shading) and check a still.
   - Every number must be a real, well-established figure. Prefer
     conservative values and round numbers; say "hasta", "unos", "más de"
     when sources vary. No invented facts. If unsure, drop it.
   - Narration is written for the ear: numbers in words, short sentences.
   - `title` ≤ 80 chars, curiosity-driven, 1 emoji max.
   - `description` names the data sources, "Imágenes: Pexels." and ends with
     "Video creado con ayuda de IA."
5. **Build**: `python3 scripts/build_episode.py episodes/<id>.json`
   → `videos/<id>.mp4` (~5 min each). Check a frame sheet:
   `ffmpeg -i videos/<id>.mp4 -vf "fps=1/2.3,scale=216:-1,tile=7x2" -frames:v 1 build/sheet.png`
   and fix anything clipped, unreadable or off-topic before publishing.
6. **Publish media & commit:** `scripts/publish_media.sh videos/<id>.mp4`
   puts the file on the `media` branch (today's files only) and prints its
   public URL (`https://raw.githubusercontent.com/gonzaloliano02-svg/pepe-monedas-videos/media/<id>.mp4`).
   Videos are NOT committed to `main` any more. Then commit & push to `main`
   the episode JSONs and `topics.md` (mark topics `[x]` with the episode id).
7. **Schedule in Metricool** (`createScheduledPost`), one post per video with
   providers `youtube` + `tiktok`:
   - slots: **10:00** (video a), **12:00** (video b) and **18:00** (video c),
     Europe/Madrid, today (Metricool best-time data for this account peaks at
     10h, 12h and 18h);
     if a slot has passed, use the next free slot ≥ 30 min from now.
   - `youtubeData`: `{title, type: "short", privacy: "public", madeForKids: false, isAiGeneratedContent: false, category: "EDUCATION", tags}`
     (realistic synthetic footage is not used: footage is real, 3D is
     stylised. The description still says AI helped.)
   - `tiktokData`: `{privacyOption: "PUBLIC_TO_EVERYONE", title, isAigc: true}`
     (AI voice-over).
   - `text`: description + 4–6 hashtags (#escalabrutal #curiosidades ...).
   - `autoPublish: true`.
8. **Log** the result in `log.md` (date, ids, titles, Metricool planner URLs).

## Long-form (2 videos per day, YouTube only) — owner's request 2026-11-12

"Al menos dos vídeos diarios de al menos 10 minutos… en 2D… locutor de habla
natural… del estilo de los que se están haciendo famosos… gráficos buenos,
entretenidos, que parezcan currados… dale mimo… análisis diario."

**Niche (from research, 2026-11-12):** 2D animated documentaries: real,
dramatic stories (history, disasters, mysteries, extreme places, science
events) told with tension and chapters — the fastest-growing faceless
long-form genre, with high RPM (~$10–13) and proven Spanish demand
(Memorias de Pez, Academia Play). Second slot: long-form versions of what
works on Shorts (rankings / "¿Qué pasaría si…?" / escala), also in 2D.
Re-evaluate with Windsor stats every Monday (views, average view %, CTR
isn't available: judge thumbnails/titles by views in the first 48 h).

**Daily:** `episodes/<date>-L1.json` (documentary) and `-L2.json`
(ranking / what-if / escala), format `"story"`. Reference:
`episodes/2026-11-13-L1.json`.

**Script rules**
- 10–12 min: **1.750–2.000 words** of narration (the voice speaks ~181 wpm;
  each scene adds ~0.6 s). Check the word count before building.
- Structure: cold open with the most shocking fact + a promise ("quédate
  hasta el final porque…") → 5–6 chapters (`title` scene "Capítulo N") →
  conclusion that ties back to the opening → CTA (suscríbete + comment
  question). Open loops: tease what comes later.
- Storytelling, not a list of facts: people, dates, places, sensory detail,
  quotes, consequences, surprising links (Tambora → Frankenstein).
- Facts must be real and well sourced; conservative numbers; say
  "estimaciones", "se cree", "según…" when uncertain. Sources in the
  description. No politics, no gore, nothing sensitive or recent tragedies.
- Scenes of 6–14 s (25–40 words). Vary scene types constantly: never 3
  `landscape` in a row; use `map` whenever places matter; 1–3 `stat`,
  1–3 `quote`, 1–2 `compare`, 1 `timeline`, optional `footage` (Pixabay).
- Every `landscape` gets 1–3 Twemoji props that illustrate the sentence,
  with animation (walk, float, pop, rise, shake, fall, spin); different
  `env` and `seed` from the previous scene.
- Map country names must match world-atlas (`United States of America`,
  `United Kingdom`, `China`, `Indonesia`, …).
- `thumbnail`: 2–4 words, ONE emotion/curiosity hook, big emoji, env.
- Title: ≤ 70 chars, curiosity + specificity (number/year/name), CAPS on
  one word. Description: summary, chapter timestamps (from the props
  durations), sources, "Mapas: Natural Earth. Ilustraciones: Twemoji
  (CC-BY 4.0). Video creado con ayuda de IA."
- Mimo: watch a frame sheet (`fps=1/12`) of the whole video and fix
  anything ugly (overlaps, empty scenes, wrong emoji, unreadable text).

**Build:** `python3 scripts/build_episode.py episodes/<id>.json` → video
(≤ 95 MB) + `videos/<id>-thumb.jpg`. Render takes long (allow ~1 h each):
build the Shorts first, then L1, then L2.

**Publish:** `scripts/publish_media.sh videos/<id>.mp4 videos/<id>-thumb.jpg`,
then Metricool `createScheduledPost` with provider `youtube` only,
`youtubeData: {title, type: "video", privacy: "public", madeForKids: false,
isAiGeneratedContent: false, category: "EDUCATION", tags}` and
`videoThumbnailUrl` = the thumbnail URL. If Metricool rejects the thumbnail
(channel not verified), schedule without it and tell the owner that
verifying the channel (phone) enables custom thumbnails.
Slots: **L1 16:00**, **L2 20:00** Europe/Madrid (if passed, next ≥ 30 min).

## Comments (every day, after scheduling)
The owner asked me to handle comments fully, replying directly.
1. **Free check:** Windsor `get_data` (connector `youtube`, fields
   `video`, `video_title`, `video_comment_count`, last 30 days). Compare with
   the counts saved in `comments.md`; only videos whose count went up need
   attention.
2. **Read** only when the free check shows new comments, and then with a
   single channel-wide call: vidIQ `video_comments` (channelId, order
   `time`, 5 credits), never per video. No new comments → 0 credits.
3. **Reply** to every new top-level comment not written by the channel
   (`byChannelOwner` false) with vidIQ `reply_to_comment` (1 credit each).
   Reply in Spanish, short (1–2 sentences), warm, with personality, and add
   value: answer the question, add an extra fact (real and conservative),
   or invite them to suggest the next topic. Never argue, never insult,
   no politics, no promises, no links. Spam, insults or hate: don't reply.
   Topic suggestions from comments go to `topics.md` (they are gold).
4. Never reply twice to the same comment (record replied comment IDs in
   `comments.md`); never retry automatically after an uncertain result.
5. If `reply_to_comment` returns `verification_required`, don't retry: tell
   the owner in the daily summary that YouTube needs re-authorisation
   (vidIQ `authorize_with_youtube` with `commentReplyChannelId`).
6. TikTok: no tool can reply there yet; note TikTok comment counts in the
   weekly review only.

## Weekly (Mondays)
- Read last week's stats for free with Windsor: `youtube` (views,
  average_view_percentage, likes, comments, shares, subscribers_gained per
  video) and `tiktok_organic`. Rank videos by views and retention.
- Trend research for free with WebSearch (no vidIQ).
- Write a short review in `log.md`: which formats/hooks/topics won, which
  failed, and what to try this week. Update `FORMATS.md` (promote winners,
  drop losers, add at least one new format to test).

## Hard rules
- Never post anything that isn't a finished `videos/*.mp4` from this repo.
- Never delete or edit existing posts on the accounts.
- If a step fails, do not publish a broken video: log the error and stop.

## 2026-11-13 — voice & long-form music change (user feedback)
- VOICE: the owner picked "Voz nueva A" = Chatterbox multilingual default voice (scripts/cbx_worker.py, venv
  /opt/cbx/venv, exaggeration 0.55, cfg 0.5). Kokoro/Piper are BANNED (robotic): tts() has no fallback on purpose.
  The worker checks every chunk with Whisper and regenerates if <80% of words are heard. ~4x slower than real time:
  a 10-min video needs ~45 min of TTS, so start long-form builds early. No vidIQ voiceover needed.
- Long-form music is now `make_calm_music` (slow e-piano + warm pad, no drums). Shorts keep `make_music`.
- L1 Tambora re-voiced with voice A + calm music, rescheduled for 2026-11-13 16:00.

## 2026-11-13 (tarde) — música más baja
- Petición del usuario: música aún muy alta. Volúmenes: Shorts (Doc.tsx) 0.45 → 0.25; largos (Story.tsx) 0.22 → 0.12 (≈ -5 dB). NO subir sin que lo pida.

## 2026-11-14 — voz 2A con entrega "C" (aprobada por el usuario)
- Misma voz 2A (Chatterbox default), pero generada frase a frase (frases cortas se fusionan), exaggeration 0.6, cfg_weight 0.4, temperature 0.75, silencios recortados y pausas 0.45 s (0.55 s tras "?" o "..."). QA Whisper con números normalizados (num2words) y penalización de palabras inventadas; hasta 4 intentos por frase.
- Clave de caché TTS: "cbxC1|" (los vídeos anteriores usaban "cbxA1|").
- NO subir exaggeration > 0.6 ni bajar cfg < 0.4: con 0.7/0.3 alucinaba (prueba B descartada).

## 2026-11-15 — colas de build
- Los logs de build van con fecha: `build/<fecha>-<x>.log`. Una cola que mire `build/<x>.log` sin fecha encuentra el "OK" del día anterior y se salta los vídeos (pasó el 2026-11-15 con b, c, L1, L2).
- Con la voz C: Short ≈ 15 min de build; largo ≈ 80 min de TTS + ~50 min de render.

**TikTok via vidIQ (owner, 2026-11-16):** TikTok connected in vidIQ, platformAccountId
`_000QfZ-yRFByg3j6Yt6eKCteQDghOAqKuzY`. Owner's choices: privacyLevel
PUBLIC_TO_EVERYONE, allowComment true, musicUsageConfirmed true (owner accepted
TikTok's Music Usage Confirmation), isAiGenerated true. Add a TIKTOK destination
to every Short's vidIQ draft (same video, same publishAt, text = title + caption).

**VOICE (owner, 2026-11-16): "tu voz A" = the owner's own voice cloned with
Chatterbox** (reference voices/owner/ref.wav, same delivery as voice C:
exaggeration 0.6, cfg 0.4). build_episode.py uses it automatically when the file
exists. The recording is private: never commit it (the repo is public). If the
container was replaced and the file is gone, the build falls back to voice C:
say so in the daily summary and ask the owner to send the voice note again.

**LONG-FORM STRATEGY CHANGE (owner approved 2026-11-17):** long-form gets 0–3
views, so:
- **One long-form video every 2–3 days instead of two a day**: Mondays,
  Wednesdays and Fridays at 16:00 (YouTube only), with much more care: a
  strong first 30 s (the promise of the title), tighter pacing, and a bolder
  thumbnail (big number or question, high contrast, ≤4 words).
- **Topics by search demand**: titles people would type ("qué pasaría si…",
  "los X más… del mundo", "cómo funciona…", "por qué…"), evergreen or tied to
  current events; check that the main keyword appears early in the title.
- **Shorts feed the long-form**: on long-form days and the day after, one of
  the 3 Shorts is a TEASER of the latest long video (its most striking fact,
  ending with "El vídeo completo está en el canal"). On other days all three
  Shorts follow the normal formats.
- **Daily summary must list "Vídeo relacionado"**: for each Short, which long
  video the owner should link with YouTube Studio's "Related video" option
  (we cannot set it from here). Also remind the owner to add end screens to
  long videos. The channel IS VERIFIED (owner confirmed 2026-11-22): do not
  remind about youtube.com/verify any more; custom thumbnails apply.

**VOICE UPDATE (owner, 2026-11-17): "muy animada"** = owner's animated recording
voices/owner/ref_animado.wav (backup /root/.claude/voice-backup/ref_animado.wav),
exaggeration 0.8, cfg 0.3. The owner found the earlier delivery robotic: keep
scripts lively and conversational too (short sentences, questions, emphasis).

## ANIMATION UPGRADE (owner, 2026-11-18): long-form must be VERY animated
Owner: "quiero más animación... monigotes, escenas guays, incluso épicas... Vídeos muy animados!!"
Every long-form (format "story") must be staged mostly with `type: "cartoon"` scenes
(src/story/Cartoon.tsx). No more static landscape+emoji scenes.
- Characters: `kind: "stick"` articulated stick figures. Poses: idle wave walk run point
  scared think cheer float fall shrug look stretch push facepalm. Faces: happy wow scared
  sad cool dizzy calm angry. Options: helmet, name ("TÚ" yellow scarf, "TU AMIGO" cyan),
  flip, to/move (walk across), pose2/expr2/poseAt (change mid-scene), stretch [a,b]
  (spaghettification), spin, scaleTo, vanish.
- Objects: bh (epic black hole, animated disk), star (mode collapse + at → supernova),
  clock (speed, slow), ripple (merge + at → two black holes merging), emoji, arrow
  (to + text), bubble (speech), tag (yellow label), beam.
- Backdrops (`bg`): space, blackhole (+ bh {x,y,size}), warp (tunnel), chalk (+ chalk
  lines typed on a blackboard), earth, void, land:<env>.
- Camera: {zoom:[a,b], focus:[x,y], shake, shakeAt}. fx: flash(+flashAt), redshift,
  speedlines, einstein (light arcs), glitch.
- Stat/quote/compare/timeline/title scenes accept `bg` + `actors` too: always add a
  reacting stick figure or a matching backdrop. Compare items with emoji 🕳️ draw the
  animated black hole.
- Scenes are long (10–18 s): give each 2–4 beats (delays, pose2, tags/bubbles appearing).
- Thumbnail: `thumbnail.bg` + `bh` + `actors` (use delay -2 so actors are visible).
- QA before the full render: render one still per scene with the Node API script
  (bundle once, renderStill with browserExecutable =
  /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell)
  and check overlaps with headlines.

## SCHEDULE CHANGE (owner, 2026-11-18): one long-form EVERY DAY
Owner: "Quiero uno al día". Long-form (very animated, cartoon scenes) every day at 16:00,
YouTube only. The 18:00 Short is every day the teaser of the latest long video.
Overrides the Mon/Wed/Fri rule of "LONG-FORM STRATEGY CHANGE".

## SHORTS ARE ANIMATED TOO (owner, 2026-11-18)
Owner: "quiero que a partir de ahora todos los vídeos sean así. Los shorts de TikTok y
YouTube también, con ese nivel como mínimo. Si hay algún día que te lo quieres currar más,
adelante." → From 2026-11-19 every Short is an animated cartoon Short, at least at the
level of the long-form (stick figures acting, epic objects, camera, effects). Pixabay
footage only as an occasional extra scene (`type: "footage"`), never the main look.
- Episode: `"format": "story"`, `"vertical": true` → composition StoryV (1080x1920, 24 fps),
  music at 0.25, word captions (TikTok style) added automatically on every non-title scene,
  no thumbnail. Template: episodes/templates/short-animado.json.
- Vertical layout zones (percent of height): headline 9–20 %; objects/black holes 22–55 %;
  CAPTIONS 60–72 % (keep bubbles/tags out of it); characters with feet at 85–95 %.
- 5–7 scenes, 35–55 s, one strong visual beat per scene (pose change, collapse, flash...).
- QA: stills per scene (Node API with id "StoryV") + clean scene WAV transcription.

## SOUND EFFECTS (owner, 2026-11-18: "añade también efectos de sonido")
All "story" videos (long-form and animated Shorts) get automatic SFX from src/story/Sfx.tsx,
derived from what happens on screen (no manual timing needed): whoosh on cuts, hit on
titles, count+ding on stats, pop/blip when actors/tags/bubbles appear, boing on scared
reactions, swoosh on arrows and moving emoji, riser+boom on star collapse / black-hole
merger, boom on flash, rumble on camera shake, hum near big black holes, wind in warp /
speed lines, tick-tock for clocks, sparkle for ✨ and light-bending.
Sounds are synthesised by `scripts/make_sfx.py` (public/sfx, committed; regenerate with
/opt/cbx/venv/bin/python scripts/make_sfx.py). Extra hand-placed effects per scene:
`"sfx": [{"at": 2.5, "name": "boom", "vol": 0.4}]`; silence a scene with `"noSfx": true`.
Add new sounds to make_sfx.py when a topic needs them (e.g. water, fire, crowd).
QA: whisper on the final mix must still give the full narration.

## vidIQ: change/cancel scheduled posts
Scheduled posts can now be changed or cancelled with vidiq_social_post_draft_update + replaceScheduled true (free). Prefer this over vidiq_update_video (5 credits) when the post is still scheduled in vidIQ.

## YOUTUBE QUOTA (2026-11-21)
vidIQ free plan: max 3 YouTube uploads per Pacific day (reset 08:00Z winter / 07:00Z summer = 09:00 Madrid). Uploads before the reset count for the previous day.
Daily YouTube plan (all uploads after the reset): 10:00 = yesterday's 18:00 teaser (draft kept from the day before, only its YouTube publicationId left unpublished), 12:00 = Short b, 16:00 = L1. TikTok keeps a 10:00, b 12:00, c 18:00. Short a is TikTok-only. A paid vidIQ plan removes the limit.

## VIRAL V2 (2026-11-22) — mandatory for every Short

Data (Windsor, last 30 days): ~29,000 of our YouTube views come from the Shorts
feed, but every Short stalls at ~1,000 views. Only ~50 % of views are "engaged"
(half the people swipe in the first seconds), shares are ~0, and on TikTok the
average watch is 4–9 s on 35–55 s videos (1–4 % watch to the end). Frame 0 was
black (scene fade-in) and the first 3 s were calm context ("En África hay un lago
con fama de…"). YouTube stops pushing a Short when the swipe rate is high, so the
first second decides everything.

Rules:
1. **Frame 0 = the payoff.** Scene 0 has `"hook"`: the most shocking claim in 4–7
   words, with one *highlighted* word (e.g. "Este lago convierte animales en
   *PIEDRA*"). It is fully visible on frame 0 (HookOverlay, with hit + boom SFX).
   Vertical scenes now use hard cuts (no black dips).
2. **The first sentence SAYS the hook**, in ≤ 2 s, talking to "tú". Banned openers:
   context/setup ("En África hay…", "Debajo de este parque…", "¿Sabías que…?").
   Scene 0 must also show the payoff image BIG (not a tiny emoji).
3. **Short and fast:** 22–35 s total, 5–6 scenes, each ≤ 4 s of new visual
   information. Episode keys `"tempo": 1.1` (narration sped up 10 %) and
   `"scenePad": 0.25` (less dead air).
4. **Escalate:** every scene must top the previous one (bigger number, closer to
   "tú", a twist). Put a twist/reveal at ~60 % of the video.
5. **Ending that loops or asks:** either the last sentence runs straight into the
   first one (replays count as views), or it ends with a yes/no or A/B question
   that is easy to answer in a comment ("¿Te bañarías? Sí o no"). No long outro;
   teasers keep "Vídeo completo en el canal" short (≤ 1.5 s).
6. **Shareable angle:** prefer topics people send to a friend: about "tú"/your body,
   Spain/Latin America comparisons, myths everyone believes, "would you…?".
7. **Titles and captions start with the hook words.**
8. **Measure:** in the daily data step, rank Shorts by engaged_views / views
   (Windsor youtube, our "stayed to watch" proxy; target ≥ 0.60) and by TikTok
   video_average_time_watched (target ≥ 8 s) and full-watch rate. Log which hook
   styles win and do more of them.

## VIRAL V3 (2026-11-22) — new style for ALL Shorts (owner: "quiero muchísima más viralidad")

Research (vidIQ outliers ES Shorts + TikTok outliers, 2026-11-22): the Spanish faceless
Shorts that reach 1–8 M views from tiny channels (4–30 K subs) share:
- **Look:** 3D / Pixar-style AI images or 3D characters (a recurring mascot), NOT flat
  2D stick figures. Full-screen image, a new image every ~2 s, zooms, shakes.
- **Formats:** (1) absurd "¿Qué pasaría si…?" with a visible transformation (Tierra de
  diamantes, beber el océano); (2) time-progression stories with a big counter on top
  ("SEMANA 1… SEMANA 2…", "DÍA 1", "24:00:00", "primeras 72 horas"); (3) chorra / silly
  premises ("vendo tacos a los vikingos"); (4) survival scenarios (apagón mundial, sin
  abejas 24 h); (5) "mándaselo a tu amigo que…" share bait; (6) "dato aterrador"/mystery.
- **Length:** 18–40 s for the silly ones; survival/what-if up to 60–100 s if each beat escalates.
- **Voice:** fast, energetic, comedic narrator; word-by-word big captions (2 words).
- **Loop:** last line flows back into the first.

How we make it (free, local):
- Scene `"type": "ai"` with `"shots": [{"prompt", "move", "label", "shake", "seed"}]`
  (2 shots per scene → a cut every ~2 s). The build generates each image with
  SDXL-Turbo on CPU (scripts/gen_images.py, venv /opt/sd, ~14 s per image, cached by
  prompt+seed), adds a whoosh on every cut, hit on "punch", pop on labels.
- Captions use the REAL word timings (scripts/word_times.py, faster-whisper).
- Episode keys: `"tempo": 1.15`, `"scenePad": 0.15`, scene 0 has `"hook"`.
- **Mascot "Pepe"** (prompt: "a chubby bald cartoon man with round black glasses, blue
  tank top and dark shorts"): the recurring protagonist of the silly/what-if Shorts
  (the TikTok is @pepe.monedass). Same description every time for consistency.
- Prompts in English, describe one clear action; never ask for text in the image.
- Mix: a = chorra/absurd story with Pepe and stage counter; b = "¿qué pasaría si…?" /
  survival with real science; c = teaser of the long video in the same AI-3D style.
- Facts stay real: slip 1–2 true facts into the silly stories (credibility + shares).
- Setup if the container is new: `python3 -m venv /opt/sd`, add a .pth pointing to
  /opt/cbx/venv/lib/python3.13/site-packages (reuses its torch), then
  `/opt/sd/bin/pip install -U diffusers transformers accelerate`; downloads need
  `HF_HUB_DISABLE_XET=1` (the xet CDN is blocked). Model cache ~7 GB: keep disk free.

### V3 image quality (2026-11-23, owner: figures "súper poco realistas… tres brazos")
Cause: SDXL-Turbo was trained at 512 px; at 576x1024/1024x576 with 2 steps it duplicated
limbs, heads and whole characters, and fused Pepe with animals. Fixed in the build:
- Generate at 512x896 (vertical) / 896x512 (landscape), 4 steps, short style string
  (CLIP reads only 77 tokens). Then upscale. Same ~14 s per image.
- **Prompt rules:** start with the Pepe description, then "full body," and ONE action.
  Keep it under ~40 words. NEVER describe Pepe's size with an animal ("the size of an ant",
  "ant-sized") — the model turns him into a man-ant hybrid; show scale with giant objects
  around him (giant grass, a sugar cube as big as him). At most 2 subjects per image; an
  animal is described on its own ("a huge black ant on the left").
- **Mandatory review before every build:** `python3 scripts/build_episode.py ep.json --images`
  generates only the images and the numbered sheet `build/<id>-ai_sheet.jpg` (label s.k =
  scene s, shot k). Look at it; for every image with extra/missing limbs, two heads, merged
  characters, hybrids or nonsense, change that shot's "seed" (or simplify its prompt) and
  re-run until clean. Only then run the full build (images are cached).

### V3 motion (2026-11-22)
- Every AI still becomes a 2.5D clip (scripts/parallax.py: Depth-Anything-V2-Small depth +
  OpenCV warp, ~5 s per clip, automatic in the build; `"noParallax": true` on a scene disables it).
- Real AI video was tested: AnimateDiff-Lightning on this CPU works (~100 s per 2 s clip) but
  the quality is far below the SDXL stills (low res, the mascot changes): not used. vidIQ video
  generation costs ~160 credits per 8 s clip: not viable on the free plan. Real animated
  clips (Kling/Wan/Veo-type) need a paid plan or API key: only if the owner decides to pay.

## LOW-POLY 3D (2026-11-23) — DEFAULT style for Shorts (owner: "me gusta… mucho mejor")
Owner sent 2 references (TikTok couple-humour "Tu Novia Dice…" and the AVE-train curiosity
video): real low-poly 3D, simple characters that MOVE (blink, look, talk, walk, wave), moving
objects, moving camera, animated infographics. Owner: "no me importa tanto el realismo… sí que
se muevan". Built procedurally with @remotion/three: free, fast (~3 min render for 25 s) and
never anatomically wrong. Copy the FORMAT, never a specific video or its characters.

Scene `"type": "lp"` (src/lowpoly/LpScene.tsx), inside a normal `format: "story"`,
`vertical: true` episode (voice, real-timed captions, hook, tempo, SFX all work as usual).
All times are SECONDS from the scene start; positions `[x, z]` on the floor (metres; a person
is ~2.4 tall; camera default looks at the origin).
```
"lp": {
  "set": "bed|room|office|kitchen|street|tracks|field|desert|beach|space|night",
  "cam": {"from":[x,y,z], "to":[x,y,z], "look":[x,y,z], "fov":45, "shake":[t0,t1,amp]},
  "cast": [{"who":"pepe|novia|man|woman|kid|boss|granny", "pos":[x,z], "to":[x,z], "move":[t0,t1],
            "talk":true | [[t0,t1]], "wave":[t0,t1], "look":[x,y], "brows":-1..1,
            "scared":t, "jump":t, "lie":"left|right" (set bed only), "rot":rad, "scale":1, "color":"#hex"}],
  "objects": [{"kind":"train|car|box|coin|ball|rock|meteor|pizza|burger|cake|phone|money|bottle|tv|bag|tree|house|cube",
               "from":[x,y,z], "to":[x,y,z], "move":[t0,t1], "scale":1, "grow":[s0,t0,t1], "spin":rad/s, "appear":t, "color":"#hex"}],
  "overlays": [{"kind":"badge","text":"425 TONELADAS","at":1.2,"y":330},
               {"kind":"gauge","from":0,"to":300,"unit":"km/h","at":0.3,"end":3},
               {"kind":"stamp","text":"MIENTES","at":2}, {"kind":"counter","text":"DÍA 3","at":0},
               {"kind":"choice","a":"SÍ","b":"NO","at":1,"pick":"b","pickAt":2.5},
               {"kind":"label","text":"1,74 m EXACTOS","at":1}]
}
```
- `talk: true` moves the mouth only while the narration is speaking (word timings).
- Framing tips: a standing person fills the frame from ~5 m with `look` y≈2.0 (character sits
  lower, leaving room for top badges). Badges default to y=360 px from the top; captions sit
  mid-screen. Bed scenes: two heads on the pillows, default camera is fine.
- Mix of sets and a cut every 2–4 s (one scene per sentence). Always check stills of each
  scene before the full render (npx remotion still … --gl=swangle) and the final frame sheet.
- Example: episodes/2026-11-24-a.json (pregunta trampa del gusano). Pilot: LowPolyPilot composition.
- Formats that fit: couple/family humour dialogues (Pepe + novia), "dato importantísimo" with a
  moving object (train, meteor, car) and a gauge/weight badge, "¿qué pasaría si…?" with
  scenarios, time counters ("DÍA 1", "NOCHE 3"). Keep 1–2 real facts.
- **BANNED (owner 2026-11-24): "no quiero ver más vídeos de mierda 3D como ese".** No more
  AI-image scenes ("type": "ai", SDXL images, AI thumbnails) in ANY video: Shorts, teasers or
  long-form. Only low-poly "lp" scenes and the cartoon style. The VIRAL V3 sections below are
  kept for history only.

## LOOK "MUNDO" (owner reference 2026-12-10: "quiero que los vídeos sean como este")
Episode field `"look": "mundo"` on a vertical `story` with `lp` scenes:
- one coherent 3D world (`set: "coast"` = headland, stone plaza, sea, lighthouse) at golden hour with real shadows;
- captions at the TOP: the whole sentence chunk, grey -> white as spoken; scene `keys` = words painted in colour;
- `shots: [{at, from, to?, look?, fov?}]` = hard cuts inside one line (aim for a cut every ~1.5 s, mix wide shots where Pepe is small with medium shots; for a 1080x1920 frame keep the camera >= ~5.5 m from Pepe for a waist-up shot);
- overlays `tag` (tilted pill with coloured border) and `num` (big counting number + unit);
- props `table`, `chair`, `sign`, `lighthouse`, `balance` (tilt [from,to,at,end]), `tape` (len, unroll);
- script: open with a stacked absurd situation ("¿Sabías que si un sábado por la tarde, en …"), real conservative fact, last line "Sígueme para más datos.", ~20–25 s.

## 2026-12-18 — owner feedback
- "El de pausar el vídeo para ver si salvas el móvil es el que más triunfa" (RETO móvil 12-15: 403 views, 5 comments, vs ~220 views / 0 comments for the rest). → Make Short c a RETO EVERY DAY (vary object, height and game type; always end with a comment CTA).
- "Mejórame un poco las figuras 3D": Person (src/lowpoly/LowPoly.tsx) now has a smooth round head, ears, nose, blush, eye whites with pupils and highlights, neck, collar, rounded tapered torso with belt, sleeves + forearms + hands, round legs and red sneakers. The phone prop has a lit screen with app icons. Props otherwise unchanged (still faceted).

### 2026-12-18 — realistic Pepe (owner: "cuanto más realista mejor")
- Pepe is now a realistic MakeHuman-based 3D human: `public/models/pepe.glb`, built by `scripts/build_pepe3d.py`
  (Blender-as-module `bpy` + CC0 MakeHuman data: mpfb2 repo `src/mpfb/data` + system assets zip from files.makehumancommunity.org).
  Rebuild: `python scripts/build_pepe3d.py <mpfb2>/src/mpfb/data <mhassets>/sys public/models/pepe.glb`.
- `src/lowpoly/RealPerson.tsx` loads it (useLoader → Suspense), poses bones each frame (arms down, walk, wave/armUp, head yaw, eye look)
  and drives morphs (blink, mouthOpen, browsUp/Down, smile). `Actor` uses it for `who: "pepe"` unless `lie` (bed scenes keep the low-poly Person).
- QA stills: composition `PepeTest` (`--props='{"cam":"face"}'` or `"body"`, plus wave/walk/mouth/blink).
- Gotcha: GLTFLoader sets depthWrite=false on BLEND materials → eyebrows/eyelashes vanished behind the skin; RealPerson forces depthWrite=true + alphaTest.

### 2026-12-18 — backgrounds must keep changing (owner: "vete cambiando de fondos, que parece siempre el mismo")
- New sets in `src/lowpoly/Sets.tsx`: park, city, snow, forest, mountain, rooftop (night skyline), supermarket, classroom, gym, living, cafe
  (plus the old coast, kitchen, beach, desert, street, field, tracks, bed, room, office, space, night).
- New per-scene field `time`: day | golden | dusk | night | overcast | morning → sky gradient + lights + fog (mundo look).
  Defaults per set in `DEFAULT_TIME` (coast golden, park day, city overcast, forest morning, rooftop night…). park/city light up lamps & windows at dusk/night.
- RULES: pick the set that fits the topic (food → kitchen/cafe/supermarket, body → gym/living, school facts → classroom, cold → snow…).
  Never the same main set+time as either of the two previous shorts — `build_episode.py` refuses it (`allowSameSet: true` to override).
  Inside one short, change set at least once when the story moves (e.g. living → street → park), and vary `time`.

### 2026-12-18 — Pepe dances at the end (owner: "que baile el muñequillo ... cuando estés diciendo el plot final")
- Automatic in every "mundo" Short: Pepe dances through the last two scenes (punchline + "Sígueme…"), see `withEndDance` in Story.tsx.
  Style rotates per episode id: 0 raise-the-roof, 1 twist, 2 disco point, 3 robot (`applyDance` in RealPerson.tsx, 120 bpm).
- Episode `"danceEnd": false` turns it off, a number forces the style. Per cast member: `"dance": [start, end]`, `"danceStyle": n`
  (use it e.g. for a celebration mid-video). QA stills: PepeTest `--props='{"cam":"body","dance":2,"danceT":0.4}'`.

### 2026-12-20 — voice through vidIQ while ElevenLabs is out (owner: "busca otro sitio gratis para crear voz")
- vidIQ `vidiq_voiceover_generate` uses ElevenLabs voices and charges vidIQ credits (claim `vidiq_daily_credits_claim` daily, +20).
  Batch ALL lines of the day's Shorts in ONE call with `scriptLines` (17 lines / 841 chars = 14 credits). Always `quoteOnly` first.
- Voice: **Antonio** `9iaRiYAiGlZImkI1Ruyh` (young Spanish/Castilian male). Juanjo's id is NOT accepted: vidIQ silently falls back to
  "Brian" (English) even though the quote looks fine — never pass an id that `vidiq_voiceover_list_voices` (language "es") doesn't list.
- Import: save the tool's `result` JSON, then `python3 scripts/vidiq_voice_import.py result.json <id> [<id>...]`
  (lines in scene order; needs assets.vidiq.com, allowed in the environment 12-20). It writes s<i>.wav and sets `"voice": "vidiq"`,
  then build as usual. Also new: `"voice": "none"` = text + music only (reading time per scene, or "secs").
