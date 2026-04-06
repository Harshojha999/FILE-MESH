import Upload from "./artifacts/contracts/upload.sol/Upload.json";
import { useState, useEffect } from "react";
import { ethers } from "ethers";
import FileUpload from "./components/FileUpload";
import Display from "./components/Display";
import Modal from "./components/Modal";
import Dashboard from "./components/Dashboard";
import ParticleBackground from "./components/ParticleBackground";
import TxPending from "./components/TxPending";
import "./App.css";

// Lucide icons
import { LayoutDashboard, FileArchive, UploadCloud, Share2, FolderHeart, Sun, Moon } from "lucide-react";

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [shareCount, setShareCount] = useState(0); // 'dashboard', 'files', 'upload'

  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  const [theme, setTheme] = useState("dark");
  const [pending, setPending] = useState({ show: false, message: "" });

  const showPending = (msg) => setPending({ show: true, message: msg });
  const hidePending = () => setPending({ show: false, message: "" });

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.body.dataset.theme = newTheme;
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 4000);
  };

  // Load provider ONLY ONCE
  useEffect(() => {
    const loadProvider = async () => {
      if (!window.ethereum) {
        console.error("MetaMask not installed");
        return;
      }

      try {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);

        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0x7A69" }], // 31337 in hex
        });

        const signer = provider.getSigner();
        const address = await signer.getAddress();
        setAccount(address);

        const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
        const contract = new ethers.Contract(contractAddress, Upload.abi, signer);

        setProvider(provider);
        setContract(contract);
      } catch (err) {
        console.error(err);
      }
    };

    loadProvider();
  }, []);

  // Handle account + network changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      });
      window.ethereum.on("chainChanged", () => {
        window.location.reload();
      });
    }
  }, []);

  // Load share count from contract, refresh when modal closes
  useEffect(() => {
    const loadShareCount = async () => {
      if (!contract) return;
      try {
        const list = await contract.shareAccess();
        setShareCount(list.filter(a => a.access === true).length);
      } catch (e) {}
    };
    loadShareCount();
  }, [contract, modalOpen]);

  return (
    <div className="app-container">
      <ParticleBackground />
      {pending.show && <TxPending message={pending.message} />}
      {toast.show && (
        <div className={`brutalist-toast ${toast.type}`}>
           <span className="toast-label">{toast.type === "error" ? "CRITICAL" : "SUCCESS"}</span>
           <span className="toast-msg">{toast.message}</span>
        </div>
      )}
      {modalOpen && <Modal setModalOpen={setModalOpen} contract={contract} showToast={showToast} showPending={showPending} hidePending={hidePending} />}

      <aside className="sidebar">
        <div className="brand">
          <h1 style={{fontSize: "1.8rem"}}>FILE MESH</h1>
          <p style={{fontSize: "0.6rem", letterSpacing: "1px"}}>DECENTRALISED FILE SHARING</p>
        </div>

        <nav className="nav-menu">
          <button 
            className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          
          <button 
            className={`nav-item ${activeTab === "my_data" ? "active" : ""}`}
            onClick={() => setActiveTab("my_data")}
          >
            <FolderHeart size={18} /> My Personal Data
          </button>

          <button 
            className={`nav-item ${activeTab === "files" ? "active" : ""}`}
            onClick={() => setActiveTab("files")}
          >
            <FileArchive size={18} /> Network Data Explorer
          </button>

          <button 
            className={`nav-item ${activeTab === "upload" ? "active" : ""}`}
            onClick={() => setActiveTab("upload")}
          >
            <UploadCloud size={18} /> Upload Data
          </button>
        </nav>

        <div style={{marginTop: "20px", padding: "0 10px", display: "flex", flexDirection: "column", gap: "10px"}}>
           <button 
            className="nav-item"
            style={{borderColor: "var(--neon-pink)", color: "var(--neon-pink)", justifyContent: "space-between"}}
            onClick={() => setModalOpen(true)}
          >
            <span style={{display:"flex",alignItems:"center",gap:"10px"}}>
              <Share2 size={18} /> Share Access
            </span>
            {shareCount > 0 && (
              <span style={{
                background: "var(--neon-pink)", color: "#000",
                fontSize: "0.7rem", fontWeight: 900,
                padding: "2px 8px", letterSpacing: "1px"
              }}>
                {shareCount}
              </span>
            )}
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="waveform">
             <span></span><span></span><span></span><span></span><span></span>
          </div>
          node_status: <span style={{color: "var(--neon-green)"}}>ONLINE</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div className="network-status">
             <div className="status-dot" style={{marginRight: "6px"}}></div>
             <span>Network: {contract ? "Connected (Localhost: 31337)" : "Disconnected"}</span>
          </div>
          <div className="header-right">
            <button
              className="theme-toggle-btn"
              onClick={() => window.location.reload()}
              title="Refresh App"
              style={{ borderColor: "var(--neon-cyan)", color: "var(--neon-cyan)" }}
            >
              ↺ REFRESH
            </button>
            <button className="theme-toggle-btn" onClick={toggleTheme} title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}>
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              {theme === "dark" ? "LIGHT" : "DARK"}
            </button>
            <div className="account-info" style={{color: "var(--text-main)"}}>
              {account ? `User ID: ${account.substring(0,6)}...${account.substring(account.length-4)}` : "AUTH REQUIRED"}
            </div>
          </div>
        </header>

        <section className="workspace">
          {activeTab === "dashboard" && <Dashboard account={account} contract={contract} showToast={showToast} />}
          
          {activeTab === "my_data" && (
            <div>
              <h2 className="view-title"><FolderHeart size={24} /> My Personal Data Vault</h2>
              <Display contract={contract} account={account} isOwnData={true} showToast={showToast} />
            </div>
          )}

          {activeTab === "upload" && (
            <div>
              <h2 className="view-title"><UploadCloud size={24} /> Upload Protocol</h2>
              <FileUpload account={account} provider={provider} contract={contract} showToast={showToast} showPending={showPending} hidePending={hidePending} />
            </div>
          )}

          {activeTab === "files" && (
            <div>
              <h2 className="view-title"><FileArchive size={24} /> Network Storage Search</h2>
              <Display contract={contract} account={account} isOwnData={false} showToast={showToast} />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;