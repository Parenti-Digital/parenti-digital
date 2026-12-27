import ConfirmDelete from "@/components/admin/ConfirmDelete";
import PrivateFileLink from "@/components/admin/PrivateFileLink";
import UploadButton from "@/components/admin/UploadButton";

// `update` takes a function from the current files to the new ones.
export default function ProjectFiles({ files, update }) {
  return (
    <section className="border border-border bg-card/40 p-5 lg:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-bold">Files</h2>
        <UploadButton label="Upload file" onUploaded={(file) => update((current) => [...current, file])} />
      </div>
      {files.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No files yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {files.map((file) => (
            <li key={file.file_uri} className="flex items-center justify-between gap-4">
              <PrivateFileLink uri={file.file_uri}>{file.name}</PrivateFileLink>
              <ConfirmDelete
                label={`Remove ${file.name}`}
                title={`Remove ${file.name}?`}
                description="This removes the file from the project."
                onConfirm={() =>
                  update((current) => current.filter((item) => item.file_uri !== file.file_uri))
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}