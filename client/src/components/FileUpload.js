import { useState } from "react";
import axios from "axios";
import "./FileUpload.css";

const FileUpload = ({ contract, account, provider, showToast, showPending, hidePending }) => {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("No file selected");
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      showToast ? showToast("PLEASE SELECT A FILE FIRST", "error") : alert("Please select a file first");
      return;
    }

    if (!contract) {
      showToast ? showToast("CONTRACT NOT LOADED - CONNECT WALLET", "error") : alert("Contract not loaded. Please connect wallet.");
      return;
    }

    try {
      setUploading(true);
      showPending && showPending("UPLOADING FILE TO IPFS...");

      const formData = new FormData();
      formData.append("file", file);

      const resFile = await axios({
        method: "post",
        url: "https://api.pinata.cloud/pinning/pinFileToIPFS",
        data: formData,
        headers: {
          pinata_api_key: process.env.REACT_APP_PINATA_API_KEY,
          pinata_secret_api_key: process.env.REACT_APP_PINATA_SECRET_KEY,
          "Content-Type": "multipart/form-data",
        },
      });

      const ImgHash = `https://gateway.pinata.cloud/ipfs/${resFile.data.IpfsHash}`;
      showPending && showPending("WRITING BLOCK TO BLOCKCHAIN...");
      const tx = await contract.add(account, ImgHash);
      await tx.wait();

      hidePending && hidePending();
      showToast && showToast("TRANSACTION CONFIRMED: FILE ADDED TO CHAIN", "success");
      setFileName("No file selected");
      setFile(null);

    } catch (error) {
      hidePending && hidePending();
      if (error.code === "ACTION_REJECTED" || error.code === 4001) {
        showToast && showToast("TRANSACTION REJECTED BY USER", "error");
      } else if (error.message?.includes("Pinata")) {
        showToast && showToast("ERROR: PINATA UPLOAD FAILED", "error");
      } else {
        console.error("Upload error:", error);
        showToast && showToast("CRITICAL: UPLOAD FAILED - SEE CONSOLE", "error");
      }
    } finally {
      setUploading(false);
    }
  };

  const retrieveFile = (e) => {
    const data = e.target.files[0];
    if (data) {
      setFile(data);
      setFileName(data.name);
    }
    e.preventDefault();
  };

  return (
    <div className="upload-panel">
      <div className="upload-panel-header">
        <span className="upload-panel-title">UPLOAD PROTOCOL</span>
        <span className="upload-panel-subtitle">Broadcast file to decentralised network</span>
      </div>

      <form className="upload-form" onSubmit={handleSubmit}>
        <label htmlFor="file-upload" className="upload-dropzone">
          <div className="dropzone-icon">▲</div>
          <div className="dropzone-text">
            {fileName !== "No file selected" ? (
              <span className="dropzone-filename">■ {fileName}</span>
            ) : (
              <>
                <strong>CLICK TO SELECT FILE</strong>
                <span>All file types supported</span>
              </>
            )}
          </div>
          <input
            disabled={!account || uploading}
            type="file"
            id="file-upload"
            name="data"
            onChange={retrieveFile}
          />
        </label>

        <button
          type="submit"
          className="upload-submit-btn"
          disabled={!file || uploading}
        >
          {uploading ? (
            <span>◈ TRANSMITTING TO IPFS...</span>
          ) : (
            <span>◈ BROADCAST TO NETWORK</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default FileUpload;