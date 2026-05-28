import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server";
import { registerSearchStations } from "./tools/search-stations.js";
import { registerSearchConnections } from "./tools/search-connections.js";
import { registerGetLiveboard } from "./tools/get-liveboard.js";
import { registerGetVehicle } from "./tools/get-vehicle.js";
import { registerGetDisturbances } from "./tools/get-disturbances.js";
import { registerGetComposition } from "./tools/get-composition.js";

async function main() {
  const server = new McpServer({
    name: "iRail-MCP",
    version: "1.0.0",
  });

  registerSearchStations(server);
  registerSearchConnections(server);
  registerGetLiveboard(server);
  registerGetVehicle(server);
  registerGetDisturbances(server);
  registerGetComposition(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
