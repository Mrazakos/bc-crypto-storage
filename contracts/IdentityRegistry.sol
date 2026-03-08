// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IdentityRegistry
 * @author Web3 & DevSecOps Research
 * @notice This contract compares gas costs between classical ECDSA-based identity
 *         and Post-Quantum Cryptography (ML-DSA-44) identity registration.
 * @dev Used for empirical gas cost analysis in academic research comparing
 *      classical vs. post-quantum cryptography on Ethereum.
 */
contract IdentityRegistry {
    // ECDSA Identity - minimal storage for classical cryptography
    // The signerAddress itself is derived from an ECDSA public key (65 bytes)
    struct ECDSAIdentity {
        address owner;              // Owner who can manage this identity
        address signerAddress;      // Ethereum address (derived from ECDSA public key)
        uint256 revokedCount;       // Number of times credentials have been revoked
        bool exists;                // Flag to check if identity is registered
    }

    // PQC Identity - includes large ML-DSA-44 public key (1312 bytes)
    struct PQCIdentity {
        address owner;              // Owner who can manage this identity
        address signerAddress;      // Associated Ethereum address for ownership
        bytes pqcPublicKey;         // ML-DSA-44 public key (1312 bytes) - stored on-chain
        uint256 revokedCount;       // Number of times credentials have been revoked
        bool exists;                // Flag to check if identity is registered
    }

    // Storage mappings
    mapping(address => ECDSAIdentity) public ecdsaIdentities;
    mapping(address => PQCIdentity) public pqcIdentities;

    // Events for tracking registrations
    event ECDSARegistered(address indexed user, address indexed signerAddress);
    event MLDSARegistered(address indexed user, address indexed signerAddress, uint256 publicKeySize);

    /**
     * @notice Register a classical ECDSA-based identity
     * @dev This represents traditional Web3 identity where the address itself
     *      is derived from an ECDSA public key. Minimal on-chain storage.
     * @param user The Ethereum address to register (derived from ECDSA public key)
     */
    function registerECDSA(address user) external {
        require(user != address(0), "Invalid address");
        require(!ecdsaIdentities[user].exists, "Already registered");
        
        ecdsaIdentities[user] = ECDSAIdentity({
            owner: msg.sender,
            signerAddress: user,
            revokedCount: 0,
            exists: true
        });
        
        emit ECDSARegistered(msg.sender, user);
    }

    /**
     * @notice Register a Post-Quantum Cryptography identity (ML-DSA-44)
     * @dev ML-DSA-44 public keys are 1312 bytes, significantly larger than
     *      ECDSA keys. This demonstrates the storage cost impact of PQC.
     * @param user The Ethereum address to associate with the PQC key
     * @param pqcPublicKey The ML-DSA-44 public key (must be 1312 bytes)
     */
    function registerMLDSA(address user, bytes calldata pqcPublicKey) external {
        require(user != address(0), "Invalid address");
        require(pqcPublicKey.length == 1312, "Invalid ML-DSA-44 key size");
        require(!pqcIdentities[user].exists, "Already registered");
        
        pqcIdentities[user] = PQCIdentity({
            owner: msg.sender,
            signerAddress: user,
            pqcPublicKey: pqcPublicKey,
            revokedCount: 0,
            exists: true
        });
        
        emit MLDSARegistered(msg.sender, user, pqcPublicKey.length);
    }

    /**
     * @notice Check if an address is registered with ECDSA
     * @param user The address to check
     * @return bool True if registered
     */
    function isECDSARegistered(address user) external view returns (bool) {
        return ecdsaIdentities[user].exists;
    }

    /**
     * @notice Get the PQC public key for an address
     * @param user The address to query
     * @return bytes The ML-DSA-44 public key
     */
    function getPQCPublicKey(address user) external view returns (bytes memory) {
        require(pqcIdentities[user].exists, "Identity not registered");
        return pqcIdentities[user].pqcPublicKey;
    }

    /**
     * @notice Get ECDSA identity details
     * @param user The address to query
     * @return ECDSAIdentity struct
     */
    function getECDSAIdentity(address user) external view returns (ECDSAIdentity memory) {
        require(ecdsaIdentities[user].exists, "Identity not registered");
        return ecdsaIdentities[user];
    }

    /**
     * @notice Get PQC identity details (without the large public key)
     * @param user The address to query
     * @return owner The owner address of the identity
     * @return signerAddress The signer address associated with the identity
     * @return revokedCount The number of revocations
     * @return exists Whether the identity exists
     */
    function getPQCIdentityInfo(address user) external view returns (
        address owner,
        address signerAddress,
        uint256 revokedCount,
        bool exists
    ) {
        PQCIdentity memory identity = pqcIdentities[user];
        return (identity.owner, identity.signerAddress, identity.revokedCount, identity.exists);
    }
}
