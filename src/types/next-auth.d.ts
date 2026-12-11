import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: "STUDENT" | "PEER_TUTOR" | "LEAD_TUTOR" | "ADMIN";
      sessionVersion: number;
    };
  }

  interface User {
    role: "STUDENT" | "PEER_TUTOR" | "LEAD_TUTOR" | "ADMIN";
    sessionVersion: number;
  }
}
