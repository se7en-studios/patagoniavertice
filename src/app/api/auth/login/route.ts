import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  adminToken,
} from "@/lib/admin-session";

// Rate limit simple en memoria por IP (máx. 8 intentos fallidos en 15 min)
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

function checkRateLimit(ip: string): { allowed: boolean; retryMin?: number } {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) return { allowed: true };
  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryMin: Math.max(1, Math.ceil((entry.resetAt - now) / 60000)),
    };
  }
  return { allowed: true };
}

function recordFailure(ip: string): void {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Email + contraseña contra Firebase Auth (Identity Toolkit REST). Requiere FIREBASE_API_KEY. */
async function firebaseSignIn(
  email: string,
  password: string,
): Promise<boolean> {
  const apiKey = process.env.FIREBASE_API_KEY;
  if (!apiKey) return false;
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: false }),
    },
  );
  return res.ok;
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(ip);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Demasiados intentos fallidos. Volvé a intentar en ${limit.retryMin} min.`,
        },
        { status: 429 },
      );
    }

    const { password, email } = await request.json();
    // Sin PIN configurado no hay login por PIN (no hay valor por defecto: el repo es público).
    const MASTER_PIN = process.env.ADMIN_MASTER_PIN;

    const pinMatch =
      Boolean(MASTER_PIN) &&
      typeof password === "string" &&
      timingSafeEqualStr(password.trim(), String(MASTER_PIN));

    const ok =
      pinMatch ||
      (Boolean(email) &&
        typeof password === "string" &&
        (await firebaseSignIn(String(email), password)));

    if (!ok) {
      recordFailure(ip);
      return NextResponse.json(
        { success: false, error: "Contraseña o credenciales incorrectas" },
        { status: 401 },
      );
    }

    attempts.delete(ip);
    (await cookies()).set(
      ADMIN_COOKIE,
      await adminToken(),
      ADMIN_COOKIE_OPTIONS,
    );
    return NextResponse.json({
      success: true,
      message: "Sesión iniciada con éxito",
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error al procesar el ingreso";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
