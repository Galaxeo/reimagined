// @ts-nocheck
import { Suspense, useState, useRef } from "react";
import "./App.css";
import About from "./About.tsx";
import Works from "./Works.tsx";
import { useLocation, useNavigate } from "react-router";
import Menu from "./Menu.tsx";
import { grid } from "ldrs";

grid.register();

function App() {
  // other pages (e.g. hobbies) send people back here with the section to open
  const location = useLocation();
  const [currentPage, setCurrentPage] = useState(location.state?.section ?? "about");
  const title = useRef(null);
  const subtitle = useRef(null);

  function handleCurrentPage(page: string) {
    if (page == currentPage) {
      return;
    }
    if (title.current != null) {
      const titleEle = title.current as HTMLElement;
      titleEle.classList.add("deleting");
      // uncomment for svarog
      // const subtitleEle = subtitle.current as HTMLElement;
      // subtitleEle.classList.add("deleting");
    }
    setCurrentPage(page);
  }
  const navigate = useNavigate();
  function navigateToSvarog() {
    console.log("navigating to svarog");
    navigate("/svarog");
  }
  function navigateToBadminton() {
    console.log("navigating to badminton");
    navigate("/badminton");
  }

  return (
    <>
      <Suspense fallback={<l-grid size="60" speed="1.5" color="var(--text)"></l-grid>}>
        <Menu current={currentPage} onSelect={handleCurrentPage} />
        <div
          style={{
            marginTop: "10vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            height: "70vh",
          }}
        >
          {currentPage === "about" && <About></About>}
          {currentPage === "works" && <Works></Works>}
          {currentPage === "" && (
            <>
              <h1 ref={title} className="middleLogo">
                cheok.works
              </h1>
              {/* <h3 ref={subtitle} className="middleLogo"> */}
              {/*   working on <a onClick={navigateToSvarog}>svarog</a> */}
              {/* </h3> */}
            </>
          )}
        </div>
      </Suspense>
    </>
  );
}

export default App;
