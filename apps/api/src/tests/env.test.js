import test from "node:test";
import assert from "node:assert/strict";

const originalNodeEnv = process.env.NODE_ENV;
const originalJwtSecret = process.env.JWT_SECRET;

function restoreEnv() {
  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = originalNodeEnv;
  }

  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
}

test.afterEach(restoreEnv);

test("production requires JWT_SECRET", async () => {
  process.env.NODE_ENV = "production";
  delete process.env.JWT_SECRET;

  await assert.rejects(
    import(`../config/env.js?case=missing-production-secret-${Date.now()}`),
    /JWT_SECRET must be set in production/
  );
});

test("development keeps JWT secret fallback", async () => {
  process.env.NODE_ENV = "development";
  delete process.env.JWT_SECRET;

  const { env } = await import(`../config/env.js?case=development-fallback-${Date.now()}`);

  assert.equal(env.jwtSecret, "development-secret");
});
