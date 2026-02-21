import { Lobby, Server, GaleShapleyMatcher } from './GaleShapleyMatcher';

/*
  What happens in this specific example?

  - L1-Friends proposes to US-East. It is tentatively accepted (Size 3 takes up the full capacity).
  - L2-Solo proposes to US-East. The server looks at its preferences. It prefers L2-Solo over L1-Friends. It takes L2-Solo (Size 1). It now only has a capacity of 2 left. L1-Friends (Size 3) no longer fits, so the entire friend group is evicted.
  - L3-Solo proposes to US-East. It is accepted, bringing US-East's load to 2/3.
  - L1-Friends (now unmatched) proposes to its next choice, US-West. It is accepted.

  Output:

  --- Server Assignments ---
  Server-US-East (Load: 2): [ 'Dave', 'Eve' ]
  Server-US-West (Load: 3): [ 'Alice', 'Bob', 'Charlie' ]

*/



// 1. Define Lobbies (Clients)
// Lobby 1 is a group of 3 friends. Lobbies 2 and 3 are solo clients.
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
    },
    {
        id: "L3-Solo",
        clients: ["Eve"],
        size: 1,
        preferences: ["Server-US-East", "Server-US-West"]
    }
];

// 2. Define Servers
// Server-US-East is highly desired by everyone, but only has capacity for 3.
const servers: Server[] = [
    {
        id: "Server-US-East",
        capacity: 3,
        // The server prefers solo players first, perhaps due to matchmaking rating (MMR)
        preferences: ["L2-Solo", "L3-Solo", "L1-Friends"]
    },
    {
        id: "Server-US-West",
        capacity: 5,
        // West server prefers the big group of friends
        preferences: ["L1-Friends", "L2-Solo", "L3-Solo"]
    }
];

// 3. Execute the Matching
const results = GaleShapleyMatcher.match(lobbies, servers);

// 4. Output the Results
console.log("--- Server Assignments ---");
results.forEach((assignedLobbies, serverId) => {
    const clients = assignedLobbies.flatMap(l => l.clients);
    console.log(`${serverId} (Load: ${clients.length}):`, clients);
});
