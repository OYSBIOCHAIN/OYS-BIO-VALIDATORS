# The complete guide

From nothing to a node, to your own RPC, to a validator that seals blocks. Commands are for Linux; for macOS and Windows see
[Run a node](https://docs.oys.bio/run-a-node).

| I want to | Go to | Permission |
| :-- | :-- | :-- |
| Keep my own copy of the chain | [1. Run a node](#1-run-a-node) | None, it is free |
| Give my wallet or app its own RPC | [2. Run an RPC node](#2-run-an-rpc-node) | None, it is free |
| Seal blocks and earn | [3. Apply as a validator](#3-apply-as-a-validator) | Every step from 3 to 8 |
| See if my node is healthy | [9. Watch your node](#9-watch-your-node) | None |

## 1. Run a node

You need Linux with 2 CPU cores, 4 GB RAM, a 50 GB SSD and a correct clock.

**Download and check**

```bash
VERSION=1.6.6        # the current release: docs.oys.bio/downloads
NET=mainnet          # or testnet
curl -fsSLO https://docs.oys.bio/downloads/$VERSION/oysbio-node-$VERSION-$NET.tar.gz
curl -fsSLO https://docs.oys.bio/downloads/$VERSION/oysbio-node-$VERSION-$NET.SHA256SUMS
sha256sum -c oysbio-node-$VERSION-$NET.SHA256SUMS --ignore-missing    # must say OK
tar -xzf oysbio-node-$VERSION-$NET.tar.gz && cd oysbio-node-$VERSION-$NET
```

**Configure.** Copy the example, then compare it with [examples/node.env](examples/node.env):

```bash
cp node.env.example node.env && sed -i "s/^NAT=.*/NAT=any/" node.env
```

**Load the chain.** A daily [snapshot](https://docs.oys.bio/snapshots) holds every block up to a recent safe block. Your node
executes and checks each one itself.

```bash
curl -fsSL https://docs.oys.bio/snapshots/$NET/latest.json -o latest.json
FILE=$(sed -n 's/.*"file": *"\([^"]*\)".*/\1/p' latest.json)
curl -fSLO https://docs.oys.bio/snapshots/$NET/$FILE
sha256sum $FILE               # must equal "sha256" in latest.json
./oysbio-node.sh import $FILE
```

**Start and look**

```bash
./oysbio-node.sh start        # Ctrl+C stops it cleanly
./oysbio-node.sh info         # in a second terminal: block, safe block, peers
```

> [!IMPORTANT]
> **Peers.** A node follows new blocks only through another node. The list of public seed nodes is
> [here](https://docs.oys.bio/snapshots#seed-nodes). While it is empty, `info` shows `peers: 0`: your node holds and checks the
> chain up to the snapshot and stops there, unless you know a node to put in `EXTRA_PEERS`.

**Keep it running.** [Run it as a service](https://docs.oys.bio/run-a-node) starts it after every reboot. Before each network
upgrade, install the new release: an old node stops at the first block it does not understand.

## 2. Run an RPC node

An RPC node is a normal node that also answers wallets and apps. It is free and needs no application or key.

1. Do everything in part 1, with `ROLE=rpc` in `node.env` ([examples/rpc.env](examples/rpc.env)):

   ```bash
   sed -i "s/^ROLE=.*/ROLE=rpc/" node.env
   ./oysbio-node.sh start
   ```

2. Test it on the same machine:

   ```bash
   curl -s http://127.0.0.1:8545 -H 'content-type: application/json' \
     -d '{"jsonrpc":"2.0","id":1,"method":"eth_blockNumber","params":[]}'
   ```

3. Use it in your wallet: network RPC `http://127.0.0.1:8545`, chain ID `69797`.

| | Mainnet | Testnet |
| :-- | :-- | :-- |
| Chain ID | 69797 | 69798 |
| HTTP | 127.0.0.1:8545 | 127.0.0.1:9545 |
| WebSocket | 127.0.0.1:8546 | 127.0.0.1:9546 |
| Peer-to-peer port | 30303 | 31303 |

**For other people too?** Leave the ports on `127.0.0.1`. Put nginx or Caddy in front with HTTPS, a rate limit and a request
size limit, and set `HTTP_VHOSTS` to your domain. Never run an RPC on the machine of a validator.

If you only need an address and not your own node: [Networks](https://docs.oys.bio/networks) lists the public RPC.

## 3. Apply as a validator

A validator needs permission. **The permission is not a key that OysBio sends you.** You make your keys on your own server and
they never leave it. OysBio adds your *public* key to a node release, and the validators vote for your address.

First read [the rules](README.md#the-rules). Then open the
[application form](https://github.com/OYSBIOCHAIN/OYS-BIO-VALIDATORS/issues/new?template=validator_application.yml) and wait for
the label `testnet trial`. Note the number of your issue, for example `12`.

## 4. Open the pull request

**Make the keys**, on the server that will be the validator. It needs 4 CPU cores, 8 GB RAM, a 100 GB SSD and a fixed public IP.
Use the **Testnet** package from part 1:

```bash
sed -i "s/^ROLE=.*/ROLE=validator/" node.env      # compare with examples/validator.env
./oysbio-node.sh init --validator                 # makes the validator key and the seal key
./oysbio-node.sh start
```

The log says `unauthorized signer` until the vote. That is normal.

**Back up now, offline and encrypted:** `data/keystore/`, `data/password.txt` and `data/pqseal.key`. Never start the same key on
two machines: that can split the chain.

**Prove that the key is yours.** In a second terminal, in the same folder, fill in the first five lines and run it all. It
writes `application.json`, which holds only public data.

```bash
GITHUB=your-github-name
ORG="Your organization"
COUNTRY="Your country"
WEBSITE="https://your-website.example"
ISSUE=12                       # the number of your application issue

ADDRESS=$(ls data/keystore | sed 's/.*--/0x/')
SEALPUB=$(grep -o '"publicKey": "0x[0-9a-f]*' data/pqseal.pub.json | cut -d'"' -f4)
SEALID=$(grep -o '"publicKeyId": "0x[0-9a-f]*' data/pqseal.pub.json | cut -d'"' -f4)
TEXT="OysBio validator application | testnet | $GITHUB | $ADDRESS | $SEALID"
SIGNATURE=$(bin/oysbio-linux-amd64 attach --exec "eth.sign('$ADDRESS', web3.toHex('$TEXT'))" data/oysbio.ipc | tr -d '"')

cat > application.json <<END
{
  "network": "testnet",
  "organization": "$ORG",
  "country": "$COUNTRY",
  "website": "$WEBSITE",
  "github": "$GITHUB",
  "application": $ISSUE,
  "address": "$ADDRESS",
  "sealPublicKey": "$SEALPUB",
  "sealKeyId": "$SEALID",
  "signature": "$SIGNATURE"
}
END
```

**Open the pull request** in the browser: copy the text of `application.json`, choose **Add file > Create new file** in this
repository, name it `applications/testnet/<your-organization>.json`, paste, and choose **Propose changes**.

**The check** answers within a few minutes, at the bottom of the pull request. It is red when:

- a field is missing or wrong, or another file was changed too;
- the signature was not made by your validator key for your GitHub name;
- the address, seal key, website or organization is already in another application;
- there is an IP address, an enode or something that looks like a secret key in the file.

Correct the file in the same pull request and it runs again. A green check is only the start: people do the rest.

> [!CAUTION]
> A pull request is public the moment you open it, and the check can only warn afterwards. If a private key was in it, that key is
> lost: make a new one and follow [SECURITY.md](SECURITY.md).

## 5. The private part

OysBio tells you on the pull request which `oys.bio` address to write to. You send there:

- papers that show who you are, and the signed partner agreement;
- the fixed IP address and the enode of your node (`./oysbio-node.sh info`), and of your sentry nodes;
- the name and phone number of the person who answers at night.

OysBio never asks for a private key, a password or a recovery phrase, and never sends you a key.

## 6. The trial

Your Testnet node runs for 30 days in a row and must be online at least 95% of that time. We count from the day we have its enode
and our node can reach it. During the trial we also ask you once to restart it and to install an update.

Meanwhile, set up what a validator needs:

- two [sentry nodes](https://docs.oys.bio/sentry) in front, so the validator is not on the open internet;
- a firewall that lets in only your sentries, the other validators, and SSH from your own addresses;
- an alarm for: no new block for two minutes, no peers, disk 80% full, clock wrong.

## 7. The decision and the vote

1. Two people of the OysBio team check everything. Both must agree; then the pull request is merged and gets the label `accepted`.
2. You place the bond of 1,000,000 tOYS in the staking contract. The faucet cannot give that much: OysBio sends it for the Testnet.
   tOYS has no value.
3. OysBio publishes a node release with your public seal key, and every node installs it.
4. The current validators vote for your address. More than half must agree. Watch it with `./oysbio-node.sh votes`.
5. Your node starts sealing by itself. `./oysbio-node.sh info` says `validator, sealing blocks`, and the
   [explorer](https://explorer-testnet.oys.bio/validators) shows it with its first block.

## 8. While you are a validator

| Task | Command |
| :-- | :-- |
| Status | `./oysbio-node.sh info` |
| Validators and open votes | `./oysbio-node.sh votes` |
| Vote for another validator | `./oysbio-node.sh vote add 0x...` or `vote remove 0x...` |
| Stop sealing when OysBio asks | `./oysbio-node.sh halt "reason"` |
| Seal again | `./oysbio-node.sh resume` |

- **Restart or update:** halt, stop, update, start, look at `info`, and resume right after a new block of another validator.
- **New IP address or server:** tell OysBio in private *before* you change it. Read
  [Moving to a new server](https://docs.oys.bio/validators) first: the lock file matters.
- **A key may have leaked:** write to [security@oys.bio](mailto:security@oys.bio) at once. The validators vote the old address out.
- **Leaving:** ask to leave when your lock has ended. The bond can be withdrawn 21 days later.

## 9. Watch your node

| What | Where |
| :-- | :-- |
| Any node: block, safe block, peers | `./oysbio-node.sh info` on your server |
| Any node: live log | `journalctl -u oysbio-node-mainnet -f` (Testnet: `oysbio-node-testnet`), when it runs as a service |
| RPC node: does it answer | The `curl` test in [part 2](#2-run-an-rpc-node) |
| Validators: blocks sealed, last seen, open votes | [Mainnet](https://explorer.oys.bio/validators) and [Testnet](https://explorer-testnet.oys.bio/validators) explorer |
| The network and the OysBio services | [status.oys.bio](https://status.oys.bio) |

A normal node or RPC node is **not** listed on the explorer: only you see it, on your own server. A validator is listed from its
first block.

**A simple alarm.** Save this as `watch.sh` in the package folder and let cron run it every minute. Put your own mail or chat
command in the place of `echo`:

```bash
#!/usr/bin/env bash
cd "$(dirname "$0")"
AGE=$(./oysbio-node.sh info 2>/dev/null | sed -n 's/^block .*(\([0-9]*\) s ago).*/\1/p')
DISK=$(df --output=pcent . | tail -1 | tr -dc 0-9)
[ "${AGE:-9999}" -lt 120 ] || echo "ALARM: no new block for ${AGE:-many} seconds, or the node is down"
[ "$DISK" -lt 80 ] || echo "ALARM: disk $DISK% full"
```

## When something does not work

| You see | What to do |
| :-- | :-- |
| `peers: 0` | See the note on peers in part 1. A firewall must allow outgoing connections |
| `unauthorized signer` | Normal for a validator before the vote |
| `Run: ... init` | The data folder is missing: run `init` first, with `--validator` for a validator |
| `the node is not running` | Start it in another terminal, or look at the log of the service |
| The signature stays empty | The node must run with `ROLE=validator` while you make the file |
| The check says `signature` | The GitHub name in the file must be exactly the one you signed with |

Something else: [report it](https://github.com/OYSBIOCHAIN/OYS-BIO-CHAIN/issues/new/choose) or read
[Troubleshooting](https://docs.oys.bio/run-a-node).
