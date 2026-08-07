import React from "react";
import { createPortal } from "react-dom";

function AddBalanceModal({ isOpen, onClose, onAddBalance }) {
  if (!isOpen) return null;

  const handleAddClick = () => {
    const amount = parseFloat(document.getElementById("balanceInput").value);
    onAddBalance(amount);
  };

  const handlePreset = (amount) => {
    const input = document.getElementById("balanceInput");
    if (input) input.value = amount;
  };

  return createPortal(
    <div className="modal modal-open">
      <div className="modal-box rounded-2xl shadow-2xl p-8 text-center relative">
        <button
          className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>

        <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl">
          💳
        </div>
        <h3 className="font-bold text-xl text-gray-800 mt-4">Add to Your Balance</h3>
        <p className="text-sm text-gray-500 mt-1">
          Enter an amount to top up your wallet.
        </p>

        <label htmlFor="balanceInput" className="block text-sm font-medium text-gray-600 mt-6 mb-1 text-left">
          Amount
        </label>
        <div className="relative">
          <input
            type="number"
            id="balanceInput"
            min="0"
            className="border w-full text-base px-3 py-2 pr-12 focus:outline-none focus:ring-0 focus:border-primary bg-white rounded-md"
            placeholder="e.g. 500"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
            TL
          </span>
        </div>

        <div className="flex justify-center gap-2 mt-3">
          {[100, 250, 500, 1000].map((amount) => (
            <button
              key={amount}
              type="button"
              className="btn btn-xs btn-outline btn-primary bg-white"
              onClick={() => handlePreset(amount)}
            >
              {amount}
            </button>
          ))}
        </div>

        <button
          className="btn btn-primary text-white border-none w-full mt-6"
          onClick={handleAddClick}
        >
          Add to Balance
        </button>
      </div>
    </div>,
    document.body
  );
}

export default AddBalanceModal;
