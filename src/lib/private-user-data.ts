import {
    createCipheriv,
    createDecipheriv,
    createHash,
    randomBytes,
} from "node:crypto";

function encryptionKey() {
    const secret = process.env.USER_MANAGEMENT_ENCRYPTION_KEY;
    if (!secret || secret.length < 32)
        throw new Error("Private account storage is not configured.");
    return createHash("sha256")
        .update(`ceasiun-user-management:v1:${secret}`)
        .digest();
}

export function encryptPrivateValue(value: string) {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
    const encrypted = Buffer.concat([
        cipher.update(value, "utf8"),
        cipher.final(),
    ]);
    return `enc:v1:${Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64")}`;
}

export function decryptPrivateValue(value: string | null | undefined) {
    if (!value) return value;
    if (!value.startsWith("enc:v1:")) return value;
    const packed = Buffer.from(value.slice(7), "base64");
    const iv = packed.subarray(0, 12);
    const tag = packed.subarray(12, 28);
    const encrypted = packed.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([
        decipher.update(encrypted),
        decipher.final(),
    ]).toString("utf8");
}

export function encryptPrivateBytes(value: Buffer) {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
    const encrypted = Buffer.concat([cipher.update(value), cipher.final()]);
    return Buffer.concat([
        Buffer.from("CUM1"),
        iv,
        cipher.getAuthTag(),
        encrypted,
    ]);
}

export function decryptPrivateBytes(value: Uint8Array) {
    const packed = Buffer.from(value);
    if (packed.subarray(0, 4).toString() !== "CUM1") return packed;
    const iv = packed.subarray(4, 16);
    const tag = packed.subarray(16, 32);
    const encrypted = packed.subarray(32);
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}
