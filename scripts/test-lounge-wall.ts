import assert from "node:assert/strict";
import test from "node:test";
import {
  commentReceipt, matchingPosts, matchCrew, mentionAt, postReady, postReceipt,
  readComments, readPosts, readRoster, wallJSON, type Post,
} from "../components/lounge/wallFeed";

const teammate = { id: "test-a", firstName: "Renée", lastName: "Example" };
const sample: Post = {
  id: "one", author: { ...teammate, isAdmin: false, certification: null, position: null, photoUrl: null },
  body: "Training recap", subject: "Training photos", pinned: false, highlighted: false, savedByMe: true,
  reactions: [], mentions: [], commentCount: 0,
  createdAt: "2026-12-01T14:00:00Z", updatedAt: "2026-12-01T14:00:00Z",
  media: [{ url: "/fictional-photo.jpg", kind: "image", name: "Skills lab.jpg" }],
};

test("a failed request or invalid receipt cannot confirm a post or reply", async () => {
  for (const status of [401, 403, 404, 503]) {
    await assert.rejects(wallJSON(Response.json({ post: sample }, { status })));
  }
  await assert.rejects(wallJSON(new Response("offline")));
  await assert.rejects(wallJSON(Response.json(null)));
  for (const bad of [undefined, null, {}, { ...sample, author: null }, { ...sample, reactions: null }]) {
    assert.throws(() => postReceipt(bad));
    assert.throws(() => readPosts([bad]));
  }
  const data = await wallJSON(Response.json({ post: sample }));
  assert.deepEqual(postReceipt(data.post, "one"), sample);
  assert.throws(() => postReceipt(data.post, "two"));
  const reply = { id: "reply", postId: "two", author: sample.author, body: "Example", createdAt: sample.createdAt };
  assert.throws(() => commentReceipt(reply, "one"));
  assert.throws(() => readComments([reply], "one"));
  assert.deepEqual(readComments([reply], "two"), [reply]);
  assert.deepEqual(readComments([], "one"), []);
});

test("search, topic and saved filters compose without reordering or dropping the source posts", () => {
  const second = { ...sample, id: "two", subject: null, pinned: true, savedByMe: false, media: [] };
  const posts = [second, sample];
  assert.deepEqual(matchingPosts(posts, " reNEe  TRAINING ", null, false), posts);
  assert.deepEqual(matchingPosts(posts, "lab", "Training photos", true), [sample]);
  assert.deepEqual(matchingPosts(posts, "", null, true), [sample]);
  assert.deepEqual(matchingPosts(posts, "none", null, false), []);
  assert.deepEqual(posts.map(p => p.id), ["two", "one"]);
});

test("the composer blocks incomplete uploads and duplicate sends while still accepting a photo alone", () => {
  assert.equal(postReady(" ", 0, false, false), false);
  assert.equal(postReady("Ready", 0, false, false), true);
  assert.equal(postReady("", 1, false, false), true);
  assert.equal(postReady("Draft", 1, false, true), false);
  assert.equal(postReady("Draft", 1, true, false), false);
});

test("mention matching handles caret position, accents and email addresses", () => {
  assert.deepEqual(mentionAt("Hey @Ren later", 8), { start: 4, end: 8, query: "ren" });
  assert.equal(mentionAt("test@example", 12), null);
  assert.equal(mentionAt("@ren ee", 7), null);
  assert.deepEqual(matchCrew(readRoster([teammate]), "renee"), [teammate]);
  assert.throws(() => readRoster([{ id: "test-a" }]));
});
