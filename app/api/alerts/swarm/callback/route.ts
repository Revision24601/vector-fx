import { NextResponse, type NextRequest } from "next/server";
import { signedIn } from "@/lib/alerts/http";
import { saveSwarm } from "@/lib/alerts/store";
import { whoSignedIn } from "@/lib/alerts/swarm";

export const dynamic = "force-dynamic";

/** Where Foursquare sends the owner after they allow it, or don't. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const started = request.cookies.get("vector-fx.swarm")?.value;
  const finish = (result: string) => {
    const response = NextResponse.redirect(new URL(`/alerts?swarm=${result}`, request.url));
    response.cookies.set("vector-fx.swarm", "", { path: "/api/alerts/swarm", maxAge: 0 });
    return response;
  };

  const code = query.get("code");
  if (!(await signedIn()) || !started || query.get("state") !== started || !code) return finish("failed");
  try {
    await saveSwarm(await whoSignedIn(code));
    return finish("connected");
  } catch (error) {
    console.error("Connecting Swarm:", error);
    return finish("failed");
  }
}
