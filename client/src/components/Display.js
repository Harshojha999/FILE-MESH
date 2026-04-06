import { useState, useEffect } from "react";
import { Download, Copy, Maximize2, X, Search } from "lucide-react";
import "./Display.css";

const Display = ({ contract, account, isOwnData = false, showToast }) => {
  const [data, setData] = useState(null);
  const [addressInput, setAddressInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lightboxObj, setLightboxObj] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  const handleImgError = (index) => {
    setBrokenImages(prev => ({ ...prev, [index]: true }));
  };

  const getdata = async (targetAddress) => {
    if (!contract) {
      if (showToast) showToast("NO CONNECTION TO BLOCKCHAIN", "error");
      return;
    }

    setLoading(true);
    let dataArray;

    try {
      dataArray = await contract.display(targetAddress || account);
    } catch (e) {
      if (showToast) showToast("NO ACCESS OR NODE DOES NOT EXIST", "error");
      setLoading(false);
      return;
    }

    if (!dataArray || dataArray.length === 0) {
      setData([]);
      setLoading(false);
      return;
    }

    const formattedUrls = dataArray.map((item) =>
      item.startsWith("ipfs://")
        ? `https://gateway.pinata.cloud/ipfs/${item.substring(7)}`
        : item
    );

    setData(formattedUrls);
    setLoading(false);
  };

  useEffect(() => {
    if (isOwnData && contract && account) {
      getdata(account);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract, account, isOwnData]);

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    if (showToast) showToast("IPFS HASH COPIED FOR SHARING", "success");
  };

  return (
    <div className="explorer-panel">
      {/* Panel Header */}
      <div className="explorer-header">
        <div>
          <span className="explorer-title">
            {isOwnData ? "PERSONAL DATA VAULT" : "NETWORK DATA EXPLORER"}
          </span>
          <span className="explorer-subtitle">
            {isOwnData
              ? "Your files stored on-chain"
              : "Query any wallet's decentralised storage"}
          </span>
        </div>
        {data !== null && (
          <span className="explorer-count">
            {data.length} BLOCK{data.length !== 1 ? "S" : ""}
          </span>
        )}
      </div>

      {/* Search Bar (only for explorer mode) */}
      {!isOwnData && (
        <div className="explorer-search-row">
          <input
            type="text"
            className="explorer-input"
            placeholder="ENTER TARGET WALLET ADDRESS (0x...)"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && getdata(addressInput)}
          />
          <button
            className="explorer-search-btn"
            onClick={() => getdata(addressInput)}
            disabled={loading}
          >
            <Search size={16} />
            {loading ? "SCANNING..." : "QUERY"}
          </button>
        </div>
      )}

      {/* Image Grid */}
      <div className="explorer-body">
        {data === null ? (
          <div className="explorer-empty">
            <div className="explorer-empty-icon">◎</div>
            <p>{isOwnData ? "LOADING YOUR DATA..." : "ENTER AN ADDRESS TO QUERY THE NETWORK"}</p>
          </div>
        ) : loading ? (
          <div className="explorer-empty">
            <div className="explorer-empty-icon scanning">◎</div>
            <p>SCANNING NETWORK BLOCKS...</p>
          </div>
        ) : data.length > 0 ? (
          <div className="image-grid">
            {data.map((url, i) => {
              const isPdf = url.toLowerCase().includes('.pdf');
              const isBroken = brokenImages[i];
              const showFileCard = isPdf || isBroken;
              const fileExt = isPdf ? 'PDF' : url.split('.').pop()?.toUpperCase().slice(0,4) || 'FILE';
              return (
                <div className="image-card" key={i}>
                  {showFileCard ? (
                    <div className="file-card-inner">
                      <div className="file-type-badge" style={{ background: isPdf ? '#e53e3e' : '#805ad5' }}>
                        {fileExt}
                      </div>
                      <span className="file-card-label">Document #{i + 1}</span>
                    </div>
                  ) : (
                    <img
                      src={url}
                      alt={`block-${i}`}
                      onError={() => handleImgError(i)}
                    />
                  )}
                  <div className="image-overlay">
                    <button onClick={() => copyToClipboard(url)} title="Copy Link"><Copy size={16} /></button>
                    {!showFileCard && (
                      <button onClick={() => setLightboxObj(url)} title="View Fullscreen"><Maximize2 size={16} /></button>
                    )}
                    <a href={url} download target="_blank" rel="noreferrer">
                      <button title="Download"><Download size={16} /></button>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="explorer-empty">
            <div className="explorer-empty-icon">✕</div>
            <p>NO BLOCKS FOUND IN THIS SECTOR</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxObj && (
        <div className="lightbox-overlay" onClick={() => setLightboxObj(null)}>
          <button className="lightbox-close" onClick={() => setLightboxObj(null)}>
            <X size={32} />
          </button>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxObj} alt="fullscreen" />
            <div className="lightbox-footer">
              <span>{lightboxObj}</span>
              <a href={lightboxObj} download target="_blank" rel="noreferrer">
                <button className="explorer-search-btn small">DOWNLOAD</button>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Display;