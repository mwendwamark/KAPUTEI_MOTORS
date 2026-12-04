// Run with: node --experimental-strip-types --no-warnings scripts/check-admin-redirects.mjs
import {
  safeCallbackPath,
  safePostLoginPath,
} from "../src/lib/auth/redirects.ts";

const cases = [
  {
    input: "/admin/reset-password",
    postLogin: "/admin",
    callback: "/admin/reset-password",
  },
  { input: "/admin", postLogin: "/admin", callback: "/admin" },
  {
    input: "/admin/vehicles?tab=1",
    postLogin: "/admin/vehicles?tab=1",
    callback: "/admin/vehicles?tab=1",
  },
  { input: "//evil.com", postLogin: "/admin", callback: "/admin" },
  { input: "https://evil.com", postLogin: "/admin", callback: "/admin" },
  { input: "/admin\\evil", postLogin: "/admin", callback: "/admin" },
  { input: "/administrator", postLogin: "/admin", callback: "/admin" },
  { input: "/admin/../x", postLogin: "/admin", callback: "/admin" },
  { input: "/admin/login", postLogin: "/admin", callback: "/admin" },
  { input: "", postLogin: "/admin", callback: "/admin" },
  { input: "/admin/%2e%2e/x", postLogin: "/admin", callback: "/admin" },
  { input: "/admin/%5c..%5c", postLogin: "/admin", callback: "/admin" },
  { input: "/admin/%00x", postLogin: "/admin", callback: "/admin" },
  { input: "/admin/%6cogin", postLogin: "/admin", callback: "/admin" },
  { input: "/admin/login/", postLogin: "/admin", callback: "/admin" },
];

const rows = cases.map(({ input, postLogin, callback }) => {
  const postLoginActual = safePostLoginPath(input);
  const callbackActual = safeCallbackPath(input);
  const pass =
    postLoginActual === postLogin && callbackActual === callback;

  return {
    input: JSON.stringify(input),
    "post-login expected": postLogin,
    "post-login actual": postLoginActual,
    "callback expected": callback,
    "callback actual": callbackActual,
    result: pass ? "PASS" : "FAIL",
  };
});

console.table(rows);

const failures = rows.filter((row) => row.result === "FAIL").length;

if (failures > 0) {
  console.error(`${failures} case(s) failed.`);
  process.exitCode = 1;
} else {
  console.log(`All ${rows.length} cases passed.`);
}
