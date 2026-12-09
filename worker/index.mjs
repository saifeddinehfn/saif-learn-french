// Keep the existing Durable Object namespace intact during the application upgrade.
export class CoachLimits {
  fetch() { return new Response(null, { status: 404 }); }
}
export default {
  fetch(request, env) {
    if (new URL(request.url).pathname.startsWith('/api/')) return new Response(null, { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
