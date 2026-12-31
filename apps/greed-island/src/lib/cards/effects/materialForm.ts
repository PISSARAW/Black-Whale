import { materialPlaces } from '../locations'

const forms = [
  ['gateway', '036'],
  ['altar', '017'],
  ['scale', '011'],
  ['jar', '003 15979 15980 14170'],
  ['stone', '007 21449 25003 25008'],
  ['egg', '037 038 039 040 041 042 043 044 045'],
  ['gem', '073 074 075 076 077 078 079 080 081'],
  ['person', '015 016 026 046 047 048 163 263 10388'],
  ['creature', '018 022 035 049 050 051 052 053 054 098 099 527 585 598 673 697 711'],
  ['dish', '1217'],
  ['document', '000 010 012 013 023 027 029 031 034 092 093 100 101 102 110 266 607'],
  ['bottle', '032 033 064 065 066 067 068 069 070 071 072 091'],
  ['gear', '014 021 082 083 084 085 086 087 088 089 090 094 095 12322 13221 13596 21132 21983'],
  ['rest', '019 030 17421 17423 18232 18790'],
  ['tree', '21229'],
  ['cactus', '21244'],
  ['vine', '21673'],
  ['dish', '21761 21987'],
  ['ball', '13669'],
  ['rope', '13332'],
  ['vehicle', '16445'],
  ['dice', '025'],
] as const

const models = new Map<string, string>(
  forms.flatMap(([form, ids]) => ids.split(' ').map((id) => [id, form])),
)

export function materialForm(id: string) {
  return materialPlaces[id] ? 'gateway' : (models.get(id) ?? 'tool')
}
