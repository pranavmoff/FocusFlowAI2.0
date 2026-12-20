export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load — FocusFlow AI</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark light" />
    <style>
      :root { color-scheme: dark; --bg: #100D18; --surface: #1C1727; --border: #342C40; --fg: #F4EFFB; --muted: #B9AEC9; --primary: #9B83B9; --primary-fg: #100D18; }
      @media (prefers-color-scheme: light) {
        :root { color-scheme: light; --bg: #F4F0F7; --surface: #FFFFFF; --border: #DDD3E5; --fg: #30263B; --muted: #756A80; --primary: #79618E; --primary-fg: #FAF8FC; }
      }
      body { font: 15px/1.55 Inter, system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--fg); display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2.25rem; background: var(--surface); border: 1px solid var(--border); border-radius: 1rem; }
      h1 { font-size: 1.25rem; font-weight: 600; margin: 0 0 0.5rem; letter-spacing: -0.02em; }
      p { color: var(--muted); margin: 0 0 1.5rem; font-size: 0.9rem; }
      .actions { display: flex; gap: 0.625rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.55rem 1.1rem; border-radius: 0.5rem; font: inherit; font-size: 0.875rem; font-weight: 500; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: var(--primary); color: var(--primary-fg); }
      .secondary { background: transparent; color: var(--fg); border-color: var(--border); }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>An unexpected error occurred on our side. Try refreshing or return home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
