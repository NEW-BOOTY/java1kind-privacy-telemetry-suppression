// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// JAVA1KIND functional platform template — replace CONFIG and analyze().
const CONFIG = {
  slug: "privacy", name: "Privacy & Telemetry Suppression", tagline: "Generate an audited, stack-specific telemetry opt-out profile — privacy.env, shell wiring, egress allowlist plan, and audit checklist — saved per tenant.",
  status: "Functional client platform built from the JAVA1KIND telemetry audit/policy adopted in the development VM on 2026-10-28 (config/code-level verification). Deterministic generation from that audited policy; no simulated scanning of your machine.",
  limitations: "Network-level suppression was NOT verified (no packet capture in the audited VM). PRISMA_DISABLE_TELEMETRY is defence-in-depth, NOT VERIFIED as an official Prisma switch — CHECKPOINT_DISABLE is the documented control. Env vars bind only tools that honour them; setting them never proves all telemetry is off. Already-running processes keep their old environment until restarted. This tool generates files for you to review and apply; it does not modify your machine.",
  workflowTitle: "Generate privacy profile", inputLabel: "Stack", inputHelp: "Select your stack",
  accent: "#d4a72c", variant: 7,
};

// Audited catalog (JAVA1KIND-TELEMETRY-AUDIT/POLICY 2026-10-28). Only documented controls;
// PRISMA_DISABLE_TELEMETRY labelled not-verified-official per audit.
export const STACKS = {
  node:   { label:"Node.js", vars:[["DO_NOT_TRACK","1","General opt-out convention honoured by many CLIs (incl. Turborepo). Broad, not universal."]], allow:[], deny:[], notes:["Node itself has no audited optional-telemetry switch; DO_NOT_TRACK only binds tools that honour it."] },
  next:   { label:"Next.js", vars:[["NEXT_TELEMETRY_DISABLED","1","Next.js documented env opt-out. Audited local state before config: notifiedAt only (not disabled)."]], allow:[], deny:[["Next.js telemetry endpoint","Category B — optional telemetry, disable by default"]], notes:["Alternative per-project: npx next telemetry disable. Verify installed Next code reads NEXT_TELEMETRY_DISABLED."] },
  astro:  { label:"Astro", vars:[["ASTRO_TELEMETRY_DISABLED","1","Astro documented env opt-out. Audited config already telemetry.enabled=false; this is belt-and-braces."]], allow:[], deny:[["Astro telemetry endpoint","Category B — already disabled in audited config"]], notes:["A stored anonymousId may remain on disk (stored is not transmitted); deleting caches is a separate, explicit decision."] },
  prisma: { label:"Prisma", vars:[["CHECKPOINT_DISABLE","1","Prisma/checkpoint documented control. Live audited evidence: Prisma 5.22 contacted checkpoint.prisma.io with disable:false before config."],["PRISMA_DISABLE_TELEMETRY","1","NOT VERIFIED as an official Prisma switch for 5.22 — defence-in-depth only, harmless if ignored."]], allow:[], deny:[["checkpoint.prisma.io","Category B — observed live in audit; deny/disable by default"]], notes:["Installed Prisma 5.22 code returns status disabled when CHECKPOINT_DISABLE is set (config/code level; network NOT VERIFIED)."] },
  npm:    { label:"npm", vars:[["NO_UPDATE_NOTIFIER","1","update-notifier documented opt-out for optional update-available checks."]], allow:[["registry.npmjs.org","Category A — package registry, allow when needed"]], deny:[["npm update-notifier / fund lookups","Category B — optional prompts"]], notes:["Also set user npm config: update-notifier=false and fund=false (optional prompts, not security checks). Never disable lockfile integrity verification."] },
  pip:    { label:"pip / Python", vars:[["PIP_DISABLE_PIP_VERSION_CHECK","1","pip documented; disables pip version self-check network call only. Does not affect installs or integrity checks."]], allow:[["pypi.org","Category A — package index"],["files.pythonhosted.org","Category A — package files"]], deny:[["pip version self-check (pypi.org version probe)","Category B — documented behaviour"]], notes:["pip has no telemetry per audit; only the version self-check is suppressed."] },
};
export function analyze(input) {
  let stacks = input?.stacks;
  if (!Array.isArray(stacks) && typeof input?.text === "string") stacks = input.text.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (!Array.isArray(stacks) || !stacks.length) throw new Error("Select at least one stack (node, next, astro, prisma, npm, pip) — required.");
  stacks = [...new Set(stacks.map(x=>String(x).toLowerCase().trim()))];
  const bad = stacks.filter(x=>!STACKS[x]);
  if (bad.length) throw new Error("Invalid stack: " + bad.join(", ") + ". Valid: " + Object.keys(STACKS).join(", "));
  const shell = String(input?.shell || "bash").toLowerCase();
  if (!["bash","zsh","fish","powershell"].includes(shell)) throw new Error("Invalid shell. Valid: bash, zsh, fish, powershell");
  const profile = String(input?.profile || "default").trim().replace(/[^A-Za-z0-9 _.-]/g,"").slice(0,60) || "default";
  // Deterministic var merge, audited order
  const order=["DO_NOT_TRACK","CHECKPOINT_DISABLE","PRISMA_DISABLE_TELEMETRY","NEXT_TELEMETRY_DISABLED","ASTRO_TELEMETRY_DISABLED","PIP_DISABLE_PIP_VERSION_CHECK","NO_UPDATE_NOTIFIER"];
  const varMap=new Map(); const allow=new Map(), deny=new Map(); const notes=[];
  for (const k of stacks){ const st=STACKS[k]; for(const [n,v,d] of st.vars) if(!varMap.has(n)) varMap.set(n,{name:n,value:v,detail:d,stack:k});
    for(const [h,d] of st.allow) allow.set(h,d); for(const [h,d] of st.deny) deny.set(h,d); notes.push(...st.notes); }
  if (!varMap.has("DO_NOT_TRACK")) varMap.set("DO_NOT_TRACK",{name:"DO_NOT_TRACK",value:"1",detail:"General opt-out convention honoured by many CLIs. Broad, not universal.",stack:"general"});
  const vars=order.filter(n=>varMap.has(n)).map(n=>varMap.get(n));
  const header="# JAVA1KIND privacy / telemetry opt-outs — profile: "+profile+"\n# Copyright © 2026 Devin B. Royal. All Rights Reserved. No credentials in this file.\n# Stack: "+stacks.join(", ")+" | Generated deterministically from audited policy 2026-10-28.\n# Network-level suppression NOT VERIFIED. Review before applying.\n";
  let privacyEnv, shellConfig;
  if (shell==="fish"){ privacyEnv=header+vars.map(v=>"set -gx "+v.name+" "+v.value+"  # "+v.detail).join("\n")+"\n";
    shellConfig="# fish: save as ~/.config/fish/conf.d/java1kind-privacy.fish (or source the profile file)\n"+privacyEnv; }
  else if (shell==="powershell"){ privacyEnv=header+vars.map(v=>"$env:"+v.name+'="'+v.value+'"  # '+v.detail).join("\n")+"\n";
    shellConfig="# PowerShell: add to $PROFILE, or dot-source the profile file. Note: audited baseline was Linux/macOS shells; PowerShell form is generated syntax, not audited on Windows.\n"+privacyEnv; }
  else { privacyEnv=header+vars.map(v=>"export "+v.name+"="+v.value+"  # "+v.detail).join("\n")+"\n";
    const rc = shell==="zsh" ? "~/.zshenv (and/or ~/.zshrc)" : "~/.bashrc and ~/.profile";
    shellConfig="# "+shell+": save privacy.env to ~/.config/java1kind/privacy.env, then add ONE marker block to "+rc+":\n# >>> JAVA1KIND PRIVACY >>>\n[ -f \"$HOME/.config/java1kind/privacy.env\" ] && . \"$HOME/.config/java1kind/privacy.env\"\n# <<< JAVA1KIND PRIVACY <<<\n# Non-interactive processes that load neither file must source privacy.env directly.\n# systemd user env alternative: ~/.config/environment.d/90-java1kind-privacy.conf with KEY=VALUE lines (no export):\n"+vars.map(v=>"# "+v.name+"="+v.value).join("\n")+"\n"; }
  const npmrc = stacks.includes("npm") ? "# ~/.npmrc additions (optional prompts only; integrity checks untouched)\nupdate-notifier=false\nfund=false\n" : "# npm not selected — no .npmrc changes generated.\n";
  const egress = {
    categoryA_allow:[...allow].map(([host,detail])=>({host,detail})),
    categoryB_deny_or_disable:[...deny].map(([host,detail])=>({host,detail})),
    categoryC_explicit_authorization:["Source-code uploads / new git remotes","External AI or indexing services beyond your authorized session","Crash reports (e.g. Sentry) — env-gated by DSN only, opt-in per project","Credential transmission"],
    categoryD_production_unchanged:["Production email, billing, databases, deployment, and site analytics remain governed by their own per-project authorization — this profile changes none of them."],
    neverDisable:["Authentication","Security monitoring / vulnerability scanning","Dependency integrity verification","Backup verification","Required operational logging","Security patch management"],
    note:"Plan only — this tool does not configure a firewall/proxy and makes no claim of network isolation or network-level verification."
  };
  const auditChecklist=[
    "Back up any shell/profile file before editing; keep the marker block removable (revert = strip block + delete privacy.env).",
    "Apply in a NEW shell/process — already-running processes keep their inherited environment until restarted.",
    ...vars.map(v=>"Verify "+v.name+"="+v.value+" in a fresh shell (echo $"+v.name+") and that the file on disk matches."),
    ...(stacks.includes("npm")?["Verify: npm config get update-notifier -> false; npm config get fund -> false."]:[]),
    ...(stacks.includes("prisma")?["Prisma: confirm no checkpoint child process in a new build; CHECKPOINT_DISABLE is the documented control (PRISMA_DISABLE_TELEMETRY not verified official)."]:[]),
    ...(stacks.includes("next")?["Next.js: confirm NEXT_TELEMETRY_DISABLED=1 is present in the build environment, not only interactive shells."]:[]),
    ...(stacks.includes("astro")?["Astro: check ~/.config/astro/config.json telemetry.enabled=false; note any stored anonymousId separately."]:[]),
    "Re-run representative commands (version/build/test) — opt-outs must not break development functionality.",
    "Record residual risk: install scripts (postinstall) run arbitrary code; opt-outs do not constrain them. Install only authorized dependencies; keep lockfile integrity on.",
    "Label honestly: configuration/code-level verified only unless you independently capture traffic — do NOT claim network-level proof you do not have.",
    "New tool/dependency? Review its telemetry docs, disable optional telemetry, classify destinations A/B/C/D before first install."
  ];
  const findings=[
    ...vars.map(v=>({level: v.name==="PRISMA_DISABLE_TELEMETRY"?"warn":"ok", title:v.name+"="+v.value, detail:v.detail})),
    {level:"warn",title:"Network-level NOT VERIFIED",detail:"No packet capture in the audited environment; verification was configuration, process inspection, and socket listing only."},
    ...notes.map(n=>({level:"info",title:"Stack note",detail:n}))
  ];
  const files={ "privacy.env":privacyEnv, "shell-config.txt":shellConfig, "npmrc-additions.txt":npmrc,
    "egress-allowlist-plan.json":JSON.stringify(egress,null,2)+"\n",
    "audit-checklist.md":"# Privacy audit checklist — "+profile+"\n\nCopyright © 2026 Devin B. Royal. All Rights Reserved.\n\n"+auditChecklist.map(x=>"- [ ] "+x).join("\n")+"\n" };
  return { summary:"Privacy profile '"+profile+"' for "+stacks.map(k=>STACKS[k].label).join(", ")+": "+vars.length+" opt-out vars, "+egress.categoryA_allow.length+" allow / "+egress.categoryB_deny_or_disable.length+" deny destinations ("+shell+").",
    profile, stacks, shell, variables:vars, findings, privacyEnv, shellConfig, npmrc, egressAllowlist:egress, auditChecklist, files,
    output:privacyEnv+"\n"+shellConfig, limitations:"Network-level suppression NOT VERIFIED; PRISMA_DISABLE_TELEMETRY not verified as official Prisma switch." };
}

const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function sha256(s) { return b64(await crypto.subtle.digest("SHA-256", enc.encode(s))); }
export async function hashPassword(pw, saltB64) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256);
  return { salt: b64(salt.buffer), hash: b64(bits) };
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra } });
function cookie(req, name) { const m = (req.headers.get("Cookie") || "").match(new RegExp(name + "=([^;]+)")); return m ? decodeURIComponent(m[1]) : null; }
async function audit(db, userId, action, detail) { try { await db.prepare("INSERT INTO privacy_audit_log(user_id,action,detail,created_at) VALUES(?,?,?,?)").bind(userId || null, action, String(detail || "").slice(0, 500), new Date().toISOString()).run(); } catch {} }
async function currentUser(req, db) {
  const tok = cookie(req, "session"); if (!tok) return null;
  const th = await sha256(tok);
  const row = await db.prepare("SELECT u.id,u.email,u.name,s.csrf FROM privacy_sessions s JOIN privacy_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").bind(th, new Date().toISOString()).first();
  return row || null;
}
function heroSvg() {
  const dots=Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2;const x=400+Math.cos(a)*285,y=210+Math.sin(a)*150;return `<line x1="${x}" y1="${y}" x2="400" y2="210" stroke="#8a8a96" stroke-dasharray="4 7" opacity=".55"/><circle cx="${x}" cy="${y}" r="7" fill="${i%3===0?"#c0272d":"#d4a72c"}"/><path d="M${x-9} ${y-9} L${x+9} ${y+9} M${x+9} ${y-9} L${x-9} ${y+9}" stroke="#e8e8ec" stroke-width="2.5"/>`}).join("");
  return `<svg viewBox="0 0 800 420" role="img" aria-label="Shield blocking telemetry signals"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#070708"/><stop offset=".6" stop-color="#191711"/><stop offset="1" stop-color="#2e250d"/></linearGradient></defs><rect width="800" height="420" fill="url(#g)"/>${dots}<path d="M400 78 L492 112 V205 C492 278 452 322 400 346 C348 322 308 278 308 205 V112 Z" fill="#101014" stroke="#d4a72c" stroke-width="5"/><path d="M400 100 L470 126 V205 C470 264 440 300 400 320 C360 300 330 264 330 205 V126 Z" fill="none" stroke="#c9c9d1" stroke-width="2"/><path d="M362 210 l26 26 l52 -58" fill="none" stroke="#e9c766" stroke-width="9" stroke-linecap="round"/><text x="40" y="64" fill="#f5e7bd" font-family="Georgia,serif" font-size="34">Telemetry, off by default.</text><text x="42" y="96" fill="#c9c9d1" font-family="system-ui" font-size="17">Audited opt-outs · egress categories A–D · honest limits</text></svg>`;
}
function page() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(CONFIG.name)} — JAVA1KIND™</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#08080a;color:#ececf1}
a{color:#e9c766}header{display:flex;justify-content:space-between;align-items:center;padding:18px 28px;border-bottom:1px solid #2b2718}
.brand{font-weight:800;letter-spacing:.04em}.brand span{color:${CONFIG.accent}}main{max-width:1120px;margin:auto;padding:28px}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:28px;align-items:center}.hero svg{width:100%;height:auto;border:1px solid #3a331d;border-radius:18px}
h1{font-family:Georgia,serif;font-size:clamp(34px,5vw,58px);line-height:1.05;margin:.2em 0}.tag{font-size:20px;color:#cfcfd8;line-height:1.5}
.card{background:#121216;border:1px solid #2e2a1c;border-radius:16px;padding:22px;margin:18px 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
input,textarea,select{width:100%;padding:12px;margin:7px 0 13px;background:#0b0b0e;color:#fff;border:1px solid #444;border-radius:9px}
button{background:${CONFIG.accent};color:#111;border:0;padding:12px 18px;border-radius:9px;font-weight:750;cursor:pointer}button.secondary{background:#26262e;color:#fff;border:1px solid #555}
.badge{display:inline-block;border:1px solid #c0272d;color:#ffb3b8;border-radius:999px;padding:4px 10px;font-size:13px}
pre{white-space:pre-wrap;background:#0b0b0e;padding:14px;border-radius:10px;overflow:auto}.muted{color:#aaaab5}.err{color:#ff9aa2}.ok{color:#9fe8b1}
footer{padding:28px;text-align:center;color:#999;border-top:1px solid #2b2718}@media(max-width:820px){.hero,.grid{grid-template-columns:1fr}}
</style></head><body>
<header><div class="brand">JAVA1KIND<span>™</span></div><nav><a href="#workspace">Workspace</a> · <a href="mailto:Java1kind@programmer.net">Contact</a></nav></header>
<main>
<section class="hero"><div><span class="badge">Functional client platform</span><h1>${esc(CONFIG.name)}</h1><p class="tag">${esc(CONFIG.tagline)}</p>
<p>${esc(CONFIG.status)}</p><p class="muted"><strong>Limitations:</strong> ${esc(CONFIG.limitations)}</p>
<p><a href="#workspace"><button>Open your workspace</button></a></p></div><div>${heroSvg()}</div></section>
<section id="workspace" class="grid">
<div class="card"><h2>Account</h2><div id="who" class="muted">Not signed in.</div>
<label>Name<input id="name" autocomplete="name"></label><label>Email<input id="email" type="email" autocomplete="email"></label>
<label>Password<input id="password" type="password" autocomplete="current-password"></label>
<button id="register">Create account</button> <button id="login" class="secondary">Sign in</button> <button id="logout" class="secondary">Sign out</button>
<p id="authmsg"></p></div>
<div class="card"><h2>${esc(CONFIG.workflowTitle)}</h2>
<label>Profile name<input id="profile" value="default" maxlength="60"></label>
<fieldset style="border:1px solid #444;border-radius:9px"><legend>Select stack (at least one)</legend>
<label><input type="checkbox" class="stack" value="node" style="width:auto"> Node.js</label><br>
<label><input type="checkbox" class="stack" value="next" checked style="width:auto"> Next.js</label><br>
<label><input type="checkbox" class="stack" value="astro" style="width:auto"> Astro</label><br>
<label><input type="checkbox" class="stack" value="prisma" checked style="width:auto"> Prisma</label><br>
<label><input type="checkbox" class="stack" value="npm" checked style="width:auto"> npm</label><br>
<label><input type="checkbox" class="stack" value="pip" style="width:auto"> pip / Python</label></fieldset>
<label>Shell<select id="shell"><option>bash</option><option>zsh</option><option>fish</option><option>powershell</option></select></label>
<button id="run">Generate and save profile</button><p id="runmsg"></p><div id="downloads"></div><pre id="result">Your generated privacy.env, shell config, egress plan, and audit checklist will appear here. Export files with the download buttons after generating.</pre></div>
</section>
<section class="card"><h2>Saved workspace history</h2><button id="refresh" class="secondary">Refresh history</button><div id="history" class="muted">Sign in to see your saved work.</div></section>
<section class="card"><h2>Audit trail</h2><div id="audit" class="muted">Sign in to see your audit trail.</div></section>
</main><footer>Copyright © 2026 Devin B. Royal. All Rights Reserved.<br>Support: <a href="mailto:Java1kind@programmer.net">Java1kind@programmer.net</a></footer>
<script>
let csrf=null;const $=id=>document.getElementById(id);
async function api(path,opts={}){opts.headers={...(opts.headers||{}),"Content-Type":"application/json"};if(csrf&&opts.method&&opts.method!=="GET")opts.headers["X-CSRF"]=csrf;const r=await fetch(path,opts);const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||("HTTP "+r.status));return d}
function msg(id,t,ok){$(id).textContent=t;$(id).className=ok?"ok":"err"}
async function me(){try{const d=await api("/api/me");csrf=d.csrf;$("who").textContent="Signed in as "+d.user.email;await refresh()}catch{csrf=null;$("who").textContent="Not signed in."}}
async function auth(kind){try{const d=await api("/api/"+kind,{method:"POST",body:JSON.stringify({name:$("name").value,email:$("email").value,password:$("password").value})});csrf=d.csrf;msg("authmsg","Signed in as "+d.user.email,true);await me()}catch(e){msg("authmsg",e.message)}}
$("register").onclick=()=>auth("register");$("login").onclick=()=>auth("login");
$("logout").onclick=async()=>{try{await api("/api/logout",{method:"POST",body:"{}"});csrf=null;msg("authmsg","Signed out.",true);await me()}catch(e){msg("authmsg",e.message)}};
$("run").onclick=async()=>{try{const stacks=[...document.querySelectorAll(".stack:checked")].map(x=>x.value);const d=await api("/api/run",{method:"POST",body:JSON.stringify({stacks,profile:$("profile").value,shell:$("shell").value})});$("result").textContent=d.result.summary+"\n\n"+d.result.privacyEnv+"\n"+d.result.shellConfig+"\nEGRESS PLAN\n"+JSON.stringify(d.result.egressAllowlist,null,2)+"\n\nAUDIT CHECKLIST\n"+d.result.auditChecklist.map(x=>"- [ ] "+x).join("\n");$("downloads").innerHTML="";for(const [name,content] of Object.entries(d.result.files)){const b=document.createElement("button");b.className="secondary";b.textContent="Download "+name;b.style.margin="4px";b.onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type:"text/plain"}));a.download=name;a.click()};$("downloads").appendChild(b)}msg("runmsg","Saved to your workspace.",true);await refresh()}catch(e){msg("runmsg",e.message)}};
async function refresh(){try{const d=await api("/api/records");$("history").innerHTML=d.records.length?d.records.map(r=>"<p><strong>"+new Date(r.created_at).toLocaleString()+"</strong> — "+String(r.title).replace(/</g,"&lt;")+"</p><pre>"+String(r.result).replace(/</g,"&lt;").slice(0,1200)+"</pre>").join(""):"No saved work yet.";
const a=await api("/api/audit");$("audit").innerHTML=a.events.map(e=>"<p>"+new Date(e.created_at).toLocaleString()+" — "+String(e.action).replace(/</g,"&lt;")+"</p>").join("")||"No events yet."}catch(e){$("history").textContent=e.message}}
$("refresh").onclick=refresh;me();
</script></body></html>`;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), db = env.DB;
    const sec = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin", "X-Frame-Options": "DENY" };
    try {
      if (url.pathname === "/health") { await db.prepare("SELECT 1").first(); return json({ status: "ok", service: CONFIG.slug, platform: CONFIG.name, time: new Date().toISOString() }, 200, sec); }
      if (url.pathname === "/" && req.method === "GET") return new Response(page(), { headers: { "Content-Type": "text/html; charset=utf-8", ...sec } });
      if (!url.pathname.startsWith("/api/")) return json({ error: "Not found" }, 404, sec);
      let body = {}; if (req.method === "POST") { const t = await req.text(); if (t.length > 200000) return json({ error: "Request too large" }, 413, sec); body = t ? JSON.parse(t) : {}; }
      if (url.pathname === "/api/register" || url.pathname === "/api/login") {
        const email = String(body.email || "").trim().toLowerCase(), pw = String(body.password || "");
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || pw.length < 10) return json({ error: "Use a valid email and a password of at least 10 characters." }, 400, sec);
        let user;
        if (url.pathname.endsWith("register")) {
          const ex = await db.prepare("SELECT id FROM privacy_users WHERE email=?").bind(email).first();
          if (ex) return json({ error: "Account already exists. Sign in instead." }, 409, sec);
          const { salt, hash } = await hashPassword(pw);
          const r = await db.prepare("INSERT INTO privacy_users(email,name,salt,pass_hash,created_at) VALUES(?,?,?,?,?)").bind(email, String(body.name || "").slice(0, 120), salt, hash, new Date().toISOString()).run();
          user = { id: r.meta.last_row_id, email };
          await audit(db, user.id, "register", email);
        } else {
          const row = await db.prepare("SELECT * FROM privacy_users WHERE email=?").bind(email).first();
          const recent = row ? await db.prepare("SELECT COUNT(*) c FROM privacy_audit_log WHERE user_id=? AND action='login_failed' AND created_at>?").bind(row.id, new Date(Date.now() - 900000).toISOString()).first() : null;
          if (recent && recent.c >= 8) return json({ error: "Too many failed sign-ins. Try again in 15 minutes." }, 429, sec);
          const ok = row && (await hashPassword(pw, row.salt)).hash === row.pass_hash;
          if (!ok) { if (row) await audit(db, row.id, "login_failed", email); return json({ error: "Invalid email or password." }, 401, sec); }
          user = { id: row.id, email: row.email };
          await audit(db, user.id, "login", email);
        }
        const token = b64(crypto.getRandomValues(new Uint8Array(32)).buffer).replaceAll("+", "-").replaceAll("/", "_");
        const csrf = b64(crypto.getRandomValues(new Uint8Array(24)).buffer).replaceAll("+", "-").replaceAll("/", "_");
        await db.prepare("INSERT INTO privacy_sessions(user_id,token_hash,csrf,expires_at,created_at) VALUES(?,?,?,?,?)").bind(user.id, await sha256(token), csrf, new Date(Date.now() + 7 * 864e5).toISOString(), new Date().toISOString()).run();
        return json({ user, csrf }, 200, { ...sec, "Set-Cookie": `session=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800` });
      }
      const user = await currentUser(req, db);
      if (!user) return json({ error: "Sign in required." }, 401, sec);
      if (req.method === "POST" && req.headers.get("X-CSRF") !== user.csrf) return json({ error: "CSRF check failed. Refresh and sign in again." }, 403, sec);
      if (url.pathname === "/api/me") return json({ user: { id: user.id, email: user.email, name: user.name }, csrf: user.csrf }, 200, sec);
      if (url.pathname === "/api/logout") { await db.prepare("DELETE FROM privacy_sessions WHERE token_hash=?").bind(await sha256(cookie(req, "session"))).run(); await audit(db, user.id, "logout", ""); return json({ ok: true }, 200, { ...sec, "Set-Cookie": "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" }); }
      if (url.pathname === "/api/records" && req.method === "GET") {
        const r = await db.prepare("SELECT id,title,input,result,created_at FROM privacy_records WHERE user_id=? ORDER BY id DESC LIMIT 50").bind(user.id).all();
        return json({ records: r.results }, 200, sec);
      }
      if (url.pathname === "/api/run" && req.method === "POST") {
        const result = analyze(body);
        const title = result.summary.slice(0, 160);
        const r = await db.prepare("INSERT INTO privacy_records(user_id,title,input,result,created_at) VALUES(?,?,?,?,?)").bind(user.id, title, JSON.stringify(body).slice(0, 50000), JSON.stringify(result).slice(0, 100000), new Date().toISOString()).run();
        await audit(db, user.id, "workflow_run", title);
        return json({ id: r.meta.last_row_id, result }, 200, sec);
      }
      if (url.pathname === "/api/audit") {
        const r = await db.prepare("SELECT action,detail,created_at FROM privacy_audit_log WHERE user_id=? ORDER BY id DESC LIMIT 50").bind(user.id).all();
        return json({ events: r.results }, 200, sec);
      }
      return json({ error: "Not found" }, 404, sec);
    } catch (e) {
      const status = /too short|invalid|required|missing|select at least/i.test(e.message) ? 400 : 500;
      return json({ error: status === 400 ? e.message : "Server error. Your saved work was not changed." }, status, sec);
    }
  }
};
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
