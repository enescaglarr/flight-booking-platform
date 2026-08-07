function Header({ transparent = false }) {
  return (
    <div className={`navbar ${transparent ? "bg-transparent" : "bg-primary"}`}>
      <a className="btn btn-ghost text-xl text-white">SuFlight</a>
    </div>
  );
}

export default Header;
