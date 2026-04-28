export default () => ({
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT ?? '3000', 10) || 3000,
  database: {
    host: process.env.DATABASE_HOST,
    port: parseInt(process.env.DATABASE_PORT ?? '5432', 10) || 5432,
    name: process.env.DATABASE_NAME,
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    // ssl: process.env.DATABASE_SSL === 'true'
  },
  jwt: {
    access_token_secret: process.env.JWT_ACCESS_TOKEN_SECRET,
    access_token_expiration_ms: process.env.JWT_ACCESS_TOKEN_EXPIRATION_MS,
    refresh_token_secret: process.env.JWT_REFRESH_TOKEN_SECRET,
    refresh_token_expiration_ms: process.env.JWT_REFRESH_TOKEN_EXPIRATION_MS,
  },
  auth: {
    ui_redirect: process.env.AUTH_UI_REDIRECT,
  }
})