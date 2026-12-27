import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function PrivateFileLink({ uri, children }) {
  const open = async () => {
    // Opened before the request, or the browser blocks it as a popup.
    const tab = window.open("", "_blank");
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      if (!tab) {
        window.location.assign(signed_url);
        return;
      }
      tab.opener = null;
      tab.location.replace(signed_url);
    } catch {
      tab?.close();
      toast.error("Could not open that file.");
    }
  };
  return (
    <button type="button" onClick={open} className="break-all text-left text-sm font-semibold underline underline-offset-4 hover:text-primary">
      {children}
    </button>
  );
}