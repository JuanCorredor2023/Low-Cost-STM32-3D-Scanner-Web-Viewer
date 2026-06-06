interface FilePickerAcceptType {
  description: string;
  accept: Record<string, string[]>;
}

interface SaveFilePickerOptions {
  suggestedName: string;
  types: FilePickerAcceptType[];
}

interface FileSystemWritableFileStream {
  write(data: BlobPart): Promise<void>;
  close(): Promise<void>;
}

interface FileSystemFileHandle {
  createWritable(): Promise<FileSystemWritableFileStream>;
}

type NavigatorWithSavePicker = Window & {
  showSaveFilePicker?: (
    options: SaveFilePickerOptions
  ) => Promise<FileSystemFileHandle>;
};

export async function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string
): Promise<void> {
  const blob = new Blob([content], { type: mimeType });
  const savePicker = (window as NavigatorWithSavePicker).showSaveFilePicker;

  if (typeof savePicker === "function") {
    try {
      const fileHandle = await savePicker({
        suggestedName: filename,
        types: [
          {
            description: filename.endsWith(".csv") ? "CSV file" : "OBJ point cloud",
            accept: {
              [mimeType.split(";")[0]]: [filename.slice(filename.lastIndexOf("."))],
            },
          },
        ],
      });

      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.click();

  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
