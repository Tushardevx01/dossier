export default function GlobalNotFound() {
  return (
    <html lang="en" className="dark" data-global-not-found="true">
      <head>
        <title>Wrong Universe · 404 | Tushar Kanti Dey</title>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body
        style={{
          margin: 0,
          backgroundColor: "#08080c",
          color: "#eef1f7",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: 24,
            textAlign: "center",
            backgroundImage:
              "radial-gradient(ellipse at 25% 18%, rgba(236, 29, 67, 0.16), transparent 55%), radial-gradient(ellipse at 78% 80%, rgba(41, 126, 245, 0.14), transparent 55%)",
          }}
        >
          <div
            style={{
              maxWidth: 460,
              width: "100%",
              padding: "40px 28px",
              borderRadius: 20,
              border: "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: "rgba(14, 15, 22, 0.85)",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.65)",
            }}
          >
            <svg
              viewBox="0 0 64 64"
              width="48"
              height="48"
              fill="none"
              stroke="#ec1d43"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ margin: "0 auto 18px", display: "block" }}
            >
              <circle cx="32" cy="32" r="24" opacity="0.35" />
              <circle cx="32" cy="32" r="14" opacity="0.6" />
              <path d="M32 4v12M32 48v12M4 32h12M48 32h12" />
              <path d="m14 14 8 8M42 42l8 8M50 14l-8 8M22 42l-8 8" />
            </svg>

            <p
              style={{
                margin: 0,
                fontSize: 12,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#ec1d43",
                fontFamily:
                  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", monospace',
              }}
            >
              Wrong Universe · 404
            </p>
            <h1
              style={{
                margin: "12px 0 0",
                fontSize: 30,
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
              }}
            >
              Dimension Not Found
            </h1>
            <p
              style={{
                marginTop: 12,
                color: "#9aa2b6",
                lineHeight: 1.6,
                fontSize: 15,
              }}
            >
              The route you requested drifted onto another timeline. Return to
              the main dossier before the portal closes.
            </p>
            <div style={{ marginTop: 28 }}>
              <a
                href="/"
                style={{
                  display: "inline-block",
                  border: "1px solid rgba(236, 29, 67, 0.55)",
                  backgroundColor: "rgba(236, 29, 67, 0.14)",
                  borderRadius: 9999,
                  padding: "10px 22px",
                  color: "#eef1f7",
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                  textDecoration: "none",
                }}
              >
                Return Home
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
