/**
 * Processes images for better visibility on dark backgrounds
 * 1. Converts to pure black and white (no grayscale)
 * 2. Removes white background (makes transparent)
 * 3. Converts black pixels to white for dark background visibility
 */
export async function removeWhiteBackground(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      // Draw image on canvas
      ctx.drawImage(img, 0, 0);

      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Step 1: Convert to pure black and white using threshold
      // Step 2 & 3: Remove white and invert to white
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        // Calculate luminance
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

        // Threshold: if luminance > 127 (midpoint), it's white; otherwise black
        if (luminance > 127) {
          // This is a white pixel - make it transparent
          data[i + 3] = 0;
        } else {
          // This is a black pixel - convert to white
          data[i] = 255;     // R
          data[i + 1] = 255; // G
          data[i + 2] = 255; // B
          data[i + 3] = a;   // Keep original alpha
        }
      }

      ctx.putImageData(imageData, 0, 0);
      const result = canvas.toDataURL("image/png");
      resolve(result);
    };

    img.onerror = () => {
      resolve(dataUrl);
    };

    img.src = dataUrl;
  });
}
