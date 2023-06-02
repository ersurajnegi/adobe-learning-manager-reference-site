import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import App from "./App";
import { Badges } from "./almLib/components/Badges/BadgesPage";

//import { Switch } from "@adobe/react-spectrum";

const Routr = (props: any) => {
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={<App locale={props.locale} messages={props.messages} />}
        />
        <Route path="/badges" element={<Badges />} />
      </Routes>
    </Router>
  );
};

export default Routr;
