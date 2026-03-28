import { expect } from "chai";
import { ethers } from "hardhat";
import { PaymentGateway, MockERC20 } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("PaymentGateway", function () {
  let gateway: PaymentGateway;
  let usdc: MockERC20;
  let owner: SignerWithAddress;
  let merchant: SignerWithAddress;
  let payer: SignerWithAddress;
  let treasury: SignerWithAddress;

  beforeEach(async function () {
    [owner, merchant, payer, treasury] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");
    usdc = await MockERC20.deploy("Mock USDC", "USDC");

    const PaymentGateway = await ethers.getContractFactory("PaymentGateway");
    gateway = await PaymentGateway.deploy(treasury.address);

    await gateway.addToken(await usdc.getAddress());
    await usdc.mint(payer.address, ethers.parseEther("1000"));
  });

  it("Should record a successful payment and split fees", async function () {
    const amount = ethers.parseEther("100");
    const fee = (amount * 50n) / 10000n; // 0.5%
    const merchantAmount = amount - fee;

    await usdc.connect(payer).approve(await gateway.getAddress(), amount);

    await expect(gateway.connect(payer).pay(merchant.address, amount, await usdc.getAddress()))
      .to.emit(gateway, "PaymentReceived")
      .withArgs(merchant.address, payer.address, amount, await usdc.getAddress(), anyUint());

    expect(await usdc.balanceOf(merchant.address)).to.equal(merchantAmount);
    expect(await usdc.balanceOf(treasury.address)).to.equal(fee);
  });

  it("Should revert if token is not supported", async function () {
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const testToken = await MockERC20.deploy("Test", "TST");
    
    await expect(gateway.connect(payer).pay(merchant.address, 100, await testToken.getAddress()))
      .to.be.revertedWith("Token not supported");
  });

  it("Should revert if amount is 0", async function () {
    await expect(gateway.connect(payer).pay(merchant.address, 0, await usdc.getAddress()))
      .to.be.revertedWith("Amount must be greater than 0");
  });
});

function anyUint() {
  return (val: any) => typeof val === "bigint" || typeof val === "number";
}
