<p align="center">
  <a href="https://oys.bio/validators"><img src=".github/assets/oysbio-validators-github-banner.png" alt="Run a node, free for everyone. Apply to run a validator." width="100%"></a>
</p>

<h3 align="center">$OYS - Powering a healthier world</h3>

<p align="center">
  <a href="https://docs.oys.bio/downloads"><img src=".github/assets/pill-downloads.png" alt="Downloads" height="40"></a>&nbsp;
  <a href="https://docs.oys.bio/run-a-node"><img src=".github/assets/pill-runanode.png" alt="Run a node" height="40"></a>&nbsp;
  <a href="https://explorer.oys.bio"><img src=".github/assets/pill-explorer.png" alt="Explorer" height="40"></a>&nbsp;
  <a href="https://status.oys.bio"><img src=".github/assets/pill-status.png" alt="Status" height="40"></a>
</p>

<br>

## Running a node is free and open to everyone

No application, no stake, no fee to OysBio. The software is open source. You only pay for your own computer or server
and your internet. A node checks every block for you and gives you your own access to the chain. It earns no reward.

You need 2 CPU cores, 4 GB RAM and a 50 GB SSD. On Linux:

```bash
VERSION=1.6.6        # the current release: docs.oys.bio/downloads
NET=mainnet          # or testnet
curl -fsSLO https://docs.oys.bio/downloads/$VERSION/oysbio-node-$VERSION-$NET.tar.gz
curl -fsSLO https://docs.oys.bio/downloads/$VERSION/oysbio-node-$VERSION-$NET.SHA256SUMS
sha256sum -c oysbio-node-$VERSION-$NET.SHA256SUMS --ignore-missing    # must say OK

tar -xzf oysbio-node-$VERSION-$NET.tar.gz && cd oysbio-node-$VERSION-$NET
cp node.env.example node.env && sed -i "s/^NAT=.*/NAT=any/" node.env
./oysbio-node.sh init             # data folder with the first block
./oysbio-node.sh start            # Ctrl+C stops it cleanly
./oysbio-node.sh info             # in a second terminal: block, safe block, peers
```

Want your own RPC for a wallet or an app? Set `ROLE=rpc` in `node.env` before the start; that is free too. Every step, also
the snapshot and the RPC, is in the **[complete guide](GUIDE.md)**.

> [!NOTE]
> A node needs another node to get new blocks from. While the list of
> [public seed nodes](https://docs.oys.bio/snapshots#seed-nodes) is empty, start from a snapshot: your node checks the chain up to
> that block and waits there until it has a peer.

**Only a validator needs an application.** The rest of this page is about that.

## What a validator does

A validator seals the blocks of [OysBio Chain](https://oys.bio): it puts transactions into a block, signs it, and
confirms the blocks of the others. A new validator joins only when more than half of the current validators vote for it.

| | Node | Validator |
| :-- | :-- | :-- |
| **What it does** | Checks every block | Checks every block, and seals new ones |
| **Who can run it** | Anyone | An accepted partner, after a check, a trial of 30 days and a vote |
| **Cost** | Your own machine and internet | The same, and a locked bond of 1,000,000 OYS (Testnet: tOYS, no value) |
| **Reward** | None | A target rate on the bond, from the reward pool, not guaranteed |
| **Start** | The commands above | The [application form](https://github.com/OYSBIOCHAIN/OYS-BIO-VALIDATORS/issues/new?template=validator_application.yml) |

The target rates are 15% a year for a lock of 6 months, 17% for 1 year and 20% for 3 years. That is the whole reward: 75% of
it is for the validator (11.25%, 12.75% and 15%) and 25% goes to GHAI, the Global Health Access Initiative. They can change for the
future, and on the Mainnet rewards are paid from month 19 after the listing. More on
[oys.bio/validators](https://oys.bio/validators).

> [!IMPORTANT]
> Applications are for the **Testnet** today. The Mainnet is not open yet: staking there opens after an external audit
> of the staking contract, commissioned once funding is available.

## What a validator needs

- **A server you control:** Linux (amd64), 4 CPU cores, 8 GB RAM, 100 GB SSD, a fixed public IP and a synchronised clock.
- **Quiet and closed:** SSH with keys only, no public RPC and no other public services on that machine.
- **Your own keys:** made on the server, never copied to a second machine, with an encrypted backup offline.
- **People:** someone who can act within the hour when the OysBio team asks for a halt.
- **An organization** that can show who it is and sign a partner agreement.

## The rules

All of them count. If one is missing, the application waits or is declined.

| | Rule |
| :-- | :-- |
| **1. Known** | A real organization with a website. OysBio checks who you are and you sign a partner agreement |
| **2. One each** | One organization runs one validator |
| **3. Proven key** | You make the keys on your own server and sign with them. A key from someone else is refused |
| **4. Trial** | Your Testnet node runs 30 days in a row and is online at least 95% of the time |
| **5. Fixed address** | A fixed public IP, given to OysBio in private. Tell us before it changes |
| **6. Two yeses** | Two people of the OysBio team must agree, not one |
| **7. Bond** | 1,000,000 OYS locked in the staking contract (Testnet: tOYS, no value) |
| **8. Vote** | More than half of the current validators vote for you, on the chain |
| **9. Stay online** | Below 95% in 30 days you get a warning and 7 days to repair it. After that the validators can vote you out. Rewards can stop while the node is down |

## How to become one

```mermaid
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#0c5f5a", "primaryTextColor": "#f3f7ee", "primaryBorderColor": "#072e2b", "lineColor": "#687c74", "edgeLabelBackground": "#f3f7ee", "tertiaryTextColor": "#072e2b", "fontSize": "14px"}}}%%
flowchart LR
  A["Application<br/>issue"] --> B["Pull request<br/>with public keys"]
  B --> C["Automatic<br/>check"]
  C --> D["30 days<br/>on the Testnet"]
  D --> E["Two people<br/>decide"]
  E --> F["The validators<br/>vote"]
  F --> G["Your node<br/>seals blocks"]
  style G fill:#b9f055,color:#072e2b,stroke:#7fb12c
```

| Step | Who | Where |
| :-- | :-- | :-- |
| 1. Open the [application form](https://github.com/OYSBIOCHAIN/OYS-BIO-VALIDATORS/issues/new?template=validator_application.yml) | You | Public issue |
| 2. Make your keys and [open a pull request](GUIDE.md#4-open-the-pull-request) with the public ones | You | Your server, then GitHub |
| 3. The file is checked: complete, signed by your key, not used twice, nothing secret in it | Automatic | Pull request |
| 4. Send papers, IP address and enode | You | In private |
| 5. Trial of 30 days | Your node | Testnet |
| 6. Two people decide, and the pull request is merged | OysBio | GitHub |
| 7. A node release gets your public key, then the validators vote | OysBio and the validators | On the chain |
| 8. Your node starts sealing by itself | Automatic | Your server |

**The permission is not a key.** OysBio never makes a key for you and never sends you one. A merged pull request alone does not
make you a validator either: without the release and the vote your node cannot seal.

The Testnet and the Mainnet are separate, each with its own keys and its own vote.

A label on the issue shows where it stands:

| Label | Meaning |
| :-- | :-- |
| `received` | It waits for a first reading |
| `questions` | We asked something and wait for your answer |
| `testnet trial` | You can open the pull request; then your node is watched for 30 days |
| `accepted` | OysBio has accepted the operator; the vote can start |
| `declined` | Not this time; the reason is on the issue |

## What stays private

| Public, on the issue | Later, in private | Never, to anyone |
| :-- | :-- | :-- |
| Name, country and website | Papers that show who you are | Private keys and seal keys |
| Your reason and your experience | The partner agreement | Passwords |
| Hardware, provider, region, and the public keys | The enode and IP address of the server | Recovery phrases |

OysBio arranges the private part on your issue. Do not send papers to someone who writes to you first, and never give
anyone a private key or a recovery phrase, also not in the name of OysBio.

## Examples

| File | For |
| :-- | :-- |
| [node.env](examples/node.env) | A normal node. No application needed |
| [rpc.env](examples/rpc.env) | A node with your own RPC. No application needed |
| [validator.env](examples/validator.env) | A validator behind two sentry nodes |
| [validator-application.json](examples/validator-application.json) | The file for the pull request, complete and correctly signed |

<details>
<summary><b>The application issue, filled in (made-up organization)</b></summary>

<br>

> **Example.** Harbourfern Laboratory Cooperative is made up. The names, links and dates below are invented.

**Title:** Validator application: Harbourfern Laboratory Cooperative

### Organization

Harbourfern Laboratory Cooperative, Portugal, `https://harbourfern.example`

### Why do you want to run a validator?

We are a cooperative of small medical laboratories. Our members already share machines and staff, and we want to help run
the network that we plan to build on, instead of only using it. We know that rewards are a target and not guaranteed, and
the bond is not money we need for our daily work.

### Experience

- We run the servers of our members since 2021: 14 Linux machines in two data centres, with a team of three.
- We run a full node of a public EVM network since 2024. It was down for 40 minutes in the last twelve months, all of it
  planned.
- Our public status page: `https://status.harbourfern.example`
- We have not run a validator before. We want to learn it on the Testnet.

### Planned setup

- Server: dedicated, 8 CPU cores, 16 GB RAM, 500 GB SSD, fixed public IP, clock kept by chrony.
- Hosting: a data centre in the Lisbon region. Two smaller servers with another provider, in Spain, stand in front as
  sentry nodes.
- Access: SSH with hardware keys only. No RPC and nothing else on the validator.
- Monitoring: an alarm when the node is more than two minutes behind, has no peers, or its disk is 80% full.
- On call: two administrators in weekly turns, day and night; someone acts within the hour.
- Keys: made on the server, with one encrypted backup offline in a safe.

### Testnet node

Not started yet. The server is ready, and we will make the keys on it after the first answer.

### Please confirm

- [x] I read the README. Reward rates are targets from a reward pool, not guaranteed.
- [x] I understand that an application is not an approval, and that OysBio checks the operator before any vote.
- [x] I wrote no secrets, server addresses or personal documents here.

<br>

**Why it is a good one:** it says openly what is missing, gives numbers, names who answers at night, and holds no IP
address, enode or key.

</details>

## Questions

<details>
<summary><b>Do I earn something with a normal node?</b></summary>

<br>

No. It checks the chain for you and gives you your own RPC, for free. It earns no reward.

</details>

<details>
<summary><b>Can I apply as a private person?</b></summary>

<br>

A validator is run by a partner that OysBio can check and sign an agreement with, so please apply as an organization. As a
person you can run a node today.

</details>

<details>
<summary><b>How do I get the bond on the Testnet?</b></summary>

<br>

The faucet gives 1 tOYS once every 7 days, for gas; far less than a bond. Say on your issue that you are ready for the bond, and
OysBio answers there. tOYS has no value.

</details>

<details>
<summary><b>What happens to my bond if I am not accepted?</b></summary>

<br>

It comes back at once. If you are accepted and later want to leave: after your lock ends, you ask to leave and withdraw 21
days later. Only a slash for misconduct can take from a bond, and only through a public 48-hour timelock.

</details>

<details>
<summary><b>Are the rewards guaranteed?</b></summary>

<br>

No. The rates are targets, paid from a reward pool; the chain creates no new coins for them. What the pool cannot pay
stays owed until it is funded, and nobody can promise a price of OYS.

</details>

<details>
<summary><b>I wrote something secret in my issue. What now?</b></summary>

<br>

Treat it as public: replace the key or the password at once, then follow [SECURITY.md](SECURITY.md).

</details>

## Guides and links

| Guide | What you find there |
| :-- | :-- |
| **[The complete guide](GUIDE.md)** | Node, RPC, keys, pull request, trial, vote and daily work, step by step |
| [Run a node](https://docs.oys.bio/run-a-node) | Install on Linux, macOS or Windows, run it as a service, fix common problems |
| [Downloads](https://docs.oys.bio/downloads) | The current release with its checksums |
| [Snapshots](https://docs.oys.bio/snapshots) | Start from a daily copy of the chain instead of the first block |
| [Run a validator](https://docs.oys.bio/validators) | Keys, sync, the vote, daily work and a security checklist |
| [Sentry nodes](https://docs.oys.bio/sentry) | Keep the validator hidden behind other nodes |
| [Networks](https://docs.oys.bio/networks) | Chain IDs, RPC addresses and explorers of both networks |
| [Test coins](https://docs.oys.bio/testnet-coins) | A little tOYS for gas, from the [faucet](https://faucet.oys.bio) |
| [How the chain works](https://docs.oys.bio/how-it-works) | Blocks, seals and finality in plain words |

**See it live:** [validators on the Mainnet](https://explorer.oys.bio/validators) ·
[validators on the Testnet](https://explorer-testnet.oys.bio/validators) ·
[status](https://status.oys.bio) · [staking](https://oys.bio/validators) ·
[the application in short](https://oys.bio/validator-application)

**Source and help:** [OYS-BIO-CHAIN](https://github.com/OYSBIOCHAIN/OYS-BIO-CHAIN) (the node and its releases) ·
[report a bug](https://github.com/OYSBIOCHAIN/OYS-BIO-CHAIN/issues/new/choose) ·
[report a security problem](SECURITY.md)

The texts here are under the [MIT licence](LICENSE).

<br>

<p align="center">
  <a href="https://oys.bio">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/oys-bio-chain-symbol-on-dark-256.png">
      <img src=".github/assets/oys-bio-chain-symbol-on-light-256.png" alt="OYS BIO CHAIN" width="64">
    </picture>
  </a>
  <br>
  <sub><a href="https://oys.bio">oys.bio</a> · <a href="https://explorer.oys.bio">explorer.oys.bio</a> · <a href="https://docs.oys.bio">docs.oys.bio</a></sub>
</p>
