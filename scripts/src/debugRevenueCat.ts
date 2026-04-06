import { getUncachableRevenueCatClient } from "./revenueCatClient";
import { listProjects } from "@replit/revenuecat-sdk";

async function main() {
  console.log("Testing RevenueCat API connection...");
  const client = await getUncachableRevenueCatClient();
  const result = await listProjects({ client, query: { limit: 5 } });
  console.log("Result:", JSON.stringify(result, null, 2));
}

main().catch(console.error);
