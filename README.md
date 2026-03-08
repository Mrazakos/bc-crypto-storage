# Post-Quantum Cryptography Gas Cost Analysis

Empirical comparison of on-chain Ethereum gas costs between classical ECDSA and Post-Quantum Cryptography (ML-DSA-44) for identity registration.

## 📊 Research Overview

This project demonstrates the significant gas cost implications of transitioning from classical ECDSA-based cryptography to Post-Quantum Cryptography (PQC) on Ethereum. Specifically, it compares:

- **ECDSA (Classical)**: Ethereum addresses derived from 65-byte ECDSA public keys
- **ML-DSA-44 (PQC)**: NIST-standardized post-quantum signature scheme with 1312-byte public keys

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**

```powershell
npm install
```

This will install:

- Hardhat
- Hardhat Toolbox (includes ethers.js, Chai, etc.)
- hardhat-gas-reporter

### Running the Tests

2. **Compile the contract:**

```powershell
npx hardhat compile
```

3. **Run the gas cost comparison tests:**

```powershell
npx hardhat test
```

This will:

- Deploy the IdentityRegistry contract
- Test ECDSA identity registration
- Test ML-DSA-44 identity registration
- Display detailed gas usage for both methods
- Generate a gas report in `gas-report.txt`

4. **Clean build artifacts (optional):**

```powershell
npx hardhat clean
```

## 📁 Project Structure

```
Bc-crypto-storage/
├── contracts/
│   └── IdentityRegistry.sol     # Smart contract with both registration methods
├── test/
│   └── gas-test.js               # Comprehensive test suite with gas measurements
├── hardhat.config.js             # Hardhat configuration with gas reporter
├── package.json                  # Project dependencies
└── README.md                     # This file
```

## 🔬 Contract Architecture

### ECDSAIdentity Struct

```solidity
struct ECDSAIdentity {
    address owner;              // Owner who can manage this identity
    address signerAddress;      // Ethereum address (derived from ECDSA public key)
    uint256 revokedCount;       // Number of times credentials have been revoked
    bool exists;                // Flag to check if identity is registered
}
```

### PQCIdentity Struct

```solidity
struct PQCIdentity {
    address owner;              // Owner who can manage this identity
    address signerAddress;      // Associated Ethereum address for ownership
    bytes pqcPublicKey;         // ML-DSA-44 public key (1312 bytes) - stored on-chain
    uint256 revokedCount;       // Number of times credentials have been revoked
    bool exists;                // Flag to check if identity is registered
}
```

## 📈 Expected Results

Based on Ethereum's storage costs (20,000 gas per 32-byte word):

- **ECDSA Registration**: ~80,000-120,000 gas
  - Stores struct with address, counter, and boolean fields
- **ML-DSA-44 Registration**: ~350,000-450,000 gas
  - Stores PQCIdentity struct PLUS 1312 bytes of public key data
  - 1312 bytes = 41 storage slots × 20,000 gas = ~820,000 gas just for key storage

**Expected increase**: 400-600% higher gas costs for PQC

## 🎓 Academic Use

This code is designed for academic research. Key metrics to report:

1. **Absolute gas costs** for each method
2. **Percentage increase** from ECDSA to ML-DSA-44
3. **Storage breakdown** (struct overhead vs. public key storage)
4. **Economic impact** (multiply gas by current ETH price and gas price)

## 📝 Citation

If you use this code in your research, please cite appropriately:

```
Post-Quantum Cryptography Gas Cost Analysis on Ethereum
ML-DSA-44 vs. ECDSA Identity Registration
[Your Name], [Year]
```

## 🔐 Security Note

This implementation uses **dummy bytes** for ML-DSA-44 public keys. For production use:

- Generate real ML-DSA-44 key pairs
- Implement signature verification
- Add proper access controls and revocation mechanisms

## 📄 License

MIT License - Free for academic and research use
