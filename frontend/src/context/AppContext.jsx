import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
    const [results, setResults] = useState([]);
    const [summary, setSummary] = useState(null);
    const [countryRisk, setCountryRisk] = useState([]);
    const [routeRisk, setRouteRisk] = useState([]);
    const [importerRisk, setImporterRisk] = useState([]);
    const [importerAnomalyScatter, setImporterAnomalyScatter] = useState([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [uploadedFileName, setUploadedFileName] = useState('');
    const [selectedContainer, setSelectedContainer] = useState(null);
    const [analysisProgress, setAnalysisProgress] = useState(0);
    const [analysisStage, setAnalysisStage] = useState('');

    return (
        <AppContext.Provider value={{
            results, setResults,
            summary, setSummary,
            countryRisk, setCountryRisk,
            routeRisk, setRouteRisk,
            importerRisk, setImporterRisk,
            importerAnomalyScatter, setImporterAnomalyScatter,
            isAnalyzing, setIsAnalyzing,
            uploadedFileName, setUploadedFileName,
            selectedContainer, setSelectedContainer,
            analysisProgress, setAnalysisProgress,
            analysisStage, setAnalysisStage,
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    return useContext(AppContext);
}
