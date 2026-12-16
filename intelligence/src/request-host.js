// Accept only local names in desktop mode. On Databricks the gateway can forward
// the public hostname while rewriting Host; its expected value is fixed by the
// platform-provided application URL, never inferred from an incoming request.
import { hostname } from 'node:os';

export function isTrustedHost(req, cfg, port) {
  const host = String(req.headers.host || '').toLowerCase();
  const local = [`127.0.0.1:${port}`, `localhost:${port}`];
  if (!cfg.appOrigin) return local.includes(host);

  const publicHost = new URL(cfg.appOrigin).host.toLowerCase();
  const forwarded = req.headers['x-forwarded-host'];
  if (forwarded !== undefined) {
    // Reject duplicate, comma-separated and unexpected forwarded host values.
    return typeof forwarded === 'string' && forwarded.toLowerCase() === publicHost && Boolean(host);
  }
  if (host === publicHost || local.includes(host)) return true;

  // Internal readiness checks can reach the bound port directly, without
  // forwarded headers. Restrict those hosts to this container's own names/IPs.
  const internal = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]', hostname().toLowerCase()]);
  // Use the connection's actual local endpoint, rather than enumerating network
  // interfaces (which can be restricted by the managed runtime).
  const addr = req.socket?.localAddress?.toLowerCase();
  if (addr) internal.add(addr.includes(':') ? `[${addr}]` : addr);
  return [...internal].some(name => host === name || host === `${name}:${port}`);
}
