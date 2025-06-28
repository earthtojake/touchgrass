import { createBrowserClient } from "./client";

export const updatePasswordClient = async (password: string) => {
  const supabase = createBrowserClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const userId = session?.user.id;

  if (!userId) {
    throw new Error("User is not authenticated");
  }

  const { data: updateEmailData, error: updateEmailError } =
    await supabase.auth.updateUser(
      {
        email: userId + "@touchgrass.internal",
      },
      { emailRedirectTo: undefined }
    );

  if (updateEmailError) {
    throw new Error(updateEmailError.message);
  }
  console.log("updateEmailData", updateEmailData);

  const { data, error } = await supabase.auth.updateUser(
    {
      password,
    },
    { emailRedirectTo: undefined }
  );

  if (error) {
    throw new Error(error.message);
  }

  console.log("updatePasswordData", data);
};
