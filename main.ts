// a basic API server

const kv = Deno.openKv();

interface CreateLinkBody {
  slug: string;
  url: string;
}

function json(body: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { ...init, headers });
}

function isValidSlug(slug: string) {
  return /^[a-zA-Z0-9-_]{1,40}$/.test(slug);
}

export function handler(req: Request): Promise<Response> | Response {
  return (async () => {

    if (req.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET,POST,OPTIONS",
          "access-control-allow-headers": "content-type"
        }
      });
    }

    if (req.method === 'POST') {
      let body: CreateLinkBody;
      try {
        body = await req.json();
      } catch {
        return json({ error: 'Invalid JSON Body' }, { status: 400, statusText: 'Invalid Request' });
      }

      const { slug, url } = body;
      if (!slug || !url) {
        return json({ error: "'slug' and 'url' are required" }, { status: 400, statusText: 'Invalid Request' });
      }
      if (!isValidSlug(slug)) {
        return json({ error: 'Invalid slug format' }, { status: 400, statusText: 'Invalid Request' });
      }

      try {
        new URL(url);
      } catch {
        return json({ error: 'Invalid url format' }, { status: 422, statusText: 'Unprocessable Content' });
      }

      const key = ['links', slug];
      const txResult = (await kv).atomic().check({ key, versionstamp: null }).set(
        key,
        url
      ).commit();
      if (!(await txResult).ok) {
        return json({ error: "Slug already exists" }, { status: 409 });
      }

      return json({ slug, url }, { status: 201 });
    }

    // short link handler
    const slug = new URL(req.url).pathname.slice(1); // removes '/'
    if (!slug) {
      return json({
        message: "Provide a slug in the path or POST to create one.",
      }, { status: 400 });
    }
    const result = (await kv).get<[string] | string>(['links', slug]);
    const target = (await result).value as string | null;
    if (!target) {
      return json({ error: "Slug not found" }, { status: 404 });
    }

    return Response.redirect(target, 301);
  })();
}

export function startServer(port = 8000) {
  return Deno.serve({ port }, handler);
}

startServer();