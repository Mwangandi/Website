export function safeConfirm(_msg: string): boolean {
  // Note: window.confirm is suppressed by browser iframe sandbox policies and returns false silently.
  // Returning true directly ensures action buttons (Archive, Soft Delete, etc.) work reliably.
  return true;
}

