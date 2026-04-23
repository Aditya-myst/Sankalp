import { createThirdwebClient, getContract } from "thirdweb";
import { defineChain } from "thirdweb/chains";

// Replace with actual Client ID from Thirdweb dashboard
const CLIENT_ID = process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID || "dummy-client-id";

export const client = createThirdwebClient({
  clientId: CLIENT_ID,
});

// Polygon Amoy (successor to Mumbai)
export const chain = defineChain(80002);

/**
 * Hash a goal string using SHA-256 (browser-safe)
 */
export async function hashGoal(goalText: string, amount: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(goalText + amount + Date.now());
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return '0x' + hashHex;
}

/**
 * Mock function to represent contract interaction
 * In a real app, this would use sendTransaction from thirdweb
 */
export async function commitGoalToChain(goalHash: string) {
  console.log("Committing goal hash to Polygon Amoy:", goalHash);
  // Simulated delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  return {
    success: true,
    txHash: "0x" + Math.random().toString(16).slice(2),
    explorerLink: `https://amoy.polygonscan.com/tx/0x...`
  };
}
