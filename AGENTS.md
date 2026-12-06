<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Cali Quiz scoring and answer validation stay in authenticated server functions, while the browser receives questions without answer keys, to prevent client-side XP manipulation.
- Language context exposes `lang` (en|ru, used site-wide) and `fullLang` (en|ru|uz); only features with full Uzbek copy read `fullLang`, so Uzbek falls back to English elsewhere without breaking existing en/ru lookups.
- 30-Day Challenge progress lives in the database for signed-in users and in browser storage for guests; the PDF purchase button stays disabled until a real payment provider is wired at the `PAYMENTS_ENABLED` integration point.
- Athlete XP, skill steps and daily challenges are granted only by security-definer SQL functions with unique keys, and client-side lists in src/lib/athlete.ts must mirror their ids and XP values, so rewards cannot be forged or farmed.
- Athlete Dashboard stays at /dashboard under the authenticated layout; its server function checks current_effective_plan before any dashboard reads, uses the caller's RLS client, paginates history, and returns no data for locked plans. This keeps premium access authoritative and avoids truncated statistics.
- Dashboard volume and records use completed workouts only; legacy hold values remain explicitly unverified units and are excluded from repetition volume, because the original workout log has no duration field.
- Presentation primitives live as standalone typed UI modules and remain opt-in; compatibility color/gradient tokens stay in global CSS so theme evolution does not require page/API refactors.
- The root shell owns LanguageProvider with its stable SSR default; this gives document language and root error/404 presentation the same language context without reading browser storage during rendering.
