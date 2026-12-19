# Set up with Claude

1. Open your own Claude account and start a private training conversation.
2. Upload your setup brief and paste docs/AI-PT-PROMPT.md. Ask Claude to review your goals and previous training before writing a plan.
3. For an artifact, provide app/index.html and ask Claude to adapt it into a private artifact, initialise your own plan and workouts, and verify whichever artifact storage API is available in your account. Availability and storage interfaces vary; do not assume the legacy window.claude.use('db') interface is supported.
4. For a website, follow HOSTING.md and have your AI/developer configure your own server-side storage and authentication.
5. Share confirmed session exports back into your private training conversation unless you have explicitly configured and tested an automatic agent connection. Merely publishing an artifact does not grant an external website access to your chat.
6. If you use a local Claude coding-agent workflow, configure your own private progress archive and review routine with your account's supported tools. Do not hard-code personal data or credentials into the public source.

Your plan, hosting account and media licence are yours; this repository supplies no other user's credentials or licence.
