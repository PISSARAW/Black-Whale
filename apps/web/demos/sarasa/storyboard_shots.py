"""Camera, blocking and inserts, checked against pp. 112–123 and 129–132."""
from PIL import Image, ImageDraw

from storyboard_art import SIZE, INK, paper, character, hall, woods, block, projection, seat_row, polygon, mic, finish


def actor(name, x, ground=545, size=174, face="front", pose="rest"):
    return name, x, ground, size, face, pose


def cast(draw, figures, speaker):
    for figure in sorted(figures, key=lambda a: a[2]):
        character(draw, (*figure, figure[0] == speaker))


def camera(image, view):
    x, y, height = view
    width = height * 16/9
    return image.crop((round(x-width/2), round(y-height/2), round(x+width/2), round(y+height/2))).resize(SIZE, Image.Resampling.BICUBIC)


def stage_view(rep, phase, speaker):
    im = paper("stage").copy()
    draw = ImageDraw.Draw(im)
    hall(draw, "stage")
    screen = {
        "A01": "opening", "A02": ("monster", "monster-move", "off")[phase],
        "A09": "opening", "A10a": "monster", "A10c": "final",
    }.get(rep, "off")
    projection(draw, screen)
    lead = actor("K", 641, 524, 187, pose="mic")
    view = (640, 360, 720)
    if rep in ("A01", "A02", "C03", "C05", "C06", "A06", "A08", "C07a", "C07c"):
        for i, yy in enumerate((588, 642, 702)):
            seat_row(draw, (yy, 40+i*18, 30+i*12), i+12)
    people = []
    if rep == "A02":
        view = (640, 270, 350)
    if rep == "C05" and not phase:
        for x, y in ((392,553),(452,557),(798,548),(884,559)):
            draw.line((x,y+27,x-5,y-21),fill="#d3b59a",width=9)
            draw.ellipse((x-11,y-26,x+1,y-14),fill="#dec6a6",outline=INK,width=1)
    if rep in ("A06", "C05", "C06"):
        people = [lead]
        view = (641, 415, 322)
    if rep in ("A07", "A08"):
        pose = "count" if rep == "A08" else "mic"
        people = [actor("K", 641, 524, 187, pose=pose)]
        if rep == "A07":
            view = (650, 400, 238)
    if rep == "A09":
        people = [
            actor("Sh", 145, 506, 145, pose="mic"),
            actor("S", 217, 511, 151, pose="mic"),
            actor("K", 284, 519, 163, pose="mic"),
            actor("P", 350, 513, 157, pose="mic"),
        ]
        view = (595, 315, 660)
    if rep == "A10a":
        people = [actor("K", 641, 524, 187, pose="monster")]
        view = (636, 380, 240)
    if rep == "A10c":
        view = (640, 250, 329)
    if rep in ("C07a", "C07c"):
        people = [actor("K", 641, 524, 187, pose="bow" if phase else "mic")]
        view = (642, 393, 220)
    cast(draw, people, speaker)
    return camera(im, view)


def audience_view(rep, speaker):
    im = paper("stage").copy()
    draw = ImageDraw.Draw(im)
    hall(draw, "audience")
    foremost = [actor(name, x, y, size, face, pose) for name,x,y,size,face,pose in [
        ("F", 126, 575, 191, "front", "rest"),
        ("N", 295, 554, 179, "front", "rest"),
        ("Extra", 485, 579, 167, "front", "raise" if rep in ("A11","C08","C10b") else "rest"),
        ("M", 888, 562, 164, "front", "rest"),
        ("Fe", 1051, 567, 169, "front", "rest"),
    ]]
    if rep in ("A05","C09","C11"):
        foremost += [actor("U", 702, 571, 183, "front", "cross" if rep=="A05" else "raise")]
    if rep in ("C10a","C11"):
        foremost += [actor("Ph", 440, 615, 186, "right", "key" if rep=="C11" else "raise")]
    if rep == "C09":
        foremost += [actor("K", 978, 688, 170, "back")]
    if rep == "A11":
        foremost += [actor("Extra", 646, 618, 183, "front", "raise")]
    cast(draw, foremost, speaker)
    if rep == "A10b":
        return camera(im, (637, 398, 422))
    if rep == "A05":
        return camera(im, (814, 422, 450))
    if rep == "C10a":
        return camera(im, (491, 518, 249))
    if rep == "C11":
        return camera(im, (572, 482, 322))
    return im


def woods_view(rep, phase, speaker):
    im = paper("woods").copy()
    draw = ImageDraw.Draw(im)
    woods(draw)
    kids = [
        actor("Sh", 150, 570, 155, "right"), actor("P", 226, 589, 177, "right"),
        actor("F", 330, 578, 178, "right"), actor("K", 447, 607, 174, "right"),
        actor("U", 869, 586, 174, "left", "cross"), actor("M", 1020, 546, 156, "left"),
        actor("Ph", 1108, 553, 156, "left"), actor("Fe", 1188, 557, 157, "left"),
    ]
    view = (640, 360, 720)
    if rep == "B01":
        kids += [actor("S", 566, 592, 161, "left")]
        view = (460, 412, 515)
    if rep == "B02":
        view = (895, 409, 420)
    if rep == "B03":
        view = (419, 449, 344)
    if rep == "B04":
        kids += [actor("S", 547+phase*66, 587, 163, "left", "open")]
        view = (824, 412, 449)
    if rep == "B05":
        kids += [actor("S", 708, 583, 183, "right", "point")]
        view = (790, 442, 342)
    if rep == "B06":
        kids[3] = actor("K", 560, 607, 174, "right")
        view = (730, 437, 432)
    if rep == "B07":
        kids += [actor("N", 626, 574, 164, "right"), actor("S", 536, 593, 155, "right")]
    if rep == "B08":
        kids[3] = actor("K", 642, 608, 177, "right", "hand" if phase else "rest")
        kids[4] = actor("U", 797, 620, 153, "left", "hand")
        view = (725, 491, 329)
    cast(draw, kids, speaker)
    return camera(im, view)


def side_view(rep, speaker):
    im = paper("block").copy()
    draw = ImageDraw.Draw(im)
    block(draw, inside=rep != "C02")
    if rep == "A04":
        draw.rounded_rectangle((183,395,368,453),radius=10,fill="#675762",outline=INK,width=4)
        draw.rectangle((204,408,340,438),fill="#3e3940")
        draw.line([(290,421),(311,468),(275,470),(322,509),(337,467),(360,491)],fill="#b49072",width=4)
        cast(draw,[actor("L",442,594,219,"right"),actor("K",657,578,192,"left"),actor("Sh",865,548,166,"left"),actor("S",937,551,162,"left"),actor("P",1002,546,173,"left")],speaker)
        return camera(im,(594,395,565))
    if rep == "C02":
        cast(draw,[actor("D",472,605,240,"right"),actor("K",748,609,187,"left"),actor("Sh",871,591,199,"left")],speaker)
        return camera(im,(684,440,503))
    kids = [actor("K",658,613,184,"left"),actor("Sh",438,569,185,"right"),actor("U",907,579,183,"left","cross"),
            actor("P",736,543,154,"left"),actor("Ph",293,584,176,"right"),actor("M",1037,534,153,"left")]
    cast(draw,kids,speaker)
    return camera(im,(510,431,434)) if rep=="C01" else im


def grip_insert():
    im = paper("stage").copy()
    draw = ImageDraw.Draw(im)
    hall(draw, "audience")
    polygon(draw, [(400,-50),(807,-50),(821,250),(863,432),(848,709),(677,725),
                   (626,612),(594,735),(421,729),(391,449)], "#cbb795")
    draw.line(((409,386),(547,416),(654,401),(823,381)), fill="#8a7966",width=5)
    polygon(draw,[(815,-30),(886,7),(867,264),(847,407),(835,466),(804,505),(769,496),
                  (749,479),(776,449),(802,397),(816,239)],"#e7ccb0")
    for start,end in [((768,480),(800,453)),((777,491),(807,463)),((787,497),(818,470)),((799,499),(826,479))]:
        draw.line((start,end),fill="#947d66",width=4)
    return im


AUDIENCE = {"A03","A05","A10b","A11","C08","C09","C10a","C10b","C11"}
SIDES = {"A04","C01","C02","C04"}


def frame(rep, phase, speaker):
    if rep == "C07b":
        return finish(grip_insert())
    if rep in AUDIENCE:
        im = audience_view(rep, speaker)
        if rep == "C11":
            draw = ImageDraw.Draw(im)
            x, y = ((447,406),(625,285),(819,425))[phase]
            draw.ellipse((x-10,y-10,x+10,y+10),outline="#d7bb80",width=4)
            draw.line((x,y+8,x+13,y+25),fill="#e1c98d",width=5)
            draw.line((x+10,y+19,x+18,y+13),fill="#e1c98d",width=3)
    elif rep[0] == "B":
        im = woods_view(rep, phase, speaker)
    elif rep in SIDES:
        im = side_view(rep, speaker)
    else:
        im = stage_view(rep, phase, speaker)
    return finish(im)
