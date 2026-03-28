import { subscriptionManager, signer, provider } from "./src/services/chain";
import { db } from "./src/db/client";
import { subscriptions } from "./src/db/schema";
import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

async function debug() {
    const all = await db.select().from(subscriptions);
    const s = all[all.length - 1]; 
    console.log(`Debugging Revert for: ${s.authId}`);

    const iface = new ethers.Interface([
        "function executePayment(bytes32 authId)"
    ]);
    const data = iface.encodeFunctionData("executePayment", [s.authId]);

    try {
        const result = await provider.call({
            to: await subscriptionManager.getAddress(),
            data: data,
            from: signer.address
        });
        console.log("Call result (raw):", result);
    } catch (error: any) {
        console.error("Call Reverted!");
        if (error.data) {
            console.error("Revert data:", error.data);
            try {
                const decoded = ethers.toUtf8String("0x" + error.data.slice(138));
                console.log("Decoded Message:", decoded);
            } catch (e) {}
        }
        console.error("Error full:", error);
    }
    process.exit(0);
}

debug();
