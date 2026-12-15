# Team user management setup

Apply the additive schema migration before deploying the new Team routes:

```sh
npx prisma migrate deploy
npx prisma generate
```

Set these server-only environment variables in each deployment:

- `CEASIUN_SUPER_ADMIN_EMAIL`: the email address of the existing Better Auth account that owns the Super Admin role.
- `USER_MANAGEMENT_ENCRYPTION_KEY`: a stable random secret of at least 32 characters. The application uses it to encrypt identity numbers and private file contents before writing them to PostgreSQL. Back it up securely; changing it makes existing encrypted records unreadable.

For local development, keep these values in the Git-ignored `.env.local` file. Do not commit them.

After the migration and environment configuration, promote the existing owner account once:

```sh
npm run bootstrap:super-admin
```

The script fails closed if the account does not exist or another Super Admin is already assigned. It does not create an account or accept an account ID from the browser. The database has a partial unique index that permits at most one Super Admin. The create-user UI and API do not accept that role.

Only the authenticated Super Admin can access these pages or their API. Disabled accounts have their active sessions revoked and email/password sign-in is rejected. Identity and profile files are encrypted in PostgreSQL and served through authenticated, non-cacheable endpoints; accepted files are limited to 5 MB and checked against their content signatures.
