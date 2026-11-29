# Blotato content skills

Claude Code skills for writing and posting social content, from Blotato's ContentSkills. Any Claude Code session
opened in this repo, including cloud sessions, picks them up automatically.

| Skill | Say something like |
| --- | --- |
| `content-coach` | "help me post something" (start here; it runs the others) |
| `brand-brief` | "set up my brand" (one time; saves `brand-brief.md` at the repo root) |
| `post-writer` | "write an Instagram caption about this week's miniature" |
| `post-grader` | "grade this caption" |
| `viral-hooks` | "give me 3 hooks for a cat dance video" |
| `repurpose` | "turn this YouTube transcript into a week of posts" |
| `post-scheduler` | "schedule this to TikTok tomorrow at 6pm" (publishes through the Blotato connector) |

Posting needs the Blotato connector, which this account already has. Nothing is ever posted without your yes, and
Claude Code also asks permission each time `blotato_create_post` is about to run.

In a cloud session, commit `brand-brief.md` once it's written. The container is wiped afterwards, so an uncommitted
brief is lost.

## Source and changes

- Copied from https://github.com/blotato/contentskills at commit `6b43068527685787d5112a15a15eff50df52c744`
  (2026-11-28). The older `Blotato-Inc/blotato-skills` repo says it has moved there; the 7 skills are identical in both.
- Licence: AGPL-3.0-only, see `LICENSE-contentskills.txt`.
- Changed on 2026-11-29, `post-scheduler` only: Blotato tool names now match the `Blotato` connector (upstream had a
  lowercase `blotato`, which doesn't match). TikTok, YouTube and Instagram fields now match the live
  `blotato_create_post` schema. A step was added for uploading local media. `blotato_create_post` was taken out of
  `allowed-tools`, so posting always asks permission first.
- Not included: the video pipeline (`make-video`, `quality-check`, `setup`), which runs on your own computer (below),
  and `generate` (paid AI clips through kie.ai).

## Video editor (on your own computer)

The full ContentSkills has a local video editor, a storyboard and review dashboard, and the same writing skills. It
needs Node 22+, FFmpeg and uv, and downloads about 1.5 to 2 GB. The easiest way is to open Claude Code on your
computer and say `setup https://github.com/blotato/contentskills`. To do it by hand:

```bash
git clone https://github.com/blotato/contentskills ~/contentskills
cd ~/contentskills
npm run setup
npm run link
```

`npm run link` prints the dashboard address. After that, open Claude Code in `~/contentskills` whenever you want to
make or edit a video. Its copy of `post-scheduler` still uses the lowercase tool names, so if posting from there
fails, copy this repo's `post-scheduler/SKILL.md` over `~/contentskills/skills/post-scheduler/SKILL.md`.
