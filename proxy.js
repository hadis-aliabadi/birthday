import { next } from "@vercel/functions";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "birthday_auth";

function createSignature(expires, secret) {
    return createHmac("sha256", secret)
        .update(String(expires))
        .digest("hex");
}

function isAuthenticated(request) {
    const secret = process.env.SESSION_SECRET;
    if (!secret) return false;

    const cookieHeader = request.headers.get("cookie") || "";
    const match = cookieHeader.match(
        new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`)
    );

    if (!match) return false;

    const [expiresText, receivedSignature] = match[1].split(".");
    const expires = Number(expiresText);

    if (!Number.isInteger(expires) || expires <= Math.floor(Date.now() / 1000)) {
        return false;
    }

    const expectedSignature = createSignature(expires, secret);
    const received = Buffer.from(receivedSignature || "", "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    return received.length === expected.length &&
        timingSafeEqual(received, expected);
}

export default function proxy(request) {
    if (!process.env.SESSION_SECRET) {
        return new Response("Server configuration error.", { status: 500 });
    }

    if (isAuthenticated(request)) {
        return next();
    }

    return Response.redirect(new URL("/login.html", request.url), 302);
}
