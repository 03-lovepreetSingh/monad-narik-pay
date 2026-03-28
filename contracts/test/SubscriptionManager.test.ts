import { expect } from "chai";
import { ethers } from "hardhat";
import { SubscriptionManager, MockERC20 } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("SubscriptionManager", function () {
  let manager: SubscriptionManager;
  let usdc: MockERC20;
  let owner: SignerWithAddress;
  let merchant: SignerWithAddress;
  let payer: SignerWithAddress;
  let treasury: SignerWithAddress;

  const authId = ethers.keccak256(ethers.toUtf8Bytes("test-auth-id"));
  const amountPerPeriod = ethers.parseEther("10");
  const maxTotal = ethers.parseEther("50");
  const interval = 3600 * 24; // 1 day

  beforeEach(async function () {
    [owner, merchant, payer, treasury] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    usdc = await MockERC20.deploy("Mock USDC", "USDC");

    const SubscriptionManager = await ethers.getContractFactory("SubscriptionManager");
    manager = await SubscriptionManager.deploy(treasury.address);

    await usdc.mint(payer.address, ethers.parseEther("1000"));
    await usdc.connect(payer).approve(await manager.getAddress(), ethers.parseEther("1000"));
  });

  it("Should authorize and execute first payment", async function () {
    const expiry = (await time.latest()) + 3600 * 24 * 30; // 30 days
    
    await manager.connect(payer).authorize(
        authId,
        merchant.address,
        await usdc.getAddress(),
        amountPerPeriod,
        maxTotal,
        interval,
        expiry
    );

    await expect(manager.executePayment(authId))
        .to.emit(manager, "PaymentExecuted")
        .withArgs(authId, amountPerPeriod, anyUint());

    const auth = await manager.authorizations(authId);
    expect(auth.totalPaid).to.equal(amountPerPeriod);
    expect(auth.lastExecuted).to.be.closeTo(BigInt(await time.latest()), 5n);
  });

  it("Should revert if executing too early", async function () {
    const expiry = (await time.latest()) + 3600 * 24 * 30;
    await manager.connect(payer).authorize(authId, merchant.address, await usdc.getAddress(), amountPerPeriod, maxTotal, interval, expiry);
    
    await manager.executePayment(authId);
    
    await expect(manager.executePayment(authId))
        .to.be.revertedWith("Execution too early");
  });

  it("Should allow execution after interval", async function () {
    const expiry = (await time.latest()) + 3600 * 24 * 30;
    await manager.connect(payer).authorize(authId, merchant.address, await usdc.getAddress(), amountPerPeriod, maxTotal, interval, expiry);
    
    await manager.executePayment(authId);
    
    await time.increase(interval + 1);
    
    await expect(manager.executePayment(authId))
        .to.emit(manager, "PaymentExecuted");
  });

  it("Should revert if max total exceeded", async function () {
    const smallMaxTotal = ethers.parseEther("15");
    const expiry = (await time.latest()) + 3600 * 24 * 30;
    await manager.connect(payer).authorize(authId, merchant.address, await usdc.getAddress(), amountPerPeriod, smallMaxTotal, interval, expiry);
    
    await manager.executePayment(authId);
    await time.increase(interval + 1);
    
    await expect(manager.executePayment(authId))
        .to.be.revertedWith("Max total exceeded");
  });

  it("Should return correct canExecute status", async function () {
    const expiry = (await time.latest()) + 3600 * 24 * 30;
    await manager.connect(payer).authorize(authId, merchant.address, await usdc.getAddress(), amountPerPeriod, maxTotal, interval, expiry);
    
    expect(await manager.canExecute(authId)).to.be.true;
    
    await manager.executePayment(authId);
    expect(await manager.canExecute(authId)).to.be.false;
    
    await time.increase(interval + 1);
    expect(await manager.canExecute(authId)).to.be.true;
  });

  it("Should allow revoking", async function () {
    const expiry = (await time.latest()) + 3600 * 24 * 30;
    await manager.connect(payer).authorize(authId, merchant.address, await usdc.getAddress(), amountPerPeriod, maxTotal, interval, expiry);
    
    await manager.connect(payer).revoke(authId);
    
    await expect(manager.executePayment(authId))
        .to.be.revertedWith("Authorization not active");
    
    expect(await manager.canExecute(authId)).to.be.false;
  });
});

function anyUint() {
  return (val: any) => typeof val === "bigint" || typeof val === "number";
}
