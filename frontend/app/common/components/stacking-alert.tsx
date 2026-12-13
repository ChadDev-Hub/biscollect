"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { Alert, AlertType } from "@/types/alert";
type Props = {
  children: React.ReactNode;
};

type StackingAlertContextType = {
  appendAlerts: (alert: Alert) => void;
};

const alertStyle: Record<AlertType, string> = {
  success: "alert alert-success alert-soft",
  warning: "alert alert-warning alert-soft",
  error: "alert alert-error alert-soft",
  info: "alert alert-info alert-soft",
};

const StackingAlertContext = createContext<StackingAlertContextType>({
  appendAlerts: () => {},
});

const StackingAlert = ({ children }: Props) => {
  const [alert, setAlert] = useState<Alert[]>([]);
  const [removingAlert, setRemovingAlert] = useState<string | null>(null);

  const appendAlerts = (newAlert: Alert) => {
    setAlert((prevAlerts) => {
      if (prevAlerts.some((item) => item.id === newAlert.id)) {
        return prevAlerts;
      }
      return [newAlert, ...prevAlerts];
    });
  };

  const removeAlert = (alertId: string) => {
    setRemovingAlert(alertId);
    setTimeout(() => {
      setAlert((prev) => prev.filter((item) => item.id !== alertId));
      setRemovingAlert((prev) => (prev === alertId ? null : prev));
    }, 500);
  };
  useEffect(() => {
    if (alert.length === 0) return;

    const timer = setTimeout(() => {
      removeAlert(alert[0].id);
    }, 1000);

    return () => clearTimeout(timer);
  }, [alert]);

  const handleRemoveAlert = (alertid: string) => {
    removeAlert(alertid);
  };

  return (
    <StackingAlertContext.Provider value={{ appendAlerts }}>
      <div className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xs max-h-[40%] overflow-visible">
        <div className="flex flex-col gap-2 overflow-visible">
          {alert.map((item) => (
            <div
              key={item.id}
              className={`
          ${alertStyle[item.alertType]}
          relative flex w-full flex-col items-center justify-center
          duration-500 ease-in-out
          transition-all
          ${
            removingAlert === item.id
              && "-translate-x-full opacity-0 pointer-events-none"
          }
        `}
            >
              <div className="w-full">
                <p className="font-bold text-primary text-center">
                  {item.message.text} :
                </p>

                <p className="text-xs italic text-secondary text-center">
                  {item.message.id}
                </p>

                <p className="text-xs text-center text-base-content">
                  {item.message.responseMessage}
                </p>

                <button
                  onClick={() => handleRemoveAlert(item.id)}
                  className="btn absolute btn-xs top-2 right-2 btn-circle"
                >
                  X
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {children}
    </StackingAlertContext.Provider>
  );
};

const useStackingAlert = () => {
  const context = useContext(StackingAlertContext);
  if (context === undefined) {
    throw new Error("useAlert must be used within a AlertProvider");
  }
  return context;
};

export { useStackingAlert };
export default StackingAlert;
