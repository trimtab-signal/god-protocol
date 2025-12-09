// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title The G.O.D. Constitution
 * @notice Immutable constitutional enforcement of K₄ topology
 * @dev Deployed once, never upgraded, forever immutable
 * 
 * Key Principles:
 * - Exactly 4 vertices per tetrahedron (enforced by type system)
 * - Quorum threshold: 3 of 4 (graceful degradation)
 * - Founder can abdicate power (irreversibly)
 * - No central authority after abdication
 * 
 * BURN THE BOATS: This contract is designed to become a public utility.
 * Once abdicatePower() is called, the founder has ZERO special privileges.
 */
contract GodProtocol {
    
    // ============================================
    // CONSTITUTIONAL CONSTANTS (IMMUTABLE)
    // ============================================
    
    /// @notice The atomic unit of society is exactly 4 people
    uint8 public constant TETRAHEDRON_SIZE = 4;
    
    /// @notice Decisions require 3 of 4 approval (75% supermajority)
    uint8 public constant QUORUM_THRESHOLD = 3;
    
    /// @notice Minimum physical meetings per month
    uint8 public constant MIN_PHYSICAL_MEETINGS = 4;
    
    /// @notice Maximum days between meetings before degradation (The heartbeat)
    uint8 public constant MAX_DAYS_BETWEEN_MEETINGS = 7;
    
    // ============================================
    // STATE VARIABLES
    // ============================================
    
    /// @notice The prime operator (founder) who can abdicate
    address public primeOperator;
    
    /// @notice Whether founder has abdicated (one-way, irreversible)
    bool public isAbdicated = false;
    
    /// @notice Timestamp of abdication (proof of George Washington moment)
    uint256 public abdicationTimestamp;
    
    // ============================================
    // DATA STRUCTURES
    // ============================================
    
    /// @notice A tetrahedron (K₄ complete graph)
    struct Tetrahedron {
        /// @notice Exactly 4 vertex addresses (enforced by array length)
        address[TETRAHEDRON_SIZE] vertices;
        
        /// @notice When this tetrahedron was formed
        uint256 formationTimestamp;
        
        /// @notice Last physical meeting timestamp
        uint256 lastPhysicalMeeting;
        
        /// @notice Whether this tetrahedron is active
        bool isActive;
        
        /// @notice IPFS hash of encrypted tetrahedron data
        string encryptedDataHash;
    }
    
    /// @notice Mapping from tetrahedron ID to tetrahedron data
    mapping(bytes32 => Tetrahedron) public topology;
    
    /// @notice Mapping to track which addresses are in a tetrahedron
    mapping(address => bytes32) public vertexToTetrahedron;
    
    /// @notice Mapping to track vertex status
    mapping(address => bool) public isVertex;
    
    // ============================================
    // EVENTS
    // ============================================
    
    /// @notice Emitted when a new tetrahedron is formed
    event TetrahedronFormed(
        bytes32 indexed tetrahedronId,
        address[4] vertices,
        uint256 timestamp
    );
    
    /// @notice Emitted when founder abdicates power
    event PowerAbdicated(
        address indexed formerOperator,
        uint256 timestamp
    );
    
    /// @notice Emitted when tetrahedron records physical meeting
    event PhysicalMeetingRecorded(
        bytes32 indexed tetrahedronId,
        uint256 timestamp
    );
    
    /// @notice Emitted when tetrahedron status changes
    event TetrahedronStatusChanged(
        bytes32 indexed tetrahedronId,
        bool isActive
    );
    
    // ============================================
    // MODIFIERS
    // ============================================
    
    /// @notice Only founder before abdication
    modifier onlyPrimeOperator() {
        require(msg.sender == primeOperator, "Not prime operator");
        require(!isAbdicated, "Founder has abdicated");
        _;
    }
    
    /// @notice Requires quorum (3 of 4) from tetrahedron vertices
    modifier onlyTetrahedronQuorum(
        bytes32 _tetrahedronId,
        address[3] memory _signers
    ) {
        Tetrahedron memory t = topology[_tetrahedronId];
        require(t.isActive, "Tetrahedron not active");
        
        // Verify each signer is actually in the tetrahedron
        uint8 validSigners = 0;
        for (uint i = 0; i < 3; i++) {
            bool isValid = false;
            for (uint j = 0; j < TETRAHEDRON_SIZE; j++) {
                if (t.vertices[j] == _signers[i]) {
                    isValid = true;
                    break;
                }
            }
            require(isValid, "Signer not in tetrahedron");
            validSigners++;
        }
        
        require(validSigners >= QUORUM_THRESHOLD, "Insufficient quorum");
        _;
    }
    
    // ============================================
    // CONSTRUCTOR
    // ============================================
    
    constructor() {
        primeOperator = msg.sender;
    }
    
    // ============================================
    // CORE FUNCTIONS
    // ============================================
    
    /**
     * @notice Form a new tetrahedron (K₄ complete graph)
     * @param _vertices Exactly 4 unique addresses
     * @return tetrahedronId Unique identifier for this tetrahedron
     */
    function formTetrahedron(
        address[TETRAHEDRON_SIZE] memory _vertices
    ) public returns (bytes32) {
        // Validation: All addresses must be unique
        for (uint i = 0; i < TETRAHEDRON_SIZE; i++) {
            require(_vertices[i] != address(0), "Invalid address");
            require(!isVertex[_vertices[i]], "Address already in tetrahedron");
            
            for (uint j = i + 1; j < TETRAHEDRON_SIZE; j++) {
                require(_vertices[i] != _vertices[j], "Duplicate address");
            }
        }
        
        // Generate unique ID
        bytes32 tetrahedronId = keccak256(
            abi.encodePacked(_vertices, block.timestamp)
        );
        
        // Create tetrahedron
        topology[tetrahedronId] = Tetrahedron({
            vertices: _vertices,
            formationTimestamp: block.timestamp,
            lastPhysicalMeeting: block.timestamp,
            isActive: true,
            encryptedDataHash: ""
        });
        
        // Mark vertices as part of tetrahedron
        for (uint i = 0; i < TETRAHEDRON_SIZE; i++) {
            vertexToTetrahedron[_vertices[i]] = tetrahedronId;
            isVertex[_vertices[i]] = true;
        }
        
        emit TetrahedronFormed(tetrahedronId, _vertices, block.timestamp);
        
        return tetrahedronId;
    }
    
    /**
     * @notice Record a physical meeting (critical for system health)
     * @param _tetrahedronId The tetrahedron that met
     * @param _signers 3 of 4 vertices confirming meeting occurred
     */
    function recordPhysicalMeeting(
        bytes32 _tetrahedronId,
        address[3] memory _signers
    ) public onlyTetrahedronQuorum(_tetrahedronId, _signers) {
        topology[_tetrahedronId].lastPhysicalMeeting = block.timestamp;
        emit PhysicalMeetingRecorded(_tetrahedronId, block.timestamp);
    }
    
    /**
     * @notice THE GEORGE WASHINGTON MOMENT
     * @dev Founder permanently relinquishes all power
     * @dev This function can only be called once
     * @dev After calling, founder has ZERO special privileges
     * @dev This is irreversible by design
     * 
     * BURN THE BOATS: Irreversible transition to public utility.
     */
    function abdicatePower() public onlyPrimeOperator {
        // Burn the founder address to black hole
        primeOperator = address(0);
        isAbdicated = true;
        abdicationTimestamp = block.timestamp;
        
        emit PowerAbdicated(msg.sender, block.timestamp);
    }
    
    /**
     * @notice Check if tetrahedron is healthy
     * @param _tetrahedronId Tetrahedron to check
     * @return isHealthy Whether tetrahedron meets health requirements
     */
    function checkTetrahedronHealth(
        bytes32 _tetrahedronId
    ) public view returns (bool) {
        Tetrahedron memory t = topology[_tetrahedronId];
        
        if (!t.isActive) return false;
        
        // Check if physical meeting happened recently
        uint256 daysSinceMeeting = 
            (block.timestamp - t.lastPhysicalMeeting) / 1 days;
        
        return daysSinceMeeting <= MAX_DAYS_BETWEEN_MEETINGS;
    }
    
    /**
     * @notice Get tetrahedron data
     * @param _tetrahedronId Tetrahedron to query
     * @return vertices The 4 vertex addresses
     * @return formationTimestamp When formed
     * @return lastPhysicalMeeting Last meeting time
     * @return isActive Whether active
     */
    function getTetrahedron(
        bytes32 _tetrahedronId
    ) public view returns (
        address[TETRAHEDRON_SIZE] memory vertices,
        uint256 formationTimestamp,
        uint256 lastPhysicalMeeting,
        bool isActive
    ) {
        Tetrahedron memory t = topology[_tetrahedronId];
        return (
            t.vertices,
            t.formationTimestamp,
            t.lastPhysicalMeeting,
            t.isActive
        );
    }
}

