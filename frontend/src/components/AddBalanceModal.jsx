import React from "react";

function AddBalanceModal({ isOpen, onClose, onAddBalance }) {
  if (!isOpen) return null;

  const handleAddClick = () => {
    const amount = parseFloat(document.getElementById("balanceInput").value);
    onAddBalance(amount);
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg">Add to Your Balance</h3>
        <input
          type="number"
          id="balanceInput"
          className="input input-bordered w-full max-w-xs my-4"
          placeholder="Amount in TL"
        />
        <div className="modal-action">
          <button className="btn" onClick={handleAddClick}>
            Add
          </button>
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddBalanceModal;
