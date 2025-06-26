import { createAdminClient } from "./admin";

export const getUserDb = () => {
  const adminClient = createAdminClient();
  return adminClient.from("users");
};
