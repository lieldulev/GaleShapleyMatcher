export type LobbyId = string;
export type ServerId = string;
export type ClientId = string;

export interface Lobby {
    id: LobbyId;
    clients: ClientId[];      // The friends grouped together
    size: number;             // Usually clients.length
    preferences: ServerId[];  // Ranked servers (best to worst)
}

export interface Server {
    id: ServerId;
    capacity: number;         // Max number of individual clients it can hold
    preferences: LobbyId[];   // Ranked lobbies (best to worst)
}

export class GaleShapleyMatcher {
    /**
     * Executes the weighted many-to-one Gale-Shapley algorithm.
     */
    public static match(lobbies: Lobby[], servers: Server[]): Map<ServerId, Lobby[]> {
        // Track unassigned lobbies
        let unassignedLobbies: Lobby[] = [...lobbies];

        // Track how many proposals each lobby has made
        const proposalIndex = new Map<LobbyId, number>();
        lobbies.forEach(l => proposalIndex.set(l.id, 0));

        // State of current server assignments
        const serverAssignments = new Map<ServerId, Lobby[]>();
        servers.forEach(s => serverAssignments.set(s.id, []));

        // Helper to get server preference rank for a lobby (lower index = better)
        const getRank = (server: Server, lobbyId: LobbyId): number => {
            const index = server.preferences.indexOf(lobbyId);
            return index === -1 ? Infinity : index;
        };

        while (unassignedLobbies.length > 0) {
            const currentLobby = unassignedLobbies.shift()!;
            const currentProposals = proposalIndex.get(currentLobby.id)!;

            // If the lobby has exhausted its preference list, it remains unmatched
            if (currentProposals >= currentLobby.preferences.length) {
                continue;
            }

            // Propose to the next server on the lobby's list
            const targetServerId = currentLobby.preferences[currentProposals];
            proposalIndex.set(currentLobby.id, currentProposals + 1);

            const server = servers.find(s => s.id === targetServerId)!;
            const currentAssignedLobbies = serverAssignments.get(server.id)!;

            // Pool of all lobbies currently vying for this server
            const candidatePool = [...currentAssignedLobbies, currentLobby];

            // Sort the pool strictly by the server's preference
            candidatePool.sort((a, b) => getRank(server, a.id) - getRank(server, b.id));

            // Greedily accept lobbies based on preference until capacity is reached
            const newAssignments: Lobby[] = [];
            const evictedLobbies: Lobby[] = [];
            let usedCapacity = 0;

            for (const lobby of candidatePool) {
                if (usedCapacity + lobby.size <= server.capacity) {
                    newAssignments.push(lobby);
                    usedCapacity += lobby.size;
                } else {
                    evictedLobbies.push(lobby);
                }
            }

            // Update the server's state
            serverAssignments.set(server.id, newAssignments);

            // Any evicted or rejected lobbies go back into the unassigned queue
            for (const evicted of evictedLobbies) {
                unassignedLobbies.push(evicted);
            }
        }

        return serverAssignments;
    }
}
