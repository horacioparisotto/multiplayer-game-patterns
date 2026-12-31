# multiplayer-game-patterns

[![CI](https://github.com/horacioparisotto/multiplayer-game-patterns/actions/workflows/ci.yml/badge.svg)](https://github.com/horacioparisotto/multiplayer-game-patterns/actions/workflows/ci.yml)

![multiplayer-game-patterns: patterns behind Solhaven Saga, a real-time multiplayer browser RPG.](docs/banner.png)

The ideas behind [Solhaven Saga](https://solhaven-saga.vercel.app/?guest), a multiplayer RPG I built to learn a stack I did not know: Phaser 3 for the game, Colyseus over WebSockets for the shared world, and what it takes for a server to stop trusting its clients.

The game's own code is private. These are six of its problems, **rewritten from scratch and simplified** as small TypeScript modules with tests.

```mermaid
flowchart LR
  subgraph Browser
    G[Game loop] <--> B[(UI bridge)]
    B <--> U[React interface]
  end
  subgraph Server
    T[Fixed tick] --> M[Monster AI and paths]
    C[Checks: movement, saves] --> W[(World and accounts)]
    M --> W
  end
  G -- inputs --> C
  W -- state --> G
```

Write-up: [Making a browser game server-authoritative, one field at a time](https://horacioparisotto.com/blog/server-authoritative-browser-game.html)

## The patterns

| Problem | File | The idea |
| --- | --- | --- |
| Timers are not exact | [`fixedStep.ts`](src/fixedStep.ts) | Advance the world in equal steps, keep the remainder, drop the backlog after a stall. |
| Clients can teleport | [`movementGuard.ts`](src/movementGuard.ts) | Accept a position only if it was reachable in the time that passed, and cap how much time silence can bank. |
| Clients can invent loot | [`saveLedger.ts`](src/saveLedger.ts) | Record what the server saw earned and trim any save that claims more. |
| AI that is hard to test | [`monsterBrain.ts`](src/monsterBrain.ts) | Behaviour as a pure function of mood and senses, with a leash that does not flicker. |
| Monsters stuck on trees | [`pathfinding.ts`](src/pathfinding.ts) | A* without corner cutting, with a cap on the work per search. |
| UI that costs frames | [`uiBridge.ts`](src/uiBridge.ts) | The loop writes freely; the interface hears only about the slice it watches. |

## What I learned

- **Networking is mostly about doubt.** The first version worked by believing the browser. Making it playable by strangers meant deciding, field by field, what the server checks.
- **Feel and authority pull against each other.** Moving on the client feels instant; checking on the server keeps it fair. A speed budget was a middle ground, not the end state: the game has since moved health, death, mana, walls and map changes to the server.
- **Pure functions pay off in games too.** The rules that live outside the rendering engine are the ones that are easy to test and change.

## Run it

```bash
npm ci
npm test         # no network, no game assets
npm run typecheck
```

![Every test passing locally; the same suite runs in CI on each push.](docs/tests.png)

## What this is not

It is not the game. There is no renderer, networking layer, content or art here.

## License

MIT. See [LICENSE](LICENSE).

---

Horacio Parisotto · Senior / Lead Full-Stack, Search & AI Engineer · [Portfolio](https://horacioparisotto.com/) · [LinkedIn](https://www.linkedin.com/in/horacioparisotto/)
