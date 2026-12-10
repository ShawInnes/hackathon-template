// Start only the template's local mock issuer; configured external issuers stay external.
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { setTimeout } from "node:timers/promises"

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file)
}

const issuer = process.env.AUTH_OIDC_ISSUER
if (!issuer) {
  console.error("AUTH_OIDC_ISSUER is required. Copy .env.example to .env to use local OIDC.")
  process.exit(1)
}

const discoveryURL = `${issuer.replace(/\/$/, "")}/.well-known/openid-configuration`
async function ready() {
  try {
    const response = await fetch(discoveryURL, { signal: AbortSignal.timeout(1500) })
    if (!response.ok) return false
    const discovery = await response.json()
    return discovery.issuer === issuer.replace(/\/$/, "") && Boolean(discovery.jwks_uri)
  } catch {
    return false
  }
}

if (await ready()) {
  console.log("✓ OIDC discovery is reachable.")
} else {
  const url = new URL(issuer)
  const localIssuer =
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(url.hostname) &&
    url.port === (process.env.MOCK_OAUTH2_PORT || "8080") &&
    url.pathname.replace(/\/$/, "") === "/default"
  if (!localIssuer) {
    console.error("OIDC discovery is unavailable. Check AUTH_OIDC_ISSUER and network access.")
    process.exit(1)
  }
  const result = spawnSync("docker", ["compose", "up", "-d", "mock-oauth2-server"], {
    stdio: "inherit",
  })
  if (result.error || result.status !== 0) {
    console.error("Cannot start local OIDC. Start Docker, then run docker compose up -d.")
    process.exit(1)
  }
  let available = false
  for (let attempt = 0; attempt < 30; attempt++) {
    if (await ready()) {
      available = true
      break
    }
    await setTimeout(1000)
  }
  if (!available) {
    console.error("Local OIDC did not become ready. Check docker compose logs mock-oauth2-server.")
    process.exit(1)
  }
  console.log("✓ Local OIDC is ready.")
}
