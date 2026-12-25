import cairocffi as cairo, math, sys
def draw(S, pad=0.0, path='out.png', full_bg=True):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); c = cairo.Context(surf)
    c.scale(S/1024, S/1024)
    # ---- cielo in tempesta, luna rossa ----
    g = cairo.LinearGradient(0, 0, 0, 1024)
    g.add_color_stop_rgb(0, .05, .07, .14); g.add_color_stop_rgb(.55, .22, .04, .07); g.add_color_stop_rgb(1, .05, .02, .04)
    c.set_source(g); c.paint()
    rg = cairo.RadialGradient(512, 430, 40, 512, 430, 470)
    rg.add_color_stop_rgba(0, 1, .35, .2, .55); rg.add_color_stop_rgba(.45, .7, .08, .1, .35); rg.add_color_stop_rgba(1, .2, 0, .05, 0)
    c.set_source(rg); c.paint()
    # stelle
    import random; rr = random.Random(7)
    for i in range(60):
        x, y = rr.random()*1024, rr.random()*330; c.set_source_rgba(1, .95, .85, rr.random()*.6 + .2); c.arc(x, y, rr.random()*2.2 + .8, 0, 6.3); c.fill()
    # luna
    c.arc(512, 430, 270, 0, 2*math.pi); mg = cairo.RadialGradient(470, 380, 20, 512, 430, 280)
    mg.add_color_stop_rgb(0, 1, .55, .38); mg.add_color_stop_rgb(.7, .86, .2, .16); mg.add_color_stop_rgb(1, .55, .07, .08)
    c.set_source(mg); c.fill()
    # strisce di nuvole sottili davanti alla luna
    for (x, y, w, h, al) in [(330, 330, 300, 22, .55), (650, 300, 260, 18, .5), (420, 600, 360, 26, .45), (720, 520, 200, 16, .4)]:
        c.save(); c.translate(x, y); c.scale(w, h); c.arc(0, 0, 1, 0, 2*math.pi); c.restore(); c.set_source_rgba(.08, .02, .05, al); c.fill()
    # ---- mare in basso ----
    c.move_to(0, 760)
    for x in range(0, 1025, 16): c.line_to(x, 760 + 14*math.sin(x/55) + 8*math.sin(x/23))
    c.line_to(1024, 1024); c.line_to(0, 1024); c.close_path()
    sg = cairo.LinearGradient(0, 740, 0, 1024); sg.add_color_stop_rgb(0, .06, .12, .24); sg.add_color_stop_rgb(1, .02, .03, .07)
    c.set_source(sg); c.fill()
    # riflesso della luna sull'acqua
    for k in range(9):
        y = 785 + k*24; w = 150 - k*12
        c.set_source_rgba(1, .45 - k*.02, .3, .55 - k*.05); c.rectangle(512 - w/2 + 10*math.sin(k*1.7), y, w, 7); c.fill()
    # nave lontana all'orizzonte (silhouette)
    c.save(); c.translate(140, 754); c.scale(-.8, .8); c.set_source_rgb(.03, .02, .04)
    c.move_to(-70, 0); c.line_to(70, 0); c.line_to(52, 20); c.line_to(-55, 20); c.close_path(); c.fill()
    for mx, h in ((-30, 95), (10, 120), (45, 80)):
        c.rectangle(mx - 2, -h, 4, h); c.fill()
        c.move_to(mx - 26, -h + 12); c.curve_to(mx - 10, -h + 30, mx - 10, -h * .4, mx - 24, -12); c.line_to(mx + 22, -12); c.curve_to(mx + 30, -h * .4, mx + 30, -h + 30, mx + 22, -h + 12); c.close_path(); c.fill()
    c.move_to(-70, -4); c.line_to(-110, -30); c.line_to(-66, -10); c.close_path(); c.fill()
    c.restore()
    # ---- sciabole incrociate ----
    def cutlass(flip):
        c.save(); c.translate(512, 560); c.rotate((-1 if flip else 1) * 0.80)
        if flip: c.scale(-1, 1)
        # lama curva
        c.move_to(-30, 170); c.curve_to(-46, -100, -24, -330, 70, -500); c.curve_to(46, -310, 34, -100, 30, 170); c.close_path()
        bl = cairo.LinearGradient(-40, 0, 60, 0); bl.add_color_stop_rgb(0, .55, .58, .64); bl.add_color_stop_rgb(.5, .97, .98, 1); bl.add_color_stop_rgb(1, .45, .48, .55)
        c.set_source(bl); c.fill_preserve(); c.set_source_rgb(.08, .06, .08); c.set_line_width(9); c.stroke()
        # sangue sulla punta
        c.move_to(34, -350); c.curve_to(56, -410, 64, -460, 70, -500); c.curve_to(50, -450, 38, -400, 14, -350); c.close_path(); c.set_source_rgb(.72, .05, .08); c.fill()
        # guardia d'oro
        c.move_to(-95, 170); c.curve_to(-75, 210, 75, 210, 95, 170); c.line_to(95, 196); c.curve_to(70, 240, -70, 240, -95, 196); c.close_path()
        gg = cairo.LinearGradient(0, 170, 0, 240); gg.add_color_stop_rgb(0, 1, .86, .4); gg.add_color_stop_rgb(1, .7, .45, .1)
        c.set_source(gg); c.fill_preserve(); c.set_source_rgb(.08, .06, .08); c.set_line_width(8); c.stroke()
        # impugnatura
        c.rectangle(-20, 222, 40, 130); c.set_source_rgb(.32, .14, .08); c.fill_preserve(); c.set_source_rgb(.08, .06, .08); c.stroke()
        c.set_source_rgb(.5, .25, .12)
        for yy in range(236, 345, 18): c.move_to(-18, yy); c.line_to(18, yy + 8); c.set_line_width(5); c.stroke()
        c.arc(0, 362, 28, 0, 2*math.pi); c.set_source(gg); c.fill_preserve(); c.set_source_rgb(.08, .06, .08); c.set_line_width(8); c.stroke()
        c.restore()
    cutlass(False); cutlass(True)
    # ---- teschio ----
    c.save(); c.translate(512, 520)
    bone = cairo.RadialGradient(-40, -80, 20, 0, 0, 230); bone.add_color_stop_rgb(0, 1, .98, .9); bone.add_color_stop_rgb(1, .78, .7, .56)
    # cranio + zigomi
    c.move_to(-170, -20); c.curve_to(-180, -210, 180, -210, 170, -20); c.curve_to(165, 40, 130, 70, 110, 90)
    c.line_to(105, 150); c.curve_to(60, 175, -60, 175, -105, 150); c.line_to(-110, 90); c.curve_to(-130, 70, -165, 40, -170, -20); c.close_path()
    c.set_source(bone); c.fill_preserve(); c.set_source_rgb(.08, .06, .08); c.set_line_width(12); c.stroke()
    # orbite con bagliore rosso
    for sx in (-1, 1):
        c.save(); c.translate(sx*72, 10); c.scale(1, .9); c.arc(0, 0, 52, 0, 2*math.pi); c.restore(); c.set_source_rgb(.06, .03, .05); c.fill()
        eg = cairo.RadialGradient(sx*72, 14, 2, sx*72, 14, 26); eg.add_color_stop_rgba(0, 1, .3, .2, 1); eg.add_color_stop_rgba(1, 1, .1, .1, 0)
        c.set_source(eg); c.arc(sx*72, 14, 26, 0, 2*math.pi); c.fill()
    # naso
    c.move_to(0, 60); c.line_to(-24, 100); c.line_to(24, 100); c.close_path(); c.set_source_rgb(.06, .03, .05); c.fill()
    # denti
    c.set_source_rgb(.08, .06, .08); c.set_line_width(7)
    c.move_to(-80, 130); c.curve_to(-40, 145, 40, 145, 80, 130); c.stroke()
    for x in (-54, -18, 18, 54): c.move_to(x, 122); c.line_to(x*1.05, 162); c.stroke()
    # cicatrice di Mikhail
    c.set_source_rgb(.7, .05, .08); c.set_line_width(10); c.move_to(110, -110); c.line_to(55, 60); c.stroke()
    c.restore()
    # ---- tricorno nero con fascia rossa ----
    c.save(); c.translate(512, 360)
    c.move_to(-290, 30); c.curve_to(-270, -60, -200, -110, -130, -80); c.curve_to(-120, -150, 120, -150, 130, -80)
    c.curve_to(200, -110, 270, -60, 290, 30); c.curve_to(160, -10, -160, -10, -290, 30); c.close_path()
    hg = cairo.LinearGradient(0, -170, 0, 40); hg.add_color_stop_rgb(0, .2, .18, .24); hg.add_color_stop_rgb(1, .04, .03, .06)
    c.set_source(hg); c.fill_preserve(); c.set_source_rgb(.01, .01, .02); c.set_line_width(12); c.stroke()
    # fascia rossa
    c.move_to(-124, -48); c.curve_to(-60, -70, 60, -70, 124, -48); c.line_to(118, -18); c.curve_to(60, -38, -60, -38, -118, -18); c.close_path()
    c.set_source_rgb(.75, .07, .1); c.fill()
    # bordo dorato
    c.set_source_rgb(.95, .75, .3); c.set_line_width(9)
    c.move_to(-268, 34); c.curve_to(-150, -4, 150, -4, 268, 34); c.stroke()
    # piuma
    c.move_to(150, -80); c.curve_to(260, -200, 330, -150, 360, -230); c.curve_to(330, -110, 250, -110, 165, -60); c.close_path()
    c.set_source_rgb(.85, .1, .13); c.fill_preserve(); c.set_source_rgb(.3, .02, .04); c.set_line_width(6); c.stroke()
    c.restore()
    # ---- cornice ----
    if not full_bg:
        pass
    c.set_source_rgba(0, 0, 0, .35); c.set_line_width(40); c.rectangle(0, 0, 1024, 1024); c.stroke()
    surf.write_to_png(path)
def scaled(S, inner, path):
    big = '/tmp/_big.png'; draw(1024, path=big)
    from PIL import Image
    im = Image.open(big).convert('RGBA')
    if inner < 1:
        # icona adattiva: contenuto più piccolo al centro, sfondo continuo
        bg = im.resize((1024, 1024)); sm = im.resize((int(1024*inner),)*2, Image.LANCZOS)
        bg = Image.open(big).convert('RGBA').crop((0, 0, 40, 40)).resize((1024, 1024))
        out = Image.new('RGBA', (1024, 1024)); out.paste(Image.open(big).convert('RGBA').resize((1024,1024)), (0,0))
        out = Image.open(big).convert('RGBA')
        canvas = Image.new('RGBA', (1024, 1024), (40, 8, 14, 255))
        canvas.paste(Image.open(big).convert('RGBA').resize((1024,1024)).crop((0,0,1024,1024)), (0,0))
        off = (1024 - sm.size[0]) // 2; canvas.paste(sm, (off, off)); im = canvas
    im.resize((S, S), Image.LANCZOS).save(path)
if __name__ == '__main__':
    draw(1024, path='/home/claude/iconwork/preview.png')
