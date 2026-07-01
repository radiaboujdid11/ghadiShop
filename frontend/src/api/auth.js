import client from "./client";

export const signup = (data) => client.post("/auth/signup", data);
export const login = (data) => client.post("/auth/login", data);
export const me = () => client.get("/auth/me");
export const verifyEmail = (token) => client.get(`/auth/verify-email?token=${token}`);
export const resendVerification = () => client.post("/auth/resend-verification");
