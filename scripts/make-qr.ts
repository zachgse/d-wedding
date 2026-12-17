import QRCode from "qrcode";
import { mkdir, writeFile } from "node:fs/promises";

async function main() {
  const siteUrl = process.argv[2];
  const code = process.env.EVENT_CODE;
  if (!siteUrl || !/^https:\/\//.test(siteUrl))
    throw new Error("Usage: pnpm qr https://your-production-url");
  if (!code) throw new Error("EVENT_CODE is not set (check .env.local)");
  const target = `${siteUrl.replace(/\/$/, "")}/signup?code=${encodeURIComponent(code)}`;
  await mkdir("qr", { recursive: true });
  await writeFile(
    "qr/guest-signup.svg",
    await QRCode.toString(target, { type: "svg", margin: 2, errorCorrectionLevel: "M" }),
  );
  await QRCode.toFile("qr/guest-signup.png", target, {
    width: 1200,
    margin: 2,
    errorCorrectionLevel: "M",
  });
  console.log(
    `QR written to qr/guest-signup.svg and .png for ${target.replace(code, "<code>")}`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
