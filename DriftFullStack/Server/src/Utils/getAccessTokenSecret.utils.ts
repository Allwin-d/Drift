const getAccessTokenSecret = (): string | undefined =>
  process.env.ACCESS_TOKEN_SECRET ||
  process.env.JWT_SECRET ||
  process.env.JWT_SECRET_KEY;

export { getAccessTokenSecret };
