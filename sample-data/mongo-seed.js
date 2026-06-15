db = db.getSiblingDB("forumdb");

db.comments.insertMany([
  {
    post_id: 1,
    user_id: 2,
    username: "grace",
    content: "Serverless is excellent for event-driven workloads, but containers are easier to reason about in class labs.",
    parent_id: null,
    created_at: new Date()
  },
  {
    post_id: 1,
    user_id: 1,
    username: "ada",
    content: "Agreed. Containers also map nicely to deployment diagrams.",
    parent_id: null,
    created_at: new Date()
  }
]);

db.discussion_embeddings.insertMany([
  {
    post_id: 1,
    text: "Threads about cloud computing containers serverless virtual machines distributed systems",
    embedding: []
  },
  {
    post_id: 2,
    text: "Discussions on database optimization indexing query planning high traffic forum",
    embedding: []
  }
]);

db.activity_logs.insertOne({
  user_id: 1,
  username: "ada",
  action: "SEED_DATA",
  details: "Initial sample data loaded",
  timestamp: new Date()
});
