import { useOnline } from "@hamur/adapter-react";
import { WifiOff } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

export function OfflineIndicator() {
  const online = useOnline();
  const toastId = useRef<number | string | undefined>(undefined);

  useEffect(() => {
    if (!online) {
      toastId.current = toast.error("You're offline — reconnecting…", {
        duration: Infinity,
        icon: <WifiOff aria-hidden className="size-4" />,
      });
    } else if (toastId.current !== undefined) {
      toast.dismiss(toastId.current);
      toastId.current = undefined;
    }
  }, [online]);

  return null;
}
