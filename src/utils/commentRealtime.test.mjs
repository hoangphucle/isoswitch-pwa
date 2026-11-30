import test from "node:test";
import assert from "node:assert/strict";
import { resetCommentRealtimeForTests, subscribeToDeviceComments } from "./commentRealtime.js";

test("shared comments Realtime registers once before subscribe and ref-counts cleanup", async () => {
  const calls = [];
  const channel = {
    on(event, filter, callback) {
      calls.push(["on", event, filter.table, callback]);
      return this;
    },
    subscribe() {
      calls.push(["subscribe"]);
      return this;
    },
  };
  const supabase = {
    channel(name) {
      calls.push(["channel", name]);
      return channel;
    },
    removeChannel(value) {
      calls.push(["remove", value]);
      return Promise.resolve("ok");
    },
  };

  const first = subscribeToDeviceComments({ supabase, channelName: "comments-MC1", deviceMc: "MC1", onPayload() {} });
  const second = subscribeToDeviceComments({ supabase, channelName: "comments-MC1", deviceMc: "MC1", onPayload() {} });
  assert.deepEqual(calls.slice(0, 3).map(([name]) => name), ["channel", "on", "subscribe"]);
  first();
  assert.equal(calls.some(([name]) => name === "remove"), false);
  second();
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(calls.at(-1)[0], "remove");
  resetCommentRealtimeForTests();
});
