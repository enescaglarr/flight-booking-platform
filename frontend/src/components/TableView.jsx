function TableView({row, col}) {

  return (
    <div className="overflow-x-auto">
      <table className="table table-zebra">
        {/* head */}
        <thead>
          <tr>
            <th></th>
            {row.map((item, index) => (
              <th key={index}>{item}</th>
            ))}
          </tr>
        </thead>
        <tbody>
        {col.map((item,index) => (
            <tr key={index}>
              <th>{index + 1}</th>
              {item.map((colItem,colIndex) => (
                <th key={colIndex}>{colItem}</th>
              ))}
            </tr>
        ))}
        </tbody>
      </table>
    </div>
  );
}
export default TableView;
