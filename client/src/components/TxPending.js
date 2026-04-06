import "./TxPending.css";

const TxPending = ({ message }) => {
  return (
    <div className="tx-backdrop">
      <div className="tx-panel">
        <div className="tx-header">
          <span className="tx-label">AWAITING CONFIRMATION</span>
          <div className="tx-pulse-dot"></div>
        </div>

        <div className="tx-body">
          <div className="tx-spinner">
            <div className="tx-ring"></div>
            <div className="tx-ring tx-ring-2"></div>
          </div>
          <p className="tx-message">{message}</p>
          <p className="tx-sub">Check MetaMask to confirm the transaction</p>
        </div>

        <div className="tx-footer">
          <div className="tx-bar-track">
            <div className="tx-bar-fill"></div>
          </div>
          <span className="tx-footer-label">BROADCASTING TO CHAIN...</span>
        </div>
      </div>
    </div>
  );
};

export default TxPending;
