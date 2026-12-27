from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
d=Path(__file__).resolve().parents[4]/'output/tome-0-tour/.v521'
for i,lines in enumerate([
'Six weeks after Kurapika left his village,\nnews of the Kurta massacre reached the world.',
'A traveler crossing Lukso Forest discovered the bodies\nof all 128 inhabitants of an isolated village.',
'Investigators found that the eyes of those born\ninto the Kurta bloodline had been removed.',
'Those who had married into the clan\nhad suffered particularly severe mutilation.',
'Investigators believe children may have been tortured\nin front of their parents to intensify the scarlet\ncolor of their parents’ eyes.',
'A message was found at the scene.',
'“We accept everything you leave us.\nBut take nothing from us.”']):
 im=Image.new('RGBA',(1280,720));draw=ImageDraw.Draw(im);center=i in (0,6)
 font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf',41 if center else 34)
 if not center:
  for y in range(340,720):draw.line((0,y,1280,y),fill=(6,9,13,int(218*min(1,(y-340)/215))))
 box=draw.multiline_textbbox((0,0),lines,font=font,spacing=13,align='center')
 assert box[2]-box[0]<1170
 draw.multiline_text((640-(box[2]+box[0])/2,360-(box[1]+box[3])/2 if center else 641-box[3]),lines,font=font,spacing=13,align='center',fill='#f4efe4')
 im.save(d/f'card{i}.png')
