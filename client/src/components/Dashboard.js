import React, { useState, useEffect } from 'react';
import { User, Activity, Database, Users, Copy } from 'lucide-react';

const Dashboard = ({ account, contract, showToast }) => {
  const [fileCount, setFileCount] = useState(0);
  const [latestFile, setLatestFile] = useState(null);
  const [activeShares, setActiveShares] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!contract || !account) {
        setFileCount(0); setLatestFile(null); setActiveShares(0);
        setIsLoading(false);
        return;
      }
      try {
        const dataArray = await contract.display(account);
        if (dataArray && dataArray.length > 0) {
          setFileCount(dataArray.length);
          setLatestFile(dataArray[dataArray.length - 1]);
        } else { setFileCount(0); setLatestFile(null); }
      } catch (e) { setFileCount(0); }

      try {
        const accessArr = await contract.shareAccess();
        setActiveShares(accessArr.filter(a => a.access === true).length);
      } catch (e) { /* no shares yet */ }

      setIsLoading(false);
    };
    fetchStats();
  }, [contract, account]);
  const copyAddress = () => {
    if (!account) return;
    navigator.clipboard.writeText(account);
    if (showToast) showToast("WALLET ADDRESS COPIED TO TERMINAL", "success");
  };
  return (
    <div className="dashboard-container">
      <h2 className="view-title">Network Telemetry <span style={{fontSize:"0.9rem", opacity:0.5}}>(Live On-Chain Data)</span></h2>

      {/* ── USER PROFILE CARD ── */}
      <div className="profile-card">
        <div className="profile-avatar">
          <User size={36} color="var(--neon-cyan)" />
        </div>
        <div>
          <div className="profile-label">Identified Operator</div>
          <div className="profile-address-row">
            <div className="profile-address">
              {account
                ? `${account.substring(0, 10)}...${account.substring(account.length - 8)}`
                : 'Not Authenticated'}
            </div>
            {account && (
              <button 
                className="profile-copy-btn" 
                onClick={copyAddress}
                title="Copy Full Address"
              >
                <Copy size={12} />
              </button>
            )}
          </div>
          <div className="profile-status">
            <Activity size={12} /> Node Link Active
          </div>
        </div>
      </div>

      {/* ── METRIC WIDGETS ── */}
      <div className="dashboard-grid">
        <div className="widget" style={{ borderLeft: '4px solid var(--neon-pink)' }}>
          <div className="widget-title">
            <Database size={14} style={{ marginRight: 6 }} />Total Files Uploaded
          </div>
          <div className="widget-value">{isLoading ? '...' : fileCount} Blocks</div>
        </div>

        <div className="widget" style={{ borderLeft: '4px solid var(--neon-yellow)' }}>
          <div className="widget-title">
            <Users size={14} style={{ marginRight: 6 }} />Active Network Shares
          </div>
          <div className="widget-value" style={{ color: 'var(--neon-yellow)' }}>
            {isLoading ? '...' : activeShares} Peers
          </div>
        </div>

        <div className="widget" style={{ borderLeft: '4px solid var(--neon-cyan)' }}>
          <div className="widget-title">
            <Activity size={14} style={{ marginRight: 6 }} />Network Interface
          </div>
          <div className="widget-value" style={{ color: 'var(--neon-cyan)', fontSize: '1.2rem' }}>
            Hardhat (31337)
          </div>
        </div>
      </div>

      {/* ── LATEST IPFS RECORD ── */}
      <div className="graph-panel" style={{ height: 'auto', paddingBottom: 30 }}>
        <div className="widget-title" style={{ marginBottom: 16 }}>Recent Upload Record</div>
        {latestFile ? (
          <div className="latest-file-block">
            <span className="latest-file-label">LATEST IPFS ROUTE</span>
            <a href={latestFile} target="_blank" rel="noopener noreferrer" className="latest-file-link">
              {latestFile}
            </a>
          </div>
        ) : (
          <p className="dashboard-empty">
            {isLoading ? 'Fetching data from blockchain...' : 'No uploads found on this address.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
