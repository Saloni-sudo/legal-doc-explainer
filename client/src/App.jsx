
import ClauseExplainer from './components/ClauseExplainer';
import UploadAgreement from './components/UploadAgreement.jsx';
import HistoryList from './components/HistoryList.jsx';
import { useState } from 'react';

export default function App() {
    const [historyVersion, setHistoryVersion] = useState(0);
  return (
  <div>
       <ClauseExplainer />;
       <UploadAgreement onUploaded={() => setHistoryVersion((v) => v + 1)} />
      <HistoryList refreshKey={historyVersion} />
      
  </div>
  );
}
