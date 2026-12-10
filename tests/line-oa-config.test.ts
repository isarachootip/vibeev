import { TestSuite, assert } from "./test-harness";
import {
  DEFAULT_LINE_OA_ID,
  buildLineAddFriendUrl,
  resolveLineOaConfig,
} from "../lib/config/line-oa";

export const lineOaConfigSuite = new TestSuite("LINE OA Config & URL Builder");

lineOaConfigSuite.test("uses default @649fncis when env is empty", () => {
  const config = resolveLineOaConfig({});
  assert.equal(config.basicId, DEFAULT_LINE_OA_ID);
  assert.equal(config.basicId, "@649fncis");
  assert.equal(config.addFriendUrl, "https://line.me/R/ti/p/@649fncis");
  assert.equal(config.displayName, "ilifecharge");
});

lineOaConfigSuite.test("normalizes basic ID missing leading @", () => {
  assert.equal(
    buildLineAddFriendUrl("649fncis"),
    "https://line.me/R/ti/p/@649fncis"
  );
  const config = resolveLineOaConfig({ NEXT_PUBLIC_LINE_OA_ID: "abc1234x" });
  assert.equal(config.basicId, "@abc1234x");
  assert.equal(config.addFriendUrl, "https://line.me/R/ti/p/@abc1234x");
});

lineOaConfigSuite.test("accepts explicit HTTPS add-friend URL override", () => {
  const config = resolveLineOaConfig({
    NEXT_PUBLIC_LINE_OA_ID: "@649fncis",
    NEXT_PUBLIC_LINE_OA_ADD_URL: "https://lin.ee/example123",
  });
  assert.equal(config.addFriendUrl, "https://lin.ee/example123");
});

lineOaConfigSuite.test("falls back safely when env values are invalid", () => {
  const config = resolveLineOaConfig({
    NEXT_PUBLIC_LINE_OA_ID: "   ",
    NEXT_PUBLIC_LINE_OA_ADD_URL: "javascript:alert(1)",
  });
  assert.equal(config.basicId, "@649fncis");
  assert.equal(config.addFriendUrl, "https://line.me/R/ti/p/@649fncis");
});
