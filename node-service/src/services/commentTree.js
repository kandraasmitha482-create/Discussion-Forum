export function buildCommentTree(comments) {
  const byId = new Map();
  const roots = [];

  for (const comment of comments) {
    const plain = typeof comment.toObject === "function" ? comment.toObject() : comment;
    const node = { ...plain, id: plain._id?.toString?.() || plain.id, replies: [] };
    byId.set(node.id, node);
  }

  for (const node of byId.values()) {
    const parentId = node.parent_id?.toString?.() || node.parent_id;
    if (parentId && byId.has(parentId)) {
      byId.get(parentId).replies.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
