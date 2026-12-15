import parrot from "../assets/parrot.png";

function Header() {
  return (
    <header className="header">
      <img className="header-logo" src={parrot} alt="" />
      <div>
        <h1>PollyGlot</h1>
        <p>Perfect Translation Every Time</p>
      </div>
    </header>
  );
}

export default Header;
