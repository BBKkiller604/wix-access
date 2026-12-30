services=[
(1,"Residential","residential","Modern home lit at dusk","From a single new circuit to rewiring a whole house during a renovation. We find faults, add outlets where you actually need them, and leave the panel labelled so you know what every breaker does.","Residential electrical","Ask about residential work","Renovations and rewiring"),
(2,"Commercial","commercial","Commercial building with lit windows at night","Offices, retail units and industrial spaces. We plan around your opening hours, coordinate with the other trades, and keep the work to the drawings.","Commercial electrical","Ask about commercial work","Tenant improvements"),
(3,"Panel upgrades","panel","Row of circuit breakers in a panel","Adding a heat pump, a suite or an EV? We work out the load you have, the load you're adding, and size the service and panel to match, with room to grow.","Panel upgrade","Ask about a panel upgrade","Sized for what you run"),
(4,"EV chargers","ev","Wall-mounted EV charger","We check your panel's capacity first, then install a charger matched to your vehicle, in the spot that suits your driveway or parkade.","EV charger installation","Ask about an EV charger","Level 2 charging"),
(5,"New builds","switchgear","Switchgear in a building's electrical room","New construction, from single homes through multi-unit buildings. We work to the builder's schedule, from rough-in through finish and the electrical room.","New construction / multi-family","Ask about new construction","Rough-in to finish"),
(6,"Lighting","lighting","Warm hanging light bulbs","Recessed lighting, LED upgrades, feature fixtures, and outdoor and security lighting, placed so a room reads well and the switches make sense.","Lighting / pot lights","Ask about lighting","Pot lights and LED")]
cards="".join(f'''
      <article class="card" id="ckt-{n}">
        <h3>{t}</h3>
        <p>{d}</p>
        <img src="media/{i}.jpg" alt="{a}" loading="lazy" width="720" height="440">
        <span class="side">{s}</span>
        <a class="go" href="#request" data-service="{v}">{l}</a>
      </article>''' for n,t,i,a,d,v,l,s in services)
# cluster: # = bolt cell, o/s = circle/square, . = small dot, space = empty
rows=[" .o##o "," so##s ","oo##os.",".s####o","oos##so"," o##oo."," s#oos ","o #  . "]
c=60;out=[];k=0
for y,r in enumerate(rows):
    for x,ch in enumerate(r):
        if ch==" ":continue
        cx,cy=x*c+30,y*c+30
        if ch=="#":
            k+=1
            out.append(f'<rect class="b" style="--i:{k}" x="{cx-30}" y="{cy-30}" width="60" height="60" rx="{30 if (x+y)%3 else 10}"/>')
        elif ch=="o":out.append(f'<circle cx="{cx}" cy="{cy}" r="30"/>')
        elif ch=="s":out.append(f'<rect x="{cx-30}" y="{cy-30}" width="60" height="60" rx="10"/>')
        else:out.append(f'<circle cx="{cx}" cy="{cy}" r="9"/>')
cluster=f'<svg class="cluster" viewBox="0 0 {7*c} {len(rows)*c}" role="img" aria-label="A grid of circles and squares with a lightning bolt lit up in teal">{"".join(out)}</svg>'
cities="Vancouver Burnaby Surrey Richmond Delta Langley Coquitlam Port_Coquitlam Port_Moody New_Westminster North_Vancouver West_Vancouver White_Rock Maple_Ridge Pitt_Meadows Abbotsford Mission Chilliwack".split()
cities="".join(f"<li>{x.replace('_',' ')}</li>" for x in cities)
say="Quotes are free and in writing before any work starts. The invoice matches the quote. Panels are left neat, and every circuit is labelled."
say=" ".join(f"<span>{w}</span>" for w in say.split())
opts="".join(f"<option>{o}</option>" for o in ["Residential electrical","Commercial electrical","Panel upgrade","EV charger installation","New construction / multi-family","Lighting / pot lights","Repair / troubleshooting","Something else"])
html=open("template.html").read()
for a,b in dict(CARDS=cards,CLUSTER=cluster,CITIES=cities,SAY=say,OPTS=opts).items(): html=html.replace("{{"+a+"}}",b)
open("index.html","w").write(html)
