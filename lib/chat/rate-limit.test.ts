import { beforeEach, describe, expect, it } from "vitest";
import { _resetRateLimitState, _trackedKeyCount, checkRateLimit, clientKey } from "./rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    _resetRateLimitState();
  });

  it("allows requests under the limit", () => {
    for (let i = 0; i < 20; i++) {
      expect(checkRateLimit("ip:1")).toBe(true);
    }
  });

  it("rejects the request that exceeds the limit", () => {
    for (let i = 0; i < 20; i++) checkRateLimit("ip:2");
    expect(checkRateLimit("ip:2")).toBe(false);
  });

  it("tracks separate keys independently", () => {
    for (let i = 0; i < 20; i++) checkRateLimit("ip:3");
    expect(checkRateLimit("ip:3")).toBe(false);
    expect(checkRateLimit("ip:4")).toBe(true);
  });

  it("allows requests again once the window has passed", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 20; i++) checkRateLimit("ip:5", t0);
    expect(checkRateLimit("ip:5", t0)).toBe(false);
    expect(checkRateLimit("ip:5", t0 + 60_001)).toBe(true);
  });
});

describe("clientKey", () => {
  it("trusts the right-most (proxy-appended) address in x-forwarded-for, not the client-supplied ones", () => {
    const req = new Request("http://localhost/api/chat", {
      headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" },
    });
    expect(clientKey(req)).toBe("10.0.0.1");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", () => {
    const req = new Request("http://localhost/api/chat", {
      headers: { "x-real-ip": "203.0.113.9" },
    });
    expect(clientKey(req)).toBe("203.0.113.9");
  });

  it("falls back to a shared key when no IP header is present", () => {
    const req = new Request("http://localhost/api/chat");
    expect(clientKey(req)).toBe("unknown");
  });
});

describe("checkRateLimit key tracking", () => {
  beforeEach(() => {
    _resetRateLimitState();
  });

  it("prunes fully-expired keys once the tracked-key count exceeds the cap", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 5001; i++) checkRateLimit(`ip:${i}`, t0);
    expect(_trackedKeyCount()).toBe(5001);

    // Every key above is now outside the window; the next check crosses the
    // cap and should sweep them all out rather than growing forever.
    checkRateLimit("trigger", t0 + 60_001);
    expect(_trackedKeyCount()).toBeLessThan(5001);
  });
});
