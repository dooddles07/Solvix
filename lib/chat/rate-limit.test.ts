import { beforeEach, describe, expect, it } from "vitest";
import { _resetRateLimitState, checkRateLimit, clientKey } from "./rate-limit";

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
  it("reads the first address from x-forwarded-for", () => {
    const req = new Request("http://localhost/api/chat", {
      headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" },
    });
    expect(clientKey(req)).toBe("203.0.113.9");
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
