import { createAdminClient } from "./admin";

export const getFocusSessionsDb = () => {
  const adminClient = createAdminClient();
  return adminClient.from("focus_sessions");
};
