# Security policy

## Reporting a vulnerability

Please report security issues privately, in one of these ways:

- Email: [security@oys.bio](mailto:security@oys.bio)
- GitHub's private vulnerability reporting for this repository (**Security** tab, **Report a vulnerability**)

Do not open a public issue about it. Test only on the Testnet (chain ID 69798) or on a local chain; do not attack the
Mainnet, other people's servers or the public endpoints.

You will receive an answer by email, or in the report itself on GitHub. There is no bug bounty programme at this time.

## You posted a secret in an application

Editing the issue is not enough: GitHub keeps the old text, and others may have copied it.

- **Private key, seal key, password or recovery phrase:** treat it as stolen. Stop using it, make a new one on the
  server, and move any coins away.
- **Server address or enode:** change it if you can, and close every port that does not have to be open.

Then write to [security@oys.bio](mailto:security@oys.bio), without repeating the secret, so that we can remove the
issue.

Issues in the node, the contracts or the networks belong to
[OYS-BIO-CHAIN](https://github.com/OYSBIOCHAIN/OYS-BIO-CHAIN/blob/main/SECURITY.md).
