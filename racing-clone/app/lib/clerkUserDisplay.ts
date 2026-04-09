/** Shape of `user` from `useUser()` in @clerk/nextjs. */
export type ClerkUserLike =
  | {
      fullName?: string | null;
      firstName?: string | null;
      lastName?: string | null;
      primaryEmailAddress?: { emailAddress: string } | null;
      imageUrl?: string | null;
    }
  | null
  | undefined;

/** Primary email the user signed in with (Clerk account email). */
export function clerkPrimaryEmail(user: ClerkUserLike): string {
  return user?.primaryEmailAddress?.emailAddress?.trim() ?? "";
}

/** Display name: full name, then first+last, then local-part of primary email. */
export function clerkDisplayName(user: ClerkUserLike): string {
  if (!user) return "";
  const full = user.fullName?.trim();
  if (full) return full;
  const first = user.firstName?.trim() ?? "";
  const last = user.lastName?.trim() ?? "";
  const combined = [first, last].filter(Boolean).join(" ").trim();
  if (combined) return combined;
  const email = clerkPrimaryEmail(user);
  if (email) {
    const local = email.split("@")[0]?.trim();
    if (local) return local;
    return email;
  }
  return "";
}

/** Single initial for avatars (name or email). */
export function clerkAvatarInitial(user: ClerkUserLike): string {
  const name = clerkDisplayName(user);
  if (name) return name.slice(0, 1).toUpperCase();
  const email = clerkPrimaryEmail(user);
  if (email) return email.slice(0, 1).toUpperCase();
  return "?";
}
