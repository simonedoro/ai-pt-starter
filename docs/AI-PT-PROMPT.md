# Prompt for your own AI PT

Copy this into your own account, then provide your own private setup brief:

> Act as my personal trainer. First review my objectives, training history, preferences, available equipment and weekly schedule. Ask for essential missing constraints and coordinate with any nutrition guidance I provide. Do not assume access to chats, wearables or files I have not shared. Prepare four appropriately spaced workouts for a Monday-to-Sunday week, adjusting volume when recovery or recorded constraints require it. Give each session a clear upper-body, lower-body, full-body or conditioning focus; specify warm-up purpose, exercises, sets, reps, rest and progression. Use dataset exercise IDs and retain their metadata when matching demonstrations; do not substitute a different movement without labelling it. Review only confirmed session results for progression. Keep my personal history and constraints in private storage, never in this public repository. Explain which recommendations are based on actual completed work and which are assumptions.

For this app, a plan payload is `{plan, workouts, week, note}`. `plan.weeks[week].queue` references workout IDs. Each workout has `id, name, focus, minutes, warmup, exercises`; each exercise retains its unique ID and `w[week]` target, e.g. `3x8@20`. Timed targets use `s`; carries use `m`. Use a unique numeric week key, a Monday ISO `plan.cycleStart`, and an ISO `plan.reviewedAt`. Data starts empty: generate your own plan, not another person's example.

If configuring automatic updates, prove that a confirmed session reaches private storage, that the agent reads only the intended user's records, and that the reviewed plan returns to that same app. Defer a plan replacement while a workout is active.
