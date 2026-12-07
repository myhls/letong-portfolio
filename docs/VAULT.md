# Private Interview Vault

The private vault is deliberately separate from the public portfolio build.

## Data boundary

- Public site source: `myhls/letong-portfolio`
- Public deployed URL: `https://myhls.github.io/letong-portfolio/`
- Private content repository: `myhls/interview-vault`
- Public vault entry: `https://myhls.github.io/letong-portfolio/vault/`
- Authentication Worker: `https://portfolio-vault-auth.portfolio-vault-auth.workers.dev`

The public repository contains only the CMS application and its configuration.
It must never contain interview questions, answers, attachments or access
tokens. The private repository contains `records/` and `attachments/`.

## Access model

Sveltia CMS Additions provides three roles:

| Role | Access |
|---|---|
| Admin | Read/write content and manage users/settings |
| Editor | Read/write content and assets |
| Viewer | Read-only content plus comments |

The owner should be the only Admin. Invited reviewers should use Viewer by
default. Editor is only for people who need to maintain records.

There is currently no per-record visibility. Anyone with Viewer access can see
all content in the private repository. Keep material that must never be shared
in a separate private repository.

## Account setup

The Worker supports username/password accounts, links sent by email and Git
host sign-in. The initial implementation should use username/password accounts
created from the Administration page. Email sign-in should only be enabled after
a custom email provider is configured.

## Security checklist

- Keep the private repository private.
- Never commit `.dev.vars`, `ADMIN_SECRET` or OAuth credentials.
- Keep the CMS runtime self-hosted and pinned in `site/vendor/sveltia-cms/`.
- Do not add analytics or third-party scripts to `site/vault/`.
- Use a unique, long password for the first Admin account.
- Enable two-factor authentication on the GitHub account that owns the
  private repository.
- Revoke a Viewer or Editor immediately when consent is withdrawn.
- Back up `records/` and `attachments/` through normal Git history and periodic
  encrypted exports.

## First deployment

1. Deploy `vault-service/` to Cloudflare Workers.
2. Set `ADMIN_SECRET` as a Worker secret and keep it in a password manager.
3. Keep the deployed Worker URL in `site/vault/config.yml`.
4. Open `/vault/`, run the first-run wizard and connect
   `myhls/interview-vault`.
5. Install the generated GitHub App only on that private repository.
6. Create the owner's Admin account.
7. Add approved reviewers as Viewer accounts.
8. Open `/vault/` in a new browser session and verify that Viewer controls are
   read-only.

## Current deployment state

- The Cloudflare Worker is deployed on the Workers Free plan.
- `myhls.github.io` is the only allowed browser origin.
- The first Admin account has been created.
- The GitHub App is connected to `myhls/interview-vault`.
- Admin and Viewer login flows have been verified.
- Admin write access was verified with a temporary record and cleaned up.
- A temporary Viewer account was tested and removed; only the owner Admin remains.
