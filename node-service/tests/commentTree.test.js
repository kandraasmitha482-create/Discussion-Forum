import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCommentTree } from "../src/services/commentTree.js";

test("buildCommentTree nests replies under their parent comment", () => {
  const comments = [
    { _id: "root", post_id: 1, content: "Root", parent_id: null },
    { _id: "reply", post_id: 1, content: "Reply", parent_id: "root" }
  ];

  const tree = buildCommentTree(comments);

  assert.equal(tree.length, 1);
  assert.equal(tree[0].replies.length, 1);
  assert.equal(tree[0].replies[0].content, "Reply");
});
