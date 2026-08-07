// Usage of Table component for the Book Ticket case  <Table rows={rows} cols={cols} mode="Book" onClickBook={/* Provide onClickBook function */} />
// For the view and admin case  <Table rows={rows} cols={cols} />

import React from 'react';

const Table = ({ rows, cols, mode, onClickBook }) => {
    return (
        <div className="overflow-x-auto pl-10">
            <table className="table table-zebra">
                <thead>
                    <tr>
                        {cols.map((col, index) => (
                            <th key={index}>{col}</th>
                        ))}
                        {mode === "Book" && <th></th>}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((rowData, rowIndex) => (
                        <tr key={rowIndex}>
                            {rowData.map((value, colIndex) => (
                                <td key={colIndex}>{value}</td>
                            ))}
                            {mode === "Book" && (
                                <td>
                                    <button className="btn" onClick={() => onClickBook(rowData)}>
                                        Book
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
