/**
 * FNV-1a 32-bit over integers. Client and server fold every combat event
 * into this hash; equal hashes mean the fight played out identically.
 */
export class Hasher {
  private h = 0x811c9dc5;

  int(v: number): void {
    let x = v | 0;
    for (let i = 0; i < 4; i++) {
      this.h = Math.imul(this.h ^ (x & 0xff), 0x01000193) >>> 0;
      x >>>= 8;
    }
  }

  digest(): number {
    return this.h >>> 0;
  }
}
