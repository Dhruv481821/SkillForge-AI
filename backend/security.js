// Safety headers for every API reply
function securityHeaders(req, res, next) {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    // The API only returns data, so nothing in a reply may load or run
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "Cache-Control": "no-store"
  });

  if (req.secure) res.set("Strict-Transport-Security", "max-age=31536000");

  next();
}

module.exports = securityHeaders;
