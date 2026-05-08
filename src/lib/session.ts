export const LOCAL_USER_ID = "local-user";

export async function requireUserId(): Promise<string> {
  return LOCAL_USER_ID;
}
