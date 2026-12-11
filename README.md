# Corsec Hub (demo)

A simple, static demo that puts PT Vale Indonesia's Board letters, invitations and sponsorship requests in one place.

- `index.html`: demo sign-in (pick a role; any password works)
- `app.html`: Inbox, Log new item, Item detail, Board calendar, Reports
- `app.html#/respond/<ITEM-ID>/<DIRECTOR>`: the director's phone view (works without sign-in, like a link sent by email or WhatsApp)

## Important limits of this demo

- **No real security.** The sign-in only remembers your name and role in the browser tab. Anyone with the link can open the site.
- **Data stays in each browser** (localStorage). People do not see each other's entries, and attachments are not uploaded (only the file name is kept).
- Do not enter real or confidential letters. For production use, a backend with real login (e.g. company SSO) and a shared database is needed.

## Publish on GitHub Pages

1. Create a new repository on GitHub and upload the contents of this folder (`index.html`, `app.html`, `assets/`, `README.md`).
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

Reports → "Reset demo data" restores the sample items.
