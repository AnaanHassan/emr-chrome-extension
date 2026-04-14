import React, { useContext, useEffect, useMemo, useState } from "react";

import "../../../styles.css";

import { getActiveTab, getCurrentPatientId } from "../../../api/emr-api";
import ErrorMessage from "./error-message";
import LoadingSpinner from "./loading-spinner";
import RadiologyBrowser from "./radiology-browser";
import PatientInformation from "./patient-info";
import { CopyPlusIcon, ExternalLink, RefreshCwIcon } from "lucide-react";
import { ToolBar, ToolBarButton } from "./toolbar";
import { ActiveTabContext } from "./activetab-context";

function getUrlParams() {
    const queryString = window.location.search;
    return new URLSearchParams(queryString);
}

export default function App() {
    const activeTab = useContext(ActiveTabContext);
    const [patientId, setPatientId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const isPopUpWindow = useMemo(() => !getUrlParams().has("tabid"));

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                setPatientId(await getCurrentPatientId(activeTab.id));
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleNewWindow = () => {
        const url = !!activeTab.id
            ? `popup.html?tabid=${activeTab.id}`
            : `popup.html`;

        chrome.windows.create(
            { url: chrome.runtime.getURL(url), type: "popup" },
            (window) => {}
        );

        if (isPopUpWindow) {
            window.close();
        }
    };

    const handleSyncPatient = async () => {
        setLoading(true);
        try {
            setPatientId(await getCurrentPatientId(activeTab.id));
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="w-full h-full flex">
                <LoadingSpinner />
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full h-full flex">
                <ErrorMessage title="Error" message={error.message} />
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col">
            <div className="flex items-center justify-between border-b border-gray-200 px-1.5 py-1">
                <div className="text-sm">
                    <div className="font-mono">
                        {patientId
                            ? `IGMH${Number(patientId).toString().padStart(10, "0")}`
                            : "No patient selected"}
                    </div>
                    <PatientInformation patientId={patientId} />
                </div>
                <ToolBar>
                    {isPopUpWindow ? (
                        <ToolBarButton title="Popout" onClick={handleNewWindow}>
                            <ExternalLink width={16} height={16} />
                        </ToolBarButton>
                    ) : (
                        <>
                            <ToolBarButton
                                title="Sync Patient"
                                onClick={handleSyncPatient}
                            >
                                <RefreshCwIcon width={16} height={16} />
                            </ToolBarButton>
                            <ToolBarButton
                                title="New Window"
                                onClick={handleNewWindow}
                            >
                                <CopyPlusIcon width={16} height={16} />
                            </ToolBarButton>
                        </>
                    )}
                </ToolBar>
            </div>
            <RadiologyBrowser patientId={patientId} />
        </div>
    );
}
