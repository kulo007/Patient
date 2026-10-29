import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Compresses a profile photo to fit within MAX_SIZE_KB.
 *
 * Strategy:
 *  1. Resize to 400×400 px (square crop is already done by the image picker).
 *  2. Start at 80% JPEG quality and progressively reduce by 10% per step
 *     until the file is ≤ MAX_SIZE_KB or quality reaches the floor (20%).
 *
 * @param uri       Source image URI from expo-image-picker
 * @returns         Compressed local URI, always a JPEG
 */

const MAX_SIZE_KB = 200;          // Target maximum output size
const INITIAL_QUALITY = 0.8;     // Start quality
const QUALITY_STEP   = 0.1;      // Reduce by this each iteration
const MIN_QUALITY    = 0.2;      // Never go below this
const OUTPUT_SIZE_PX = 400;      // Output width & height in pixels

export async function compressProfileImage(uri: string): Promise<string> {
  let quality = INITIAL_QUALITY;
  let resultUri = uri;

  while (quality >= MIN_QUALITY) {
    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: OUTPUT_SIZE_PX, height: OUTPUT_SIZE_PX } }],
      { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
    );

    resultUri = manipResult.uri;

    // Check actual file size on disk
    const info = await FileSystem.getInfoAsync(resultUri, { size: true });
    const sizeKB = (info as any).size ? (info as any).size / 1024 : 0;

    if (sizeKB <= MAX_SIZE_KB || quality <= MIN_QUALITY) {
      break;
    }

    quality = Math.max(parseFloat((quality - QUALITY_STEP).toFixed(1)), MIN_QUALITY);
  }

  // Save to persistent document directory so it survives app restarts
  const fileName = `profile_${Date.now()}.jpg`;
  const permanentUri = `${FileSystem.documentDirectory}${fileName}`;
  await FileSystem.copyAsync({ from: resultUri, to: permanentUri });

  return permanentUri;
}
