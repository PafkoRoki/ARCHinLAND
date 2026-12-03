// www.archinland.pl -> archinland.pl (301), żeby Google widział jeden adres każdej strony.
// Reszta zapytań przechodzi bez zmian.
export async function onRequest(context) {
  const url = new URL(context.request.url)
  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice(4)
    return Response.redirect(url.toString(), 301)
  }
  return context.next()
}
