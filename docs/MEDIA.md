# Use the complete exercise GIF catalogue

The 1,324 metadata entries are available immediately for search. Animations are disabled until licensed for your own deployment. Gym visual owns the media; see licenses/media-NOTICE.md and [the upstream notice](https://github.com/hasaneyldrm/exercises-dataset/blob/main/NOTICE.md). Attribution is required and the published media is 180×180. No purchase is made by this repository.

After obtaining permission/licence covering your intended use:

1. Run `node tools/import-licensed-media.mjs --i-have-a-media-license`. It downloads the full catalogue to the ignored app/media folder and rewrites the local metadata paths. It makes no API purchases.
2. Change app/config.js to `window.PT_MEDIA_ENABLED = true`.
3. Test animation loading, play/pause, attribution and reduced-motion behaviour. Include the licensed files in your private deployment assets.
4. Do not commit or redistribute these media files publicly unless your licence expressly permits that redistribution.

Friends using an already licensed hosted app can view its available demonstrations there. A separate deployment is a separate licensing question; an app access code, public source code or existing AI subscription is not a media licence.
