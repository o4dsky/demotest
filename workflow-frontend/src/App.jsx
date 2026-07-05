import { BrowserRouter, Routes, Route } from "react-router-dom";
import WorkflowDashboard from "./pages/WorkflowDashboard";
import WorkflowView from "./pages/WorkflowView";
import WorkflowEditor from "./pages/WorkflowEditor";
import { ReactFlowProvider } from "reactflow";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WorkflowDashboard />} />

        <Route path="/workflow/:id" element={<WorkflowView />} />

        <Route
          path="/workflow/:id/edit"
          element={
            <ReactFlowProvider>
              <WorkflowEditor />
            </ReactFlowProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
