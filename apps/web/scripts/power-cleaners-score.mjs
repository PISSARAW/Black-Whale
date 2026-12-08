const stereo = 'aformat=sample_rates=48000:channel_layouts=stereo'

export function scoreWithTail(input) {
  return [
    `[${input}]${stereo},asplit[body][end]`,
    '[body]atrim=end=47.47,asetpts=N/SR/TB[head]',
    '[end]atrim=start=48.87,asetpts=N/SR/TB[tail]',
    '[head][tail]acrossfade=d=0.04,asetpts=N/SR/TB,afade=t=out:st=50.49:d=0.07,apad,atrim=end=50.75[score]',
  ].join(';')
}

export function openingWind(introExtension, forceStereo) {
  const shape = "volume='0.22+0.9*exp(-((t-1.42)/0.38)^2)':eval=frame"
  return `[2:a]highpass=f=105,lowpass=f=1350,${shape},afade=t=in:d=0.16,afade=t=out:st=${introExtension - 0.24}:d=0.86${forceStereo ? ',' + stereo : ''}[wind]`
}

export function softenedOpening(introExtension) {
  const leadFade = 0.575
  const leadEnd = introExtension + 0.1
  const lead = [
    `[lead]atrim=end=${leadEnd},asetpts=N/SR/TB`,
    'pan=stereo|c0=0.79*c0-0.21*c1|c1=0.79*c1-0.21*c0',
    'highpass=f=92,lowpass=f=1450,volume=-6dB',
    'afade=t=in:st=0.06:d=0.42',
    `afade=t=out:st=${leadEnd - leadFade}:d=${leadFade}[prelude]`,
  ].join(',')
  // In the mid/side representation, FL carries the centre and FR carries the difference.
  const softenCentre = [
    '[main]pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0-0.5*c1',
    'equalizer=f=3150:t=o:w=1:g=-1.25:c=FL,equalizer=f=6500:t=o:w=0.8:g=-0.65:c=FL',
    'pan=stereo|c0=c0+c1|c1=c0-c1,volume=0.30dB[softened]',
  ].join(',')
  return [
    `[1:a]${stereo},asplit[main][lead]`,
    softenCentre,
    scoreWithTail('softened'),
    `[score]adelay=${introExtension * 1000}:all=1[music]`,
    lead,
    openingWind(introExtension, true),
    '[music][wind][prelude]amix=inputs=3:duration=first:normalize=0,asetpts=N/SR/TB[audio]',
  ].join(';')
}
