import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import ClubManagement from "@/pages/ClubManagement";
import SquadManagement from "@/pages/SquadManagement";
import MatchCenter from "@/pages/MatchCenter";
import LeagueTable from "@/pages/LeagueTable";
import TransferMarket from "@/pages/TransferMarket";
import Rankings from "@/pages/Rankings";
import ReportCenter from "@/pages/ReportCenter";
import FacilityCenter from "@/pages/FacilityCenter";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/club" element={<ClubManagement />} />
          <Route path="/squad" element={<SquadManagement />} />
          <Route path="/match" element={<MatchCenter />} />
          <Route path="/league" element={<LeagueTable />} />
          <Route path="/transfer" element={<TransferMarket />} />
          <Route path="/rankings" element={<Rankings />} />
          <Route path="/report" element={<ReportCenter />} />
          <Route path="/facility" element={<FacilityCenter />} />
          <Route path="/calendar" element={<div className="text-center text-xl py-20 text-gray-400">赛程页面 - Coming Soon</div>} />
          <Route path="/settings" element={<div className="text-center text-xl py-20 text-gray-400">设置页面 - Coming Soon</div>} />
        </Route>
      </Routes>
    </Router>
  );
}
