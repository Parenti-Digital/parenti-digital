import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

// Calls onUploaded with { name, file_uri }. The file has no public address.
export default function UploadButton({ label, accept, onUploaded }) {
  const input = useRef(null);
  const upload = useMutation({
    mutationFn: async (file) => {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      return { name: file.name, file_uri };
    },
    onSuccess: onUploaded,
    onError: () => toast.error("Could not upload that file."),
  });

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        aria-label={label}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files[0];
          event.target.value = "";
          if (file) upload.mutate(file);
        }}
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={upload.isPending}
        onClick={() => input.current.click()}
      >
        <Upload className="h-4 w-4" aria-hidden="true" />
        {upload.isPending ? "Uploading..." : label}
      </Button>
    </>
  );
}