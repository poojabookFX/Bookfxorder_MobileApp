// The Indo-Nepal money transfer page was removed for good, so tell browsers and search engines
// it is gone (410) instead of merely not found (404).
const PAGE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Service no longer available</title>
  </head>
  <body style="font-family: sans-serif; text-align: center; padding: 48px 16px">
    <h1>410 - Gone</h1>
    <p>Indo-Nepal money transfer is no longer available.</p>
    <p><a href="/home">Go to BookFXOrder home</a></p>
  </body>
</html>`;

export function GET() {
  return new Response(PAGE, { status: 410, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
