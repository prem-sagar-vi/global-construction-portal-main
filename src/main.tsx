import ReactDOM from "react-dom/client";

import App from "./App";
// @ts-ignore CSS is loaded by the bundler; no TypeScript declaration is required here.
import "./styles/globals.css";

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
