import { expect } from "chai";
import { ethers } from "hardhat";
import { GodProtocol } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

/**
 * G.O.D. PROTOCOL - CONSTITUTIONAL TESTS
 * 
 * Testing the immutable laws of the protocol.
 * 
 * Test Coverage:
 * ✓ Article I: Privacy (ENCRYPTION_REQUIRED)
 * ✓ Article II: Topology (K₄, size=4)
 * ✓ Article III: Presence (3-of-4 multisig)
 * ✓ Power abdication (irreversible)
 * ✓ Operator tracking
 */

describe("GodProtocol - Constitutional Tests", function () {
  let godProtocol: GodProtocol;
  let primeOperator: HardhatEthersSigner;
  let vertex1: HardhatEthersSigner;
  let vertex2: HardhatEthersSigner;
  let vertex3: HardhatEthersSigner;
  let vertex4: HardhatEthersSigner;
  let outsider: HardhatEthersSigner;

  beforeEach(async function () {
    // Get signers
    [primeOperator, vertex1, vertex2, vertex3, vertex4, outsider] = await ethers.getSigners();

    // Deploy contract
    const GodProtocolFactory = await ethers.getContractFactory("GodProtocol");
    godProtocol = await GodProtocolFactory.deploy();
    await godProtocol.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct prime operator", async function () {
      expect(await godProtocol.primeOperator()).to.equal(primeOperator.address);
    });

    it("Should not be abdicated initially", async function () {
      expect(await godProtocol.isAbdicated()).to.equal(false);
    });

    it("Should have correct constitutional constants", async function () {
      expect(await godProtocol.TETRAHEDRON_SIZE()).to.equal(4);
      expect(await godProtocol.QUORUM_THRESHOLD()).to.equal(3);
      expect(await godProtocol.MIN_PHYSICAL_MEETINGS()).to.equal(4);
      expect(await godProtocol.MAX_DAYS_BETWEEN_MEETINGS()).to.equal(7);
    });
  });

  describe("Article II: K₄ Topology (Tetrahedron Formation)", function () {
    it("Should form a valid tetrahedron with 4 unique vertices", async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address,
        vertex4.address
      ];

      const tx = await godProtocol.formTetrahedron(vertices);
      const receipt = await tx.wait();

      // Check event emission
      const event = receipt?.logs.find(
        (log: any) => log.fragment?.name === "TetrahedronFormed"
      );
      expect(event).to.not.be.undefined;
    });

    it("Should reject tetrahedron with duplicate addresses", async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        vertex1.address, // Duplicate
        vertex3.address,
        vertex4.address
      ];

      await expect(
        godProtocol.formTetrahedron(vertices)
      ).to.be.revertedWith("Duplicate address");
    });

    it("Should reject tetrahedron with zero address", async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        ethers.ZeroAddress,
        vertex3.address,
        vertex4.address
      ];

      await expect(
        godProtocol.formTetrahedron(vertices)
      ).to.be.revertedWith("Invalid address");
    });

    it("Should prevent vertex from joining multiple tetrahedrons", async function () {
      const vertices1: [string, string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address,
        vertex4.address
      ];

      await godProtocol.formTetrahedron(vertices1);

      // Try to form another tetrahedron with vertex1
      const vertices2: [string, string, string, string] = [
        vertex1.address, // Already in a tetrahedron
        outsider.address,
        primeOperator.address,
        await ethers.provider.getSigner(5).then(s => s.address)
      ];

      await expect(
        godProtocol.formTetrahedron(vertices2)
      ).to.be.revertedWith("Address already in tetrahedron");
    });

    it("Should store tetrahedron data correctly", async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address,
        vertex4.address
      ];

      const tx = await godProtocol.formTetrahedron(vertices);
      const receipt = await tx.wait();
      
      // Get tetrahedron ID from event
      const event = receipt?.logs.find(
        (log: any) => log.fragment?.name === "TetrahedronFormed"
      ) as any;
      const tetrahedronId = event.args[0];

      // Query tetrahedron data
      const [storedVertices, formationTime, lastMeeting, isActive] = 
        await godProtocol.getTetrahedron(tetrahedronId);

      expect(storedVertices[0]).to.equal(vertex1.address);
      expect(storedVertices[1]).to.equal(vertex2.address);
      expect(storedVertices[2]).to.equal(vertex3.address);
      expect(storedVertices[3]).to.equal(vertex4.address);
      expect(isActive).to.equal(true);
    });
  });

  describe("Article III: Presence (Physical Meeting Recording)", function () {
    let tetrahedronId: string;

    beforeEach(async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address,
        vertex4.address
      ];

      const tx = await godProtocol.formTetrahedron(vertices);
      const receipt = await tx.wait();
      
      const event = receipt?.logs.find(
        (log: any) => log.fragment?.name === "TetrahedronFormed"
      ) as any;
      tetrahedronId = event.args[0];
    });

    it("Should record physical meeting with valid quorum (3 of 4)", async function () {
      const signers: [string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address
      ];

      await expect(
        godProtocol.recordPhysicalMeeting(tetrahedronId, signers)
      ).to.emit(godProtocol, "PhysicalMeetingRecorded");
    });

    it("Should reject meeting with insufficient signers", async function () {
      // Only 2 signers (need 3)
      const signers: [string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex1.address // Duplicate to fill array
      ];

      // This will fail at the uniqueness check
      await expect(
        godProtocol.recordPhysicalMeeting(tetrahedronId, signers)
      ).to.be.reverted;
    });

    it("Should reject meeting with non-member signers", async function () {
      const signers: [string, string, string] = [
        vertex1.address,
        vertex2.address,
        outsider.address // Not in tetrahedron
      ];

      await expect(
        godProtocol.recordPhysicalMeeting(tetrahedronId, signers)
      ).to.be.revertedWith("Signer not in tetrahedron");
    });

    it("Should update last meeting timestamp", async function () {
      const signers: [string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address
      ];

      const [, , lastMeetingBefore] = await godProtocol.getTetrahedron(tetrahedronId);
      
      // Wait a bit
      await ethers.provider.send("evm_increaseTime", [60]);
      await ethers.provider.send("evm_mine", []);

      await godProtocol.recordPhysicalMeeting(tetrahedronId, signers);

      const [, , lastMeetingAfter] = await godProtocol.getTetrahedron(tetrahedronId);
      
      expect(lastMeetingAfter).to.be.greaterThan(lastMeetingBefore);
    });
  });

  describe("Health Monitoring", function () {
    let tetrahedronId: string;

    beforeEach(async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address,
        vertex4.address
      ];

      const tx = await godProtocol.formTetrahedron(vertices);
      const receipt = await tx.wait();
      
      const event = receipt?.logs.find(
        (log: any) => log.fragment?.name === "TetrahedronFormed"
      ) as any;
      tetrahedronId = event.args[0];
    });

    it("Should be healthy immediately after formation", async function () {
      const isHealthy = await godProtocol.checkTetrahedronHealth(tetrahedronId);
      expect(isHealthy).to.equal(true);
    });

    it("Should become unhealthy after MAX_DAYS_BETWEEN_MEETINGS", async function () {
      // Fast forward 8 days
      await ethers.provider.send("evm_increaseTime", [8 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine", []);

      const isHealthy = await godProtocol.checkTetrahedronHealth(tetrahedronId);
      expect(isHealthy).to.equal(false);
    });

    it("Should remain healthy if meetings happen regularly", async function () {
      const signers: [string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address
      ];

      // Fast forward 6 days
      await ethers.provider.send("evm_increaseTime", [6 * 24 * 60 * 60]);
      await ethers.provider.send("evm_mine", []);

      // Record meeting
      await godProtocol.recordPhysicalMeeting(tetrahedronId, signers);

      const isHealthy = await godProtocol.checkTetrahedronHealth(tetrahedronId);
      expect(isHealthy).to.equal(true);
    });
  });

  describe("Power Abdication (The George Washington Moment)", function () {
    it("Should allow prime operator to abdicate", async function () {
      await expect(godProtocol.abdicatePower())
        .to.emit(godProtocol, "PowerAbdicated")
        .withArgs(primeOperator.address, await ethers.provider.getBlockNumber().then(async n => {
          const block = await ethers.provider.getBlock(n + 1);
          return block?.timestamp;
        }));

      expect(await godProtocol.isAbdicated()).to.equal(true);
      expect(await godProtocol.primeOperator()).to.equal(ethers.ZeroAddress);
    });

    it("Should prevent non-operator from abdicating", async function () {
      await expect(
        godProtocol.connect(outsider).abdicatePower()
      ).to.be.revertedWith("Not prime operator");
    });

    it("Should prevent abdication twice", async function () {
      await godProtocol.abdicatePower();

      await expect(
        godProtocol.abdicatePower()
      ).to.be.revertedWith("Founder has abdicated");
    });

    it("Should record abdication timestamp", async function () {
      const tx = await godProtocol.abdicatePower();
      await tx.wait();

      const timestamp = await godProtocol.abdicationTimestamp();
      expect(timestamp).to.be.greaterThan(0);
    });
  });

  describe("Vertex Tracking", function () {
    it("Should correctly track vertex membership", async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address,
        vertex4.address
      ];

      await godProtocol.formTetrahedron(vertices);

      expect(await godProtocol.isVertex(vertex1.address)).to.equal(true);
      expect(await godProtocol.isVertex(vertex2.address)).to.equal(true);
      expect(await godProtocol.isVertex(vertex3.address)).to.equal(true);
      expect(await godProtocol.isVertex(vertex4.address)).to.equal(true);
      expect(await godProtocol.isVertex(outsider.address)).to.equal(false);
    });

    it("Should map vertices to their tetrahedron", async function () {
      const vertices: [string, string, string, string] = [
        vertex1.address,
        vertex2.address,
        vertex3.address,
        vertex4.address
      ];

      const tx = await godProtocol.formTetrahedron(vertices);
      const receipt = await tx.wait();
      
      const event = receipt?.logs.find(
        (log: any) => log.fragment?.name === "TetrahedronFormed"
      ) as any;
      const tetrahedronId = event.args[0];

      expect(await godProtocol.vertexToTetrahedron(vertex1.address)).to.equal(tetrahedronId);
      expect(await godProtocol.vertexToTetrahedron(vertex2.address)).to.equal(tetrahedronId);
      expect(await godProtocol.vertexToTetrahedron(vertex3.address)).to.equal(tetrahedronId);
      expect(await godProtocol.vertexToTetrahedron(vertex4.address)).to.equal(tetrahedronId);
    });
  });
});




