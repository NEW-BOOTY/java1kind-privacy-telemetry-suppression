// Copyright © 2026 Devin B. Royal. All Rights Reserved.
import assert from "node:assert";
import { analyze, hashPassword, STACKS } from "./worker.js";
let n=0; const t=(name,fn)=>{fn();n++;console.log("PASS",name)};
// full stack
const full=analyze({stacks:["node","next","astro","prisma","npm","pip"],profile:"acme dev",shell:"bash"});
t("full stack vars",()=>{assert.equal(full.variables.length,7);for(const v of ["DO_NOT_TRACK","CHECKPOINT_DISABLE","PRISMA_DISABLE_TELEMETRY","NEXT_TELEMETRY_DISABLED","ASTRO_TELEMETRY_DISABLED","PIP_DISABLE_PIP_VERSION_CHECK","NO_UPDATE_NOTIFIER"])assert.ok(full.privacyEnv.includes("export "+v+"=1"),v)});
t("prisma honesty label",()=>{assert.ok(full.privacyEnv.includes("NOT VERIFIED as an official Prisma switch"));assert.ok(full.limitations.includes("NOT VERIFIED"))});
t("egress categories",()=>{assert.ok(full.egressAllowlist.categoryA_allow.some(x=>x.host==="registry.npmjs.org"));assert.ok(full.egressAllowlist.categoryA_allow.some(x=>x.host==="pypi.org"));assert.ok(full.egressAllowlist.categoryB_deny_or_disable.some(x=>x.host==="checkpoint.prisma.io"));assert.ok(full.egressAllowlist.neverDisable.includes("Dependency integrity verification"))});
t("files export set",()=>{assert.deepEqual(Object.keys(full.files).sort(),["audit-checklist.md","egress-allowlist-plan.json","npmrc-additions.txt","privacy.env","shell-config.txt"]);JSON.parse(full.files["egress-allowlist-plan.json"])});
t("npmrc",()=>assert.ok(full.npmrc.includes("update-notifier=false")&&full.npmrc.includes("fund=false")));
t("checklist",()=>assert.ok(full.auditChecklist.length>=10&&full.auditChecklist.some(x=>x.includes("already-running"))));
// single stack minimal
const pip=analyze({stacks:["pip"],shell:"zsh"});
t("pip only minimal",()=>{assert.ok(pip.privacyEnv.includes("PIP_DISABLE_PIP_VERSION_CHECK=1"));assert.ok(!pip.privacyEnv.includes("NEXT_TELEMETRY"));assert.ok(pip.shellConfig.includes(".zshenv"))});
// shells
t("fish syntax",()=>assert.ok(analyze({stacks:["astro"],shell:"fish"}).privacyEnv.includes("set -gx ASTRO_TELEMETRY_DISABLED 1")));
t("powershell syntax+honesty",()=>{const r=analyze({stacks:["next"],shell:"powershell"});assert.ok(r.privacyEnv.includes('$env:NEXT_TELEMETRY_DISABLED="1"'));assert.ok(r.shellConfig.includes("not audited on Windows"))});
t("dedupe stacks",()=>assert.equal(analyze({stacks:["npm","npm"]}).stacks.length,1));
t("text fallback",()=>assert.ok(analyze({text:"prisma npm"}).privacyEnv.includes("CHECKPOINT_DISABLE")));
t("profile sanitized",()=>assert.ok(!analyze({stacks:["node"],profile:'x"; rm -rf /'}).profile.includes(";")));
// errors
for(const [name,input] of [["empty",{stacks:[]}],["missing",{}],["bad stack",{stacks:["cobol"]}],["bad shell",{stacks:["node"],shell:"tcsh"}]])
  t("error "+name,()=>assert.throws(()=>analyze(input),/Select at least|Invalid/));
t("catalog keys",()=>assert.deepEqual(Object.keys(STACKS),["node","next","astro","prisma","npm","pip"]));
// auth hashing
const a=await hashPassword("correct horse battery"); const b=await hashPassword("correct horse battery",a.salt); const c=await hashPassword("wrong password!!",a.salt);
assert.equal(a.hash,b.hash); assert.notEqual(a.hash,c.hash); n++; console.log("PASS password hashing");
// tenant isolation logic: records query is user_id-scoped in worker source
import {readFileSync} from "node:fs"; const src=readFileSync(new URL("./worker.js",import.meta.url),"utf8");
assert.ok(src.includes("FROM privacy_records WHERE user_id=?")); assert.ok(src.includes("FROM privacy_audit_log WHERE user_id=?")); assert.ok(src.includes("HttpOnly; Secure; SameSite=Lax")); n++; console.log("PASS tenant isolation + cookie flags in source");
console.log(`\n${n} tests passed`);
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
