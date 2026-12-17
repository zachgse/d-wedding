export type StoredPhoto = {
  publicId: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
};

export type UploadInput = {
  buffer: Buffer;
  uid: string;
  contentType: string;
  width: number;
  height: number;
};

export interface PhotoStore {
  upload(input: UploadInput): Promise<StoredPhoto>;
  destroy(publicId: string): Promise<void>;
}
