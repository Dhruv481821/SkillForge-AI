// Simple in-memory rate limits (they reset when the server restarts)
const hits = new Map();

function limit(name, max, minutes, key = req => req.ip) {
  const windowMs = minutes * 60 * 1000;

  return (req, res, next) => {
    const now = Date.now();
    const id = `${name} ${key(req)}`;

    if (hits.size > 10000) {
      for (const [k, entry] of hits) if (entry.resetAt <= now) hits.delete(k);
    }

    let entry = hits.get(id);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(id, entry);
    }

    if (++entry.count > max) {
      res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ message: "Too many requests. Please try again later" });
    }

    next();
  };
}

module.exports = limit;
