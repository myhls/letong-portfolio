# Portfolio Vault Auth

This is the free Cloudflare Workers deployment of the MIT-licensed
[Sveltia CMS Additions](https://github.com/sveltia/sveltia-cms-additions)
service.

It provides:

- Sveltia CMS accounts without requiring every viewer to have GitHub
- `Admin`, `Editor`, and `Viewer` roles
- read-only access for viewers
- comments through the CMS conversation panel
- immediate token revocation when a role changes or an account is disabled
- private GitHub repository access through a GitHub App

The notes themselves remain in `myhls/interview-vault`. They are fetched
directly from GitHub by the authenticated browser and do not pass through this
Worker.

## Deploy

The upstream `@sveltia/cms-additions` package currently declares Node.js 26
or newer. Use a Node.js 26 environment for the normal deployment path; the
repository's local Node.js 24 setup was only used for a successful Wrangler
dry-run.

1. Create a Cloudflare account.
2. Create `ADMIN_SECRET` with at least 32 random characters.
3. Run `npm install`.
4. Run `npx wrangler login`.
5. Run `npx wrangler secret put ADMIN_SECRET`.
6. Run `npm run deploy`.
7. Copy the deployed `workers.dev` URL.
8. Replace `REPLACE_ME` in `../site/vault/config.yml` with the account subdomain.

The first-run setup wizard then connects the Worker to the private
`myhls/interview-vault` repository and creates its GitHub App.

Do not commit `.dev.vars`, the Cloudflare API token or the GitHub App secret.
