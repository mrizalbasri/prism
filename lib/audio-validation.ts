export const ALLOWED_TTS_VOICES = new Set([
  "en_US-lessac-medium",
  "en_US-ryan-medium",
  "en_GB-alan-medium",
]);

/**
 * Validates audio file binary magic bytes so spoofed MIME headers or renamed files are rejected.
 */
export function isValidAudioBuffer(buffer: Buffer, extension: string): boolean {
  const ext = extension.toLowerCase();

  switch (ext) {
    case ".webm":
      return (
        buffer.length >= 4 &&
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
      );
    case ".wav":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WAVE"
      );
    case ".ogg":
      return (
        buffer.length >= 4 &&
        buffer.subarray(0, 4).toString("ascii") === "OggS"
      );
    case ".mp3":
      return (
        buffer.length >= 3 &&
        (buffer.subarray(0, 3).toString("ascii") === "ID3" ||
          (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0))
      );
    case ".m4a":
      return (
        buffer.length >= 8 &&
        buffer.subarray(4, 8).toString("ascii") === "ftyp"
      );
    case ".aac":
      return (
        (buffer.length >= 2 &&
          buffer[0] === 0xff &&
          (buffer[1] & 0xf0) === 0xf0) ||
        (buffer.length >= 8 &&
          buffer.subarray(4, 8).toString("ascii") === "ftyp")
      );
    default:
      return false;
  }
}
