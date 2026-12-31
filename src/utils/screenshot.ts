/** Working with a picture a person picks on their phone. Both run on the phone itself. */

/**
 * Reads the text in a picture with Tesseract.js. Nothing is sent to a server.
 * The reader is loaded only when it is first needed, so it adds nothing to the app's opening.
 */
export async function readTextIn(image: File): Promise<string> {
  const { createWorker, PSM } = await import("tesseract.js");
  const worker = await createWorker("eng");
  try {
    // A payment screen is one column of text in different sizes. Tesseract's default layout
    // guess drops the large amount line; told it is a single column, it reads every line.
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_COLUMN });
    const { data } = await worker.recognize(image);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

/** A small copy of a picture as a JPEG data URL, so it can be saved without filling the phone. */
export async function smallCopyOf(image: File, maxWidth = 480): Promise<string> {
  const bitmap = await createImageBitmap(image);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw the picture");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.6);
}
