import { users } from "./mock-data";

export const USER_COOKIE = "dnre_user_id";
export const findUser = (id?: string) => users.find((u) => u.id === id) ?? null;
