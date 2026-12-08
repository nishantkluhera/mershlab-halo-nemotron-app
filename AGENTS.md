<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Research dashboard architecture
- Keep submitted telemetry and illustrative scenarios in `src/lib/research-data.ts`, independent of rendering, so comparisons share exact values and can be tested.
- Render `/` as a single scholarly article (`src/components/article/`): 720px prose column, 240px margin sidenotes, 960px figures and booktabs tables; `/details` stays the companion technical ledger. Why: the user wants Distill/Transformer-Circuits form, not a dashboard.
- Draw article figures as hand-built SVG with computed geometry (arrow markers end at node edges; CIs are Wilson intervals from reported counts). Why: exact alignment and honest intervals without a chart library.
- Treat the trajectory viewer as an illustrative local replay, never as a live White Circle API verdict; no external service is called by this dashboard.
