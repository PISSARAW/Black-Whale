"""Blocking for the case-checked Meteor City flashback, in shot order."""
from functools import lru_cache

from PIL import ImageDraw

from formation_395_sets import background, bike, cassette, font, tv, van
from storyboard_art import CAST, INK, finish, mic, polygon
from storyboard_shots import actor, camera, cast

# Match the rest of the Sarasa workprint's established palette.
CAST.setdefault("Sha", ("#b99f7b", "#bb9c78", "spikes", .96))
CAST.setdefault("Elder", ("#a19987", "#897663", "cleric", 1.24))


def phases_for(shot, elapsed):
    cuts = {
        "B01": (4, 6), "B03": (4.8,), "B04": (2, 4), "B05": (8,),
        "B06": (3.4,), "B07": (5.5,), "B08": (2.8,), "C01": (6.2,),
        "C04": (4.5,), "C07": (5.5,), "C09": (5.0,), "D02": (2.5,),
        "D03": (4.8,), "D04": (6.5,), "D05": (4, 7.5), "D06": (2, 4),
    }
    return sum(elapsed >= edge for edge in cuts.get(shot, ()))


def hand_props(draw, setup):
    prop, position = setup
    x,y = position
    if prop == "flowers":
        for dx, dy in ((-17,12),(-7,1),(3,-6),(10,4),(24,15),(12,26),(-5,21)):
            draw.line((x,y+33,x+dx,y+dy),fill="#586049",width=4)
            draw.ellipse((x+dx-6,y+dy-6,x+dx+6,y+dy+6),fill="#b68e70",outline=INK,width=1)
    if prop == "script":
        for dx,dy in ((3,2),(0,0)):
            polygon(draw,[(x+dx,y+dy),(x+50+dx,y-5+dy),(x+54+dx,y+28+dy),(x+dx,y+36+dy)],"#e3cda9")
        for i in range(5):
            draw.line((x+6,y+3+i*5,x+43,y+i*5),fill="#92846e",width=1)
    if prop == "book":
        polygon(draw,[(x-51,y-89),(x+44,y-81),(x+53,y+24),(x-45,y+22)],"#766458")
        draw.text((x,y-52),"DINO",font=font(20),fill="#e1c49b",anchor="mm")
        draw.text((x,y-30),"HUNTER",font=font(15),fill="#e1c49b",anchor="mm")


def dump_plate(shot, phase, speaker):
    im=background("dump").copy()
    draw=ImageDraw.Draw(im)
    k=actor("K",607,583,185,"left")
    f=actor("F",452,591,199,"right")
    sha=actor("Sha",779,580,172,"left")
    uv=actor("U",843,562,186,"left","cross")
    view=(640,360,720)
    people=[]
    tape=None
    if shot=="B01" and phase:
        people=[k,actor("F",454,585,195,"right","raise"),sha]
        tape=(506,376,80,None)
        view=(565,414,425) if phase==1 else (630,445,526)
    if shot=="B02":
        people=[k,f,sha]
        view=(661,443,461)
    if shot=="B03":
        people=[actor("U",754,458,198,"left","cross"),k,f,sha]
        view=(745,362,429) if not phase else (640,360,720)
    if shot=="B04":
        people=[k,actor("F",495,603,199,"right","open"),
                actor("U",827,429+phase*68,184,"left","open")]
        view=(645,396,561)
    if shot=="B05":
        people=[actor("F",468,607,216,"right","open"),uv,k]
        view=(660,437,542)
        if phase:
            people=[actor("K",695,541,137,"right")]
            view=(689,401,580)
    if shot=="B06":
        people=[actor("K",789,593,189,"left")]
        if phase:
            people.extend([actor("Ph",469,550,182,"right"),actor("Fe",371,522,148,"right")])
        view=(739,442,461) if not phase else (634,420,577)
    if shot=="B07":
        people=[actor("K",756,578,187,"left","hand"),
                actor("Ph",470-phase*190,547-phase*30,174,"right","hand"),
                actor("Fe",386-phase*190,522-phase*30,138,"right")]
        tape=(629,475,124,None) if not phase else (301,382,52,None)
        view=(636,440,487) if not phase else (603,411,662)
    if shot=="B08":
        people=[actor("K",645,575,231,"right","hand")] if not phase else []
        view=(688,430,350) if not phase else (639,384,420)
        tape=(738,449,113,None) if not phase else (637,393,434,"Cours de langue n° 20")
    cast(draw,people,speaker)
    if shot=="B06" and phase:
        bike(draw,(442,567,142))
    if shot=="B07":
        bike(draw,(439-phase*190,565-phase*30,139))
    if tape:
        cassette(draw,tape)
    return camera(im,view)


def church_plate(shot, phase, speaker):
    setup={
        "C01": ("church" if phase==0 else "graves", (640,360,720)),
        "C02": ("hall",(648,396,505)), "C03": ("graves",(640,360,720)),
        "C04": ("door",(639,430,499)), "C05": ("media",(708,374,555)),
        "C06": ("hall",(615,380,488)), "C07": ("media",(904,327,398) if not phase else (740,390,490)),
        "C08": ("media",(733,403,521)), "C09": ("media",(600,419,389)) if not phase else ("door",(639,428,523)),
        "D03": ("media",(640,440,593)), "D07": ("media",(720,414,586)),
    }
    location,view=setup[shot]
    im=background(location).copy()
    draw=ImageDraw.Draw(im)
    people=[]
    if shot=="C01" and phase:
        people=[actor("K",643,585,117,"right","hand")]
    if shot=="C02":
        people=[actor("K",556,603,171,"right"),actor("L",775,571,220,"left")]
    if shot=="C04":
        people=[actor("K",633,574,177,"right"),actor("L",817,539,211,"left")] if not phase else [
            actor("K",549,580,182,"right"),actor("P",767,568,182,"left","raise")]
    if shot in ("C05","C07","C08","C09"):
        people=[actor("K",611,600,200,"right"),actor("P",740,599,197,"right")]
        if location=="media":
            tv(draw,"static" if shot=="C05" else "rangers")
    if shot=="C06":
        people=[actor("Elder",733,497,160,"left"),actor("L",480,566,219,"right")]
    if shot=="D03":
        people=[actor("Sh",445,591,188,"right"),actor("P",549,605,190,"right"),
                actor("S",674,605,184,"right","raise" if phase else "rest"),
                actor("K",811,632,201,"left","hand")]
    if shot=="D07":
        tv(draw,"ready")
        people=[actor("Sh",423,612,168,"right"),actor("P",512,584,162,"right"),
                actor("S",588,626,174,"right","hand"),actor("K",733,608,196,"right")]
    cast(draw,people,speaker)
    if shot=="C01" and phase:
        hand_props(draw,("flowers",(677,524)))
    if shot=="D03":
        hand_props(draw,("script",(729,542)))
    if shot=="D07":
        hand_props(draw,("script",(631,530)))
        hand_props(draw,("script",(544,490)))
        draw.line((807,500,807,402),fill="#5d504a",width=6)
        draw.line((781,503,838,503),fill="#514641",width=7)
        mic(draw,(805,393,32))
    return camera(im,view)


def ending_plate(shot, phase, speaker):
    location = "media" if shot == "D04" else "street" if shot in ("D01", "D02") else "dump"
    im = background(location).copy()
    if shot=="D04" and phase:
        return background("dump").copy()
    draw=ImageDraw.Draw(im)
    if shot in ("D01","D02","D04"):
        people=[actor("P",430,604,191,"right"),actor("Sh",610,599,201,"right"),
                actor("S",784,601,204,"left","open" if shot=="D01" else "rest")]
        if shot=="D04":
            people=[actor("S",515,605,199,"right","raise"),actor("K",774,597,211,"left","open")]
        cast(draw,people,speaker)
        if shot in ("D01","D02"):
            hand_props(draw,("book",(660,518)))
        view=(646,455,530)
        if shot=="D02" and not phase:
            view=(650,483,303)
        return camera(im,view)
    if shot=="D05":
        van(draw,(493,491,354,phase==2))
        if phase==1:
            for x, ground, height, coat in ((444,543,181,"#675955"), (523,547,166,"#554d4c"),
                                            (603,553,171,"#6e665b")):
                polygon(draw, [(x-22,ground),(x+21,ground),(x+31,ground-height*.79),
                               (x-31,ground-height*.79)], coat)
                draw.ellipse((x-18,ground-height,x+18,ground-height*.76),fill="#95816c",outline=INK,width=2)
        if phase==2:
            return camera(im,(727,424,319))
        return im
    van(draw,(585+phase*77,489-phase*25,277-phase*74,False))
    return im


@lru_cache(maxsize=135)
def frame_395(shot, phase, speaker):
    if shot[0]=="B":
        im=dump_plate(shot,phase,speaker)
    elif shot[0]=="C" or shot in ("D03","D07"):
        im=church_plate(shot,phase,speaker)
    else:
        im=ending_plate(shot,phase,speaker)
    return finish(im)
