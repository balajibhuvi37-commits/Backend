
import { useRef } from "react";

const ScrollContent = () => {

    const homeRef = useRef(null);
    const aboutRef = useRef(null);
    const contactRef = useRef(null);

    const goHome = () => {
        homeRef.current.scrollIntoView({ behavior: "smooth" });
    };

    const goAbout = () => {
        aboutRef.current.scrollIntoView({ behavior: "smooth" });
    };

    const goContact = () => {
        contactRef.current.scrollIntoView({ behavior: "smooth" });
    };

    const backToTop = () => {
        homeRef.current.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <div>
            <nav className="flex gap-4 p-4 bg-gray-200 justify-center">
                <button onClick={goHome}>Home</button>
                <button onClick={goAbout}>About</button>
                <button onClick={goContact}>Contact</button>
            </nav>

            <section ref={homeRef} style={{ height: "100vh", background: "lightblue" }}>
                <h1>Home</h1>
            </section>

            <section ref={aboutRef} style={{ height: "100vh", background: "lightgreen" }}>
                <h1>About</h1>
            </section>

            <section ref={contactRef} style={{ height: "100vh", background: "lightpink" }}>
                <h1>Contact</h1>
            </section>

            <button onClick={backToTop}>Back to Top</button>
        </div>
    );
};

export default ScrollContent;
