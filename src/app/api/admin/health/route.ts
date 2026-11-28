import { NextResponse } from "next/server";
import { getDb } from "@/lib/firebase";

export interface AdminHealthStatus {
  firestore: "connected" | "unconfigured" | "error";
  firestoreMessage: string;
  authPinConfigured: boolean;
  firebaseAuthConfigured: boolean;
  emailNotifyConfigured: boolean;
  indexNowConfigured: boolean;
  timestamp: string;
}

export async function GET() {
  const hasFirebaseEnv = Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );

  let firestore: AdminHealthStatus["firestore"] = hasFirebaseEnv
    ? "connected"
    : "unconfigured";
  let firestoreMessage = hasFirebaseEnv
    ? "Conectado a Cloud Firestore"
    : "Sin variables FIREBASE_* (operando en modo local/respaldo)";

  if (hasFirebaseEnv) {
    try {
      await getDb().collection("propiedades").limit(1).get();
    } catch (err) {
      firestore = "error";
      firestoreMessage =
        err instanceof Error ? err.message : "Error de conexión a Firestore";
    }
  }

  const status: AdminHealthStatus = {
    firestore,
    firestoreMessage,
    authPinConfigured: Boolean(process.env.ADMIN_MASTER_PIN),
    firebaseAuthConfigured: Boolean(process.env.FIREBASE_API_KEY),
    emailNotifyConfigured: Boolean(process.env.RESEND_API_KEY),
    indexNowConfigured: true,
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json({ success: true, data: status });
}
