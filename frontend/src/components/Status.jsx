export function Loading() {
  return <div className="status">Loading...</div>;
}

export function ErrorMessage({ message }) {
  return <div className="status error">{message}</div>;
}
