import { NextResponse } from "next/server";

export function GET() {
  const worker = `const CACHE = "on-call-shell-v1";\nconst SHELL = ["/", "/manifest.webmanifest", "/icon.svg"];\nself.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))));\nself.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))));\nself.addEventListener("fetch", event => { if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin || event.request.url.includes("/api/")) return; event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then(cached => cached || caches.match("/")))); });`;
  return new NextResponse(worker, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-cache", "Service-Worker-Allowed": "/" } });
}
