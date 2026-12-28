import { TokenBucket } from "../src/Utils/TokenBucket";

test("TokenBucket consumes and refills with an injected clock", () => {
  let now = 0;
  const bucket = new TokenBucket(2, 1, () => now);
  expect(bucket.tryConsume()).toBe(true);
  expect(bucket.tryConsume()).toBe(true);
  expect(bucket.tryConsume()).toBe(false);
  now = 1000;
  expect(bucket.tryConsume()).toBe(true);
});
