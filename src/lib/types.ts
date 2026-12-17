export type TimestampLike = { toMillis(): number };

export type UserDoc = {
  name: string;
  username: string;
  usernameLower: string;
  photoCount: number;
  disabled: boolean;
  createdAt: TimestampLike;
};

export type UsernameDoc = { uid: string };

export type PhotoDoc = {
  uid: string;
  authorName: string;
  publicId: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
  likeCount: number;
  createdAt: TimestampLike;
};

export type LikeDoc = { uid: string; createdAt: TimestampLike };

export type EventSettingsDoc = {
  postingEnabled: boolean;
  signupEnabled: boolean;
  updatedAt: TimestampLike;
};

export type PicksDoc = {
  photoIds: string[];
  locked: boolean;
  lockedAt: TimestampLike | null;
  revealedCount: number;
  updatedAt: TimestampLike;
};

export type RevealItem = {
  rank: number;
  publicId: string;
  url: string;
  width: number;
  height: number;
  name: string;
};

export type RevealStatus = "waiting" | "revealing" | "done";

export type RevealDoc = {
  status: RevealStatus;
  total: number;
  items: RevealItem[];
  updatedAt: TimestampLike;
};

export type BlindPhoto = {
  id: string;
  publicId: string;
  url: string;
  width: number;
  height: number;
  createdAt: number;
};

export type FeedPhoto = Omit<PhotoDoc, "createdAt"> & { id: string; createdAt: number };

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
