import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "birthday_auth";
const SESSION_DURATION_SECONDS = 12 * 60 * 60;

function safePasswordCompare(input, expected) {
    const inputHash = createHash("sha256").update(input).digest();
    const expectedHash = createHash("sha256").update(expected).digest();
    return timingSafeEqual(inputHash, expectedHash);
}

export default function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ success: false, message: "Method not allowed." });
    }

    const configuredPassword = process.env.SITE_PASSWORD;
    const sessionSecret = process.env.SESSION_SECRET;

    if (!configuredPassword || !sessionSecret) {
        return res.status(500).json({ success: false, message: "Server configuration error." });
    }

    const password = typeof req.body?.password === "string"
        ? req.body.password
        : "";

    if (!safePasswordCompare(password, configuredPassword)) {
        return res.status(401).json({
            success: false,
            message: "رمز عبور اشتباه است. دوباره تلاش کن ❤️"
        });
    }

    const expires = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
    const signature = createHmac("sha256", sessionSecret)
        .update(String(expires))
        .digest("hex");

    const cookieValue = `${expires}.${signature}`;
    const isProduction = process.env.VERCEL_ENV === "production";

    res.setHeader("Set-Cookie",
        `${COOKIE_NAME}=${cookieValue}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DURATION_SECONDS}${isProduction ? "; Secure" : ""}`
    );

    return res.status(200).json({ success: true });
}
