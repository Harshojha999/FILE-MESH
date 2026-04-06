import { useEffect, useState } from "react";
import { UserMinus, Share2, Users, X } from "lucide-react";
import "./Modal.css";

const Modal = ({ setModalOpen, contract, showToast, showPending, hidePending }) => {
  const [accessList, setAccessList] = useState([]);
  const [addressInput, setAddressInput] = useState("");
  const [processing, setProcessing] = useState(false);

  const loadAccessList = async () => {
    if (!contract) return;
    try {
      const list = await contract.shareAccess();
      setAccessList(list);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadAccessList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract]);

  const sharing = async () => {
    if (!addressInput) return;
    setProcessing(true);
    showPending && showPending("GRANTING ACCESS — CONFIRM IN METAMASK...");
    try {
      const tx = await contract.allow(addressInput);
      await tx.wait();
      setAddressInput("");
      await loadAccessList();
      hidePending && hidePending();
      showToast && showToast("ACCESS GRANTED TO NODE", "success");
    } catch (e) {
      console.error(e);
      hidePending && hidePending();
      showToast && showToast("ERROR: GRANT FAILED OR ALREADY ACTIVE", "error");
    }
    setProcessing(false);
  };

  const revoke = async (address) => {
    setProcessing(true);
    showPending && showPending("REVOKING ACCESS — CONFIRM IN METAMASK...");
    try {
      const tx = await contract.disallow(address);
      await tx.wait();
      await loadAccessList();
      hidePending && hidePending();
      showToast && showToast("ACCESS REVOKED FROM NODE", "success");
    } catch (e) {
      console.error(e);
      hidePending && hidePending();
      showToast && showToast("ERROR: REVOCATION FAILED", "error");
    }
    setProcessing(false);
  };

  const activeList = accessList.filter(item => item.access === true);

  return (
    <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <div>
            <span className="modal-title"><Users size={18} style={{verticalAlign:"middle", marginRight:"8px"}}/>ACCESS CONTROL</span>
            <span className="modal-subtitle">Manage who can view your data</span>
          </div>
          <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Grant Section */}
        <div className="modal-section">
          <div className="modal-section-label">GRANT ACCESS</div>
          <div className="modal-input-row">
            <input
              type="text"
              className="modal-input"
              placeholder="TARGET WALLET ADDRESS (0x...)"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sharing()}
            />
            <button
              className="modal-grant-btn"
              onClick={sharing}
              disabled={processing || !addressInput}
            >
              <Share2 size={14} />
              {processing ? "..." : "GRANT"}
            </button>
          </div>
        </div>

        {/* Active Connections Section */}
        <div className="modal-section modal-section-list">
          <div className="modal-section-label">
            ACTIVE CONNECTIONS
            <span className="modal-count">{activeList.length}</span>
          </div>

          {activeList.length === 0 ? (
            <div className="modal-empty">
              <span>◎</span>
              <p>NO EXTERNAL ACCESS GRANTED</p>
            </div>
          ) : (
            <ul className="modal-access-list">
              {activeList.map((item, i) => (
                <li key={i} className="modal-access-item">
                  <span className="modal-access-addr">
                    {item.user.substring(0, 10)}...{item.user.substring(item.user.length - 8)}
                  </span>
                  <button
                    className="modal-revoke-btn"
                    onClick={() => revoke(item.user)}
                    disabled={processing}
                  >
                    <UserMinus size={13} /> REVOKE
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
};

export default Modal;