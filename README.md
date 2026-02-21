# GaleShapleyMatcher

A TypeScript implementation of the **weighted many-to-one Gale-Shapley algorithm**.

Reference: [Gonczarowski, Yannai A.; Friedgut, Ehud (April 2013). "Sisterhood in the Gale–Shapley matching algorithm"](https://www.combinatorics.org/ojs/index.php/eljc/article/view/v20i2p12/pdf)

This library is designed for distributed systems, multiplayer game matchmaking, and data-sharding architectures. It stably matches clients to servers based on mutual preferences while strictly adhering to server capacity limits and keeping grouped clients (lobbies) together.

## ✨ Features

* **Many-to-One Matching:** Assigns multiple clients to a single server/resource.
* **Lobby (Weighted) Support:** Treats groups of clients as a single atomic unit. A group of friends will never be split across multiple servers.
* **Strict Capacity Enforcement:** Servers will never exceed their defined maximum concurrent connections.
* **Stable Outcomes:** Guarantees that there is no lobby and server that would mutually prefer each other over their current assignments, eliminating connection thrashing.
* **Fully Typed:** Written in strict TypeScript for excellent IDE support and runtime safety.

## 🚀 Quick Start

To use the matcher, you need to define your `Lobbies` (the clients requesting connections) and your `Servers` (the resources with capacity limits). Both must provide a ranked array of preferences.

```typescript
import { Lobby, Server, GaleShapleyMatcher } from 'GaleShapleyMatcher';

// 1. Define Lobbies (Groups of clients)
const lobbies: Lobby[] = [
    { 
        id: "L1-Friends", 
        clients: ["Alice", "Bob", "Charlie"], 
        size: 3, 
        preferences: ["Server-US-East", "Server-US-West"] 
    },
    { 
        id: "L2-Solo", 
        clients: ["Dave"], 
        size: 1, 
        preferences: ["Server-US-East", "Server-US-West"] 
    }
];

// 2. Define Servers (Resources with capacity)
const servers: Server[] = [
    {
        id: "Server-US-East",
        capacity: 3,
        // Server prefers solo players
        preferences: ["L2-Solo", "L1-Friends"] 
    },
    {
        id: "Server-US-West",
        capacity: 5,
        // Server prefers larger groups
        preferences: ["L1-Friends", "L2-Solo"] 
    }
];

// 3. Execute the Match
const results = GaleShapleyMatcher.match(lobbies, servers);

// 4. Output
results.forEach((assignedLobbies, serverId) => {
    const clients = assignedLobbies.flatMap(l => l.clients);
    console.log(`${serverId} (Load: ${clients.length}):`, clients);
});

```

## 📖 API Reference

### `Lobby` Interface

Represents a client or a group of clients that must be routed together.

* `id: string` - Unique identifier for the lobby.
* `clients: string[]` - Array of client IDs contained within this lobby.
* `size: number` - The capacity weight of this lobby (usually `clients.length`).
* `preferences: string[]` - Ranked array of `ServerId`s, from most preferred (index 0) to least preferred.

### `Server` Interface

Represents a destination resource.

* `id: string` - Unique identifier for the server.
* `capacity: number` - The maximum total `size` of lobbies this server can accept.
* `preferences: string[]` - Ranked array of `LobbyId`s, from most preferred to least preferred.

### `GaleShapleyMatcher.match(lobbies, servers)`

* **Arguments:** Takes an array of `Lobby` objects and an array of `Server` objects.
* **Returns:** A `Map<string, Lobby[]>` where the key is the `ServerId` and the value is the array of `Lobby` objects successfully assigned to that server.

## 🧠 How it Works

This library modifies the classic Gale-Shapley algorithm to support varying weights.

1. Unassigned lobbies "propose" to their top-choice server.
2. Servers evaluate all proposals against their current load.
3. If a server exceeds capacity, it drops the least-preferred lobbies until it is back under its limit. Group size is calculated atomically (a lobby of size 3 is either fully accepted or fully rejected).
4. Dropped lobbies propose to their next choice. This loops until all lobbies are placed or have exhausted their preferences.

## 📄 License

MIT
