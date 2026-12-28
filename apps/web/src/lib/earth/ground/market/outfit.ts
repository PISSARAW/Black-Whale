const coats = [0xa54233, 0x346878, 0xd29942, 0x6a587c, 0x456350, 0x41495a]
const skin = [0xb77651, 0xe3aa7a, 0x915940, 0xf3cb9c]
export function outfit(city: number, index: number) {
  const n = city + index
  return {
    coat: coats[n % 6]!,
    skin: skin[n % 4]!,
    hair: n % 3 ? 0x362925 : 0x805745,
    scale: 0.88 + ((city * 3 + index * 7) % 17) / 100,
    bag: n % 2 === 0,
    hat: n % 3 === 0,
  }
}
