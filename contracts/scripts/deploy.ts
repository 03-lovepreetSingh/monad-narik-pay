import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  const treasury = process.env.TREASURY_WALLET || deployer.address;
  console.log("Treasury wallet set to:", treasury);

  // 1. Deploy PaymentGateway
  const PaymentGateway = await ethers.getContractFactory("PaymentGateway");
  const gateway = await PaymentGateway.deploy(treasury);
  await gateway.waitForDeployment();
  const gatewayAddress = await gateway.getAddress();
  console.log("PaymentGateway deployed to:", gatewayAddress);

  // 2. Deploy SubscriptionManager
  const SubscriptionManager = await ethers.getContractFactory("SubscriptionManager");
  const manager = await SubscriptionManager.deploy(treasury);
  await manager.waitForDeployment();
  const managerAddress = await manager.getAddress();
  console.log("SubscriptionManager deployed to:", managerAddress);

  // 3. Deploy Mock USDC & USDT
  const MockERC20 = await ethers.getContractFactory("MockERC20");
  
  const usdc = await MockERC20.deploy("Mock USDC", "USDC");
  await usdc.waitForDeployment();
  const usdcAddress = await usdc.getAddress();
  console.log("Mock USDC deployed to:", usdcAddress);

  const usdt = await MockERC20.deploy("Mock USDT", "USDT");
  await usdt.waitForDeployment();
  const usdtAddress = await usdt.getAddress();
  console.log("Mock USDT deployed to:", usdtAddress);

  // 4. Register tokens in PaymentGateway
  await gateway.addToken(usdcAddress);
  await gateway.addToken(usdtAddress);
  console.log("Tokens registered in PaymentGateway");

  // Save deployments
  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const deploymentData = {
    network: "monad-testnet",
    paymentGateway: gatewayAddress,
    subscriptionManager: managerAddress,
    mockUsdc: usdcAddress,
    mockUsdt: usdtAddress,
    treasury: treasury,
    timestamp: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(deploymentsDir, "monad-testnet.json"),
    JSON.stringify(deploymentData, null, 2)
  );
  console.log("Deployment data saved to deployments/monad-testnet.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
