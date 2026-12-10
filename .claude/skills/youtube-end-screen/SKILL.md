---
name: youtube-end-screen
description: Use when building, publishing or fixing a CatSup Minis long-form YouTube video, or when the user asks about end screens, cards, or a Short's "Related video". Bakes the end-screen background into the edit, picks an approved link target, and writes the Claude in Chrome prompt the user pastes into YouTube Studio.
---

# YouTube end screens for CatSup Minis

Every long-form YouTube video gets two clickable elements at the end: a Subscribe button (links to the channel) and one specific video. Every Short gets a "Related video" pointing to a long-form video instead.

## What can and can't be automated (checked 2026-12-08)

- **Studio only.** End screens, cards and a Short's Related video can only be set in YouTube Studio. The YouTube Data API has no end-screen method, and Blotato can't set them. The user does it with Claude in Chrome on their own computer. A cloud session can't drive that browser, so the job here is to hand the user a ready-to-paste prompt.
- **End-screen rules** ([YouTube Help](https://support.google.com/youtube/answer/6388789)):
  - The video must be at least 25 s long.
  - Elements show in the last 5-20 s.
  - A 16:9 video can have up to 4 elements.
  - End screens never show on videos set as Made for Kids. Keep the audience setting at "No, it's not made for kids".
- **Shorts can't have end screens.** Shorts are vertical or square videos of 3 minutes or less.
  - Set the Short's **Related video** instead (Studio → Details, right sidebar). It must be a video from this channel ([YouTube Help](https://support.google.com/youtube/answer/14075157)).
  - A vertical video longer than 3 minutes is long-form, so it can have an end screen.
- **"Import from video"** in the end-screen editor copies another video's layout. It isn't confirmed in YouTube Help, so every prompt gives a fallback: the template "1 video, 1 subscribe".

## Link targets

**Never link these** from an end screen, card or Related video. The decal drew abusive comments, and the user asked on 2026-12-07 not to promote them:

- `3nf948DKmaE`: "This $11.59 Temu RC Truck Is Going in the Trash (Parents, Look Closer)"
- `EGErJzuse6U`: "I Almost Trashed This $11.59 Temu RC Truck... Then I Found a Fix"

These two can still *have* their own end screen or Related video pointing somewhere else.

**Approved long-form targets.** Add each new long-form video here once it's up:

| Topic | Title | ID | Length |
|---|---|---|---|
| Miniatures | What's Under Miniatur Wunderland? Behind the Scenes + What's New Since 2018 | `rlh7223JK_k` | 4:10 |
| Mini Myths | Is ANYTHING Real at Miniatur Wunderland? 6 Myths Busted! | `7wQIdZjBRtk` | long-form |
| RC, toys, drones | Is This $10 Temu Drift Car Any Good? Unboxing + First Drive | `OIUMmhtNrns` | 3:36 |

**How to pick the target:**

1. Always use "Choose specific video". Never use "Best for viewer": on 2026-12-07 it put a banned truck video on the drift car end screen.
2. Use the newest approved long-form video in the same topic. If that is the video being edited, use the other topic's video.
   - Mini Myths Shorts (titles like "Is that a real...?" or "Mini Myths #") link to 6 Myths Busted, the long-form compilation of #1-6. The user's production rules ask for this.
   - The Wunderland behind-the-scenes video and 6 Myths Busted link to each other.
   - Other miniature videos link to the Wunderland behind-the-scenes video.
3. Link long-form to long-form. Only long-form watch hours count toward the YouTube Partner Program. A Short as the target sends viewers out of long-form.
4. With no topic match, use the miniatures video. That's the strongest category: as of 2026-12-03, miniature Shorts averaged about 1,400 YouTube views each, against about 950 for toys and drones.

**Cards:** add one video card where the narration mentions another video, linking to that video if it's not banned. If there's no such moment, use no card.

## Standard layout

- **Template:** "1 video, 1 subscribe".
- **YouTube cut:** the last 9 s are a baked background from `endscreen_template_yt.png`: a dark subscribe circle on the left and a "WATCH NEXT" frame on the right.
  - Subscribe goes on the circle and the video on the frame.
  - Both elements run from (length - 9 s) to the end.
- **TikTok / Instagram cut:** a 6 s follow card from `endscreen_template_social.png`. There are no clickable elements on those platforms.
- **Template files:** both are in the Drive folder "Next - RC types (drift vs speed vs crawler)" (`1GH0CW8llwpGx2xEWT37_q0SyIuEbmUV5`).
- **Older vertical videos:** the Wunderland BTS and the Temu fix have no baked background. Place the elements where they don't cover faces or captions.

## Steps for each new long-form video

1. **Build:** append the 9 s background to the YouTube cut and the 6 s card to the social cut. Keep the whole outro under 10 s.
2. **After upload:** fill in the prompt below with the title, end time, target and card, and give it to the user. Tell them the End screen option can stay greyed out for a few minutes while YouTube processes the video.
3. **When the user confirms it's saved:**
   - Add the new video to the target table, if it's approved.
   - Note the end screen in the tracker.
   - Suggest pointing the Related video of that topic's Shorts at it.

## Prompt: one long-form video (fill the brackets)

```
I'm in YouTube Studio. Add an end screen and a card to my video "[TITLE]". Stop and show me before each final Save.

Never link to these anywhere:
- "This $11.59 Temu RC Truck Is Going in the Trash (Parents, Look Closer)"
- "I Almost Trashed This $11.59 Temu RC Truck... Then I Found a Fix"
Never use "Best for viewer".

END SCREEN
1. Content -> open "[TITLE]" -> Details -> Video elements -> End screen.
2. Click "Import from video" and pick "Is This $10 Temu Drift Car Any Good? Unboxing + First Drive". If that option isn't there, choose the template "1 video, 1 subscribe".
3. Video element: "Choose specific video" -> "[TARGET TITLE]".
4. The last 9 seconds show a dark circle on the left and a "WATCH NEXT" frame on the right. Put Subscribe on the circle and the video on the frame, resized to fit.
5. Both elements run from [END minus 9 s] to the end ([END]).
6. Show me, then Save.

CARD
1. Video elements -> Cards -> add a Video card at [CARD TIME] linking to "[CARD TARGET]".
2. Show me, then Save.

Then tell me exactly what the end screen and the card link to.
```

## Prompt: one Short

```
In YouTube Studio, open the Short "[TITLE]" -> Details. In the right sidebar, set "Related video" to "[TARGET TITLE]". Never pick either Temu RC truck video. Show me, then Save.
```

## Prompt: audit (changes nothing)

```
In YouTube Studio, go to Content. Don't change anything. Make me a table:
- Videos tab: for each video, does it have an end screen, which video does it link to, and what do its cards link to?
- Shorts tab: for each Short, what is its Related video?
Flag any link to "This $11.59 Temu RC Truck Is Going in the Trash" or "I Almost Trashed This $11.59 Temu RC Truck... Then I Found a Fix", and any long-form video with no end screen.
```
