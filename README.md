# AI PT Starter

A phone-first workout tracker you can set up with your own ChatGPT or Claude account. Define your objectives, previous training, equipment, schedule and preferences, then use your AI personal trainer to prescribe the week.

This is a fresh starter repository. It contains no original user's training logs, personal plan, profile, access code, account credentials, hosting identifiers or private Git history. Your completed workouts belong in your private storage, not in a fork or commit.

## Start here

1. Download or clone this repository.
2. From its directory, run `python -m http.server 8000 --directory app`. Open http://localhost:8000.
3. Complete first-use setup and download your private AI PT brief.
4. Follow [ChatGPT setup](docs/CHATGPT.md) or [Claude setup](docs/CLAUDE.md). Both use your own account.
5. Choose a private artifact or [your own website](docs/HOSTING.md).

The app shows a Monday-to-Sunday calendar, session focus, editable weights/reps, workout timer and confirmed-session receipts. A new installation starts without a prescribed plan. It will not silently use someone else's programme.

## What an existing subscription does

You can use the setup brief and exported confirmed progress in your own ChatGPT or Claude conversation. This app does **not** automatically create an agent in that account or gain access to your chats. Automatic planning needs an explicitly configured connection, such as your own local agent review and private storage bridge. Manual conversation replies alone do not update a hosted app. See [the AI PT prompt](docs/AI-PT-PROMPT.md).

## Exercise catalogue and GIFs

Includes metadata for 1,324 exercises from [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset). Metadata is MIT-licensed; its notice is preserved in licenses/.

**GIFs and thumbnails are not included or enabled by default.** They belong to Gym visual. The dataset's MIT licence does not grant media reuse rights. Obtain a licence covering your own deployment before enabling the entire catalogue. See [media setup](docs/MEDIA.md). This starter does not grant a media licence or redistribute another person's licensed files.

## Storage and privacy

Local preview saves in your browser. Optional private cloud storage uses a shared app gate plus a separate random personal device-link key; the gate alone cannot access another person's progress. Back up both your data and your device-link key. The optional owner/AI PT pairing is separate again. Do not publish a pairing QR or commit user data. See [hosting](docs/HOSTING.md).

On completion, review and confirm the session, then check the receipt: device save and cloud confirmation are separate. Immediate next-step summaries are provisional; an AI PT review is a separate action.

## Verify

With Node.js 24 or later: `node test-worker.mjs` and `node test-sync.mjs`. These check authentication, private namespaces, SQL, pairing and stale-write protection. Test your own deployed login, storage and iPhone installation before relying on it.

## Licence

App code: MIT. Dataset metadata: MIT with its upstream notice. Images/GIFs: excluded; separate Gym visual terms apply.
