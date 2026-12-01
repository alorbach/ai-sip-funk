/**
 * Sendevorrat zwischen faxmodem und RTP-Takt. Nach einem Hänger holt der RTP-Takt bis zu 10 Frames auf einmal nach
 * (RtpSession), faxmodem antwortet aber erst danach: Reicht der Vorrat nicht, geht Stille mitten in die Seite. Ohne
 * Fehlerkorrektur (ECM) fehlen dann Zeilen, obwohl das Fax als zugestellt gilt. Der Vorrat kostet 240 ms Verzögerung.
 */
export class FaxTxQueue {
  static readonly RESERVE = 12;
  /** Frames, die mangels Vorrat durch Stille ersetzt wurden */
  underruns = 0;
  private readonly frames: Buffer[] = [];
  private primed = false;

  push(frame: Buffer): void {
    this.frames.push(frame);
  }

  /** Nächster Frame; undefined = Stille (Vorrat wird noch aufgebaut oder ist leer) */
  next(): Buffer | undefined {
    if (!this.primed && this.frames.length >= FaxTxQueue.RESERVE) this.primed = true;
    if (!this.primed) return undefined;
    const frame = this.frames.shift();
    if (!frame) this.underruns++;
    return frame;
  }
}
