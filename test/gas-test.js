const { expect } = require("chai");
const { ethers } = require("hardhat");

/**
 * Gas Cost Comparison Test Suite
 *
 * This test suite empirically measures the gas costs of registering identities
 * using classical ECDSA (Ethereum addresses) vs. Post-Quantum Cryptography (ML-DSA-44).
 *
 * Key Findings Expected:
 * - ECDSA registration: ~45,000-50,000 gas (storing a single boolean)
 * - ML-DSA-44 registration: ~300,000-400,000+ gas (storing 1312 bytes on-chain)
 *
 * This demonstrates the significant storage cost impact of transitioning to PQC.
 */
describe("IdentityRegistry - Gas Cost Analysis", function () {
  let identityRegistry;
  let owner;
  let user1;
  let user2;

  // ML-DSA-44 public key size (standardized)
  const ML_DSA_44_PUBLIC_KEY_SIZE = 1312;

  before(async function () {
    // Get signers
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy the IdentityRegistry contract
    const IdentityRegistry = await ethers.getContractFactory(
      "IdentityRegistry",
    );
    identityRegistry = await IdentityRegistry.deploy();
    await identityRegistry.waitForDeployment();

    console.log(
      "\n📋 Contract deployed at:",
      await identityRegistry.getAddress(),
    );
    console.log("🔬 Starting gas cost comparison tests...\n");
  });

  describe("ECDSA Registration (Classical Ethereum)", function () {
    it("Should register ECDSA identity and measure gas", async function () {
      // Register using classical ECDSA-based address
      const tx = await identityRegistry.registerECDSA(user1.address);
      const receipt = await tx.wait();

      // Verify registration
      expect(await identityRegistry.isECDSARegistered(user1.address)).to.be
        .true;

      // Verify struct data
      const identity = await identityRegistry.getECDSAIdentity(user1.address);
      expect(identity.owner).to.equal(owner.address);
      expect(identity.signerAddress).to.equal(user1.address);
      expect(identity.revokedCount).to.equal(0);
      expect(identity.exists).to.be.true;

      console.log(
        `✅ ECDSA Registration Gas Used: ${receipt.gasUsed.toString()}`,
      );
      console.log(
        `   Storage: ECDSAIdentity struct (owner, signer, revokedCount, exists)\n`,
      );

      // Ensure gas is within expected range for struct storage
      expect(receipt.gasUsed).to.be.lessThan(150000);
    });

    it("Should prevent duplicate ECDSA registration", async function () {
      await expect(
        identityRegistry.registerECDSA(user1.address),
      ).to.be.revertedWith("Already registered");
    });
  });

  describe("ML-DSA-44 Registration (Post-Quantum Cryptography)", function () {
    it("Should register ML-DSA-44 identity and measure gas", async function () {
      // Generate a dummy ML-DSA-44 public key (1312 bytes)
      // In production, this would be a real ML-DSA-44 public key
      const dummyMLDSAPublicKey = ethers.randomBytes(ML_DSA_44_PUBLIC_KEY_SIZE);

      // Verify the key size is correct
      expect(dummyMLDSAPublicKey.length).to.equal(ML_DSA_44_PUBLIC_KEY_SIZE);

      // Register PQC identity
      const tx = await identityRegistry.registerMLDSA(
        user2.address,
        dummyMLDSAPublicKey,
      );
      const receipt = await tx.wait();

      // Verify registration
      const storedKey = await identityRegistry.getPQCPublicKey(user2.address);
      // storedKey is a hex string "0x..." so we need to get byte length
      expect(ethers.dataLength(storedKey)).to.equal(ML_DSA_44_PUBLIC_KEY_SIZE);
      expect(storedKey).to.equal(ethers.hexlify(dummyMLDSAPublicKey));

      // Verify struct data
      const [identityOwner, signerAddr, revokedCount, exists] =
        await identityRegistry.getPQCIdentityInfo(user2.address);
      expect(identityOwner).to.equal(owner.address);
      expect(signerAddr).to.equal(user2.address);
      expect(revokedCount).to.equal(0);
      expect(exists).to.be.true;

      console.log(
        `✅ ML-DSA-44 Registration Gas Used: ${receipt.gasUsed.toString()}`,
      );
      console.log(
        `   Storage: PQCIdentity struct + 1312-byte ML-DSA-44 public key\n`,
      );

      // Ensure gas is significantly higher due to large storage requirement
      expect(receipt.gasUsed).to.be.greaterThan(200000);
    });

    it("Should prevent duplicate ML-DSA registration", async function () {
      const dummyMLDSAPublicKey = ethers.randomBytes(ML_DSA_44_PUBLIC_KEY_SIZE);

      await expect(
        identityRegistry.registerMLDSA(user2.address, dummyMLDSAPublicKey),
      ).to.be.revertedWith("Already registered");
    });

    it("Should reject invalid key sizes", async function () {
      const invalidKey = ethers.randomBytes(1000); // Wrong size

      await expect(
        identityRegistry.registerMLDSA(owner.address, invalidKey),
      ).to.be.revertedWith("Invalid ML-DSA-44 key size");
    });
  });

  describe("Gas Cost Comparison Summary", function () {
    it("Should demonstrate the gas cost difference", async function () {
      // Register a new ECDSA identity
      const ecdsaTx = await identityRegistry.registerECDSA(owner.address);
      const ecdsaReceipt = await ecdsaTx.wait();
      const ecdsaGas = ecdsaReceipt.gasUsed;

      // Register a new ML-DSA identity
      const newUser = ethers.Wallet.createRandom();
      const dummyMLDSAPublicKey = ethers.randomBytes(ML_DSA_44_PUBLIC_KEY_SIZE);
      const mldsaTx = await identityRegistry.registerMLDSA(
        newUser.address,
        dummyMLDSAPublicKey,
      );
      const mldsaReceipt = await mldsaTx.wait();
      const mldsaGas = mldsaReceipt.gasUsed;

      // Calculate the difference
      const gasDifference = mldsaGas - ecdsaGas;
      const percentageIncrease = (
        (Number(mldsaGas) / Number(ecdsaGas) - 1) *
        100
      ).toFixed(2);

      console.log("\n" + "=".repeat(70));
      console.log("📊 GAS COST COMPARISON RESULTS");
      console.log("=".repeat(70));
      console.log(
        `\n🔵 ECDSA Registration:     ${ecdsaGas.toString().padStart(10)} gas`,
      );
      console.log(
        `🟣 ML-DSA-44 Registration: ${mldsaGas.toString().padStart(10)} gas`,
      );
      console.log(
        `\n📈 Difference:             ${gasDifference
          .toString()
          .padStart(10)} gas`,
      );
      console.log(`📊 Percentage Increase:    ${percentageIncrease}%`);
      console.log("\n" + "=".repeat(70) + "\n");

      // Assert that PQC costs significantly more
      expect(mldsaGas).to.be.greaterThan(ecdsaGas);

      // The gas cost should be at least 5x higher due to storage
      expect(Number(mldsaGas)).to.be.greaterThan(Number(ecdsaGas) * 5);
    });
  });
});
