# 🧬 FILE MESH
### **DECENTRALISED. BRUTALIST. SECURE.**

FILE MESH is a cutting-edge decentralized file-sharing platform built on the Ethereum blockchain and IPFS (InterPlanetary File System). It combines the security of on-chain access management with a high-performance, **Neo-Brutalist** UI to provide a premium data-vault experience.

---

## ⚡ **Key Features**

-   🛡️ **Decentralized Storage**: Files are encrypted and stored via IPFS (Pinata), ensuring data persistence and censorship resistance.
-   🔒 **Granular Access Control**: Grant or revoke access to your data vault directly through Ethereum smart contracts.
-   📊 **Live Telemetry Dashboard**: Real-time on-chain stats including total blocks (files), active peer shares, and network status.
-   🎨 **Neo-Brutalist UI**: High-contrast, bold design language with a seamless **Light/Dark theme engine**.
-   ⚡ **MetaMask Integration**: Secure wallet-based authentication and transaction management.
-   📢 **Intelligent UX**: Custom Brutalist Toasts and a global Pending Transaction overlay for real-time blockchain feedback.

---

## 🛠️ **Technology Stack**

-   **Frontend**: React.js, Vanilla CSS (Custom Design System), Lucide-React.
-   **Blockchain**: Solidity (Smart Contracts), Ethers.js, Hardhat (Local Node).
-   **Storage**: IPFS via Pinata API.
-   **Animations**: Custom HTML5 Canvas Particle Engine.

---

## 🚀 **Getting Started**

### **1. Prerequisites**
-   [Node.js](https://nodejs.org/) (v16+)
-   [MetaMask](https://metamask.io/) browser extension.

### **2. Installation**
Clone the repository and install dependencies for both the root and the client:-
```bash
# Install root dependencies (Hardhat)
npm install

# Install client dependencies (React)
cd client
npm install
```

### **3. Local Deployment**
Open two terminals to run the ecosystem:

**Terminal 1 (Blockchain Node):**
```bash
npx hardhat node
```

**Terminal 2 (Deploy & Run Suite):**
```bash
# Deploy Smart Contract to Localhost
npx hardhat run scripts/deploy.js --network localhost

# Launch React Client
cd client
npm start
```

---

## 🔑 **Configuration (Security)**

For security, this project uses a `.env` file to manage sensitive API keys. 

1. Create a file named `.env` in the `client/` directory.
2. Use the provided `.env.example` as a template and add your Pinata credentials:
```env
REACT_APP_PINATA_API_KEY=YOUR_KEY
REACT_APP_PINATA_SECRET_KEY=YOUR_SECRET
```
3. The `.gitignore` is already configured to prevent this file from being pushed to version control.

---

## 🏗️ **Design Philosophy**
FILE MESH follows a **Brutalist Design** language:
-   **Bold Boundaries**: Heavy 4px borders and solid offset shadows.
-   **High Contrast**: Neon accents (Cyan, Pink, Yellow) against deep blacks and clinical whites.
-   **Monospaced Typography**: Utilizing `Orbitron` and `Rajdhani` for a technical, hardware-inspired feel.

---

## 📄 **License**
Distributed under the MIT License. See `LICENSE` for more information.
