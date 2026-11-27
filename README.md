# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/nindafahila/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/nindafahila/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run: The Great Thanksgiving Escape** — a side-scrolling escape game. You are a turkey on Thanksgiving morning, and the farmer is coming with his carving knife. Sprint through the farmyard, the barn and the kitchen — jump fences and hay bales, duck under hanging lanterns and pots, dodge the farmer's thrown knives and the oven's flame jets, hide in haystacks when he gets too close, and reach the forest gate 1,500 metres away before dinner.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

The game runs from static files in `game/` with no network requests. Screenshots in `screenshots/` are renders of the game's own demo scenes (`?shot=title|farm|kitchen|escape`).

## How to play

- **→ / ←** — speed up & slow down (slowing down lets the farmer catch up!)
- **SPACE / ↑** — jump
- **↓** — duck under hanging things, or hide in a haystack
- **P** — pause · **M** — sound · **ENTER / click** — start & restart

Collect corn (+10), golden feathers (+50) and pumpkin pie (+25, restores a life). You have 3 lives: every stumble lets the farmer close in, and if he grabs you, you're Thanksgiving dinner. Three stages grow faster and denser — farmyard, barn, kitchen — with thrown carving knives from the barn on and oven flames in the kitchen.

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
