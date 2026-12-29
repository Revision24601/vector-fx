/** Connecting a Swarm account, with Foursquare's sign-in. Server only. */
import { siteUrl } from "../site";

/** Must match the redirect address in the Foursquare project exactly. */
const CALLBACK = `${siteUrl}/api/alerts/swarm/callback`;
const API_VERSION = "20231010";

const settings = () => ({
  client_id: process.env.FOURSQUARE_CLIENT_ID ?? "",
  client_secret: process.env.FOURSQUARE_CLIENT_SECRET ?? "",
});

export function signInUrl(state: string): string {
  const { client_id } = settings();
  const query = new URLSearchParams({ client_id, response_type: "code", redirect_uri: CALLBACK, state });
  return `https://foursquare.com/oauth2/authenticate?${query}`;
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  // Never log the address: it has the secret in it.
  if (!response.ok) throw new Error(`Foursquare answered ${response.status}`);
  return response.json();
}

/**
 * The number of the account that just signed in. That's all we keep: check-ins
 * come to us, so its token isn't needed again and is dropped here.
 */
export async function whoSignedIn(code: string): Promise<string> {
  const query = new URLSearchParams({
    ...settings(),
    grant_type: "authorization_code",
    redirect_uri: CALLBACK,
    code,
  });
  const { access_token } = (await getJson(`https://foursquare.com/oauth2/access_token?${query}`)) as {
    access_token?: string;
  };
  if (!access_token) throw new Error("Foursquare gave no token");

  const self = new URLSearchParams({ v: API_VERSION, oauth_token: access_token });
  const data = (await getJson(`https://api.foursquare.com/v2/users/self?${self}`)) as {
    response?: { user?: { id?: string | number } };
  };
  const id = data.response?.user?.id;
  if (!id) throw new Error("Foursquare didn't say whose account it is");
  return String(id);
}
