export function thumbUrl(
  photo: { publicId: string; url: string },
  cloudName: string,
  width = 600,
): string {
  if (photo.publicId.startsWith("fake/")) return photo.url;
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_limit,w_${width},f_auto,q_auto/${photo.publicId}`;
}
